import { useState, useCallback, useRef, useEffect } from "react";

export type RecognitionStatus = 
  | "idle" 
  | "requesting_permission" 
  | "listening" 
  | "paused"
  | "processing"
  | "permission_denied"
  | "not_supported"
  | "error";

export interface ArabicDialect {
  code: string;
  name: string;
  nativeName: string;
}

export const ARABIC_DIALECTS: ArabicDialect[] = [
  { code: "ar-SA", name: "Saudi Arabic", nativeName: "العربية السعودية" },
  { code: "ar-EG", name: "Egyptian Arabic", nativeName: "العربية المصرية" },
  { code: "ar-AE", name: "Gulf Arabic", nativeName: "العربية الخليجية" },
  { code: "ar-LB", name: "Levantine Arabic", nativeName: "العربية الشامية" },
  { code: "ar-MA", name: "Moroccan Arabic", nativeName: "العربية المغربية" },
  { code: "ar", name: "Modern Standard Arabic", nativeName: "العربية الفصحى" },
];

interface SpeechRecognitionHook {
  transcript: string;
  interimTranscript: string;
  status: RecognitionStatus;
  error: string | null;
  isListening: boolean;
  isPaused: boolean;
  startListening: () => void;
  stopListening: () => void;
  pauseListening: () => void;
  resumeListening: () => void;
  resetTranscript: () => void;
  setTranscript: (text: string) => void;
  isSupported: boolean;
  dialect: string;
  setDialect: (dialect: string) => void;
  canChangeDialect: boolean;
}

interface WebkitSpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: { readonly transcript: string; readonly confidence: number };
}

interface WebkitSpeechRecognitionResultList {
  readonly length: number;
  [index: number]: WebkitSpeechRecognitionResult;
}

interface WebkitSpeechRecognitionEvent extends Event {
  readonly results: WebkitSpeechRecognitionResultList;
  readonly resultIndex: number;
}

interface WebkitSpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message?: string;
}

interface WebkitSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: ((this: WebkitSpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: WebkitSpeechRecognition, ev: WebkitSpeechRecognitionEvent) => void) | null;
  onerror: ((this: WebkitSpeechRecognition, ev: WebkitSpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: WebkitSpeechRecognition, ev: Event) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface WebkitSpeechRecognitionConstructor {
  new (): WebkitSpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition?: WebkitSpeechRecognitionConstructor;
    webkitSpeechRecognition?: WebkitSpeechRecognitionConstructor;
  }
}

export function useSpeechRecognition(): SpeechRecognitionHook {
  const [transcript, setTranscriptState] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [status, setStatus] = useState<RecognitionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [dialect, setDialectState] = useState("ar-SA");
  
  const recognitionRef = useRef<WebkitSpeechRecognition | null>(null);
  const statusRef = useRef<RecognitionStatus>("idle");
  const lastInterimRef = useRef("");
  const pendingPauseRef = useRef(false);
  const pendingStopRef = useRef(false);

  const isSupported = typeof window !== "undefined" && 
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
  
  const canChangeDialect = status === "idle" || status === "paused" || status === "error" || status === "permission_denied" || status === "not_supported";

  const updateStatus = useCallback((newStatus: RecognitionStatus) => {
    statusRef.current = newStatus;
    setStatus(newStatus);
  }, []);

  const cleanupRecognitionInstance = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onstart = null;
      recognitionRef.current.onresult = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onend = null;
      recognitionRef.current = null;
    }
  }, []);

  const createRecognition = useCallback((lang: string): WebkitSpeechRecognition | null => {
    if (!isSupported) return null;
    
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) return null;
    
    const recognition = new SpeechRecognitionClass();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;
    recognition.maxAlternatives = 1;
    
    return recognition;
  }, [isSupported]);

  const startRecognition = useCallback(async (lang: string) => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      updateStatus("permission_denied");
      setError("Microphone access was denied. Please allow microphone access in your browser settings.");
      return;
    }
    
    cleanupRecognitionInstance();
    
    const recognition = createRecognition(lang);
    if (!recognition) {
      updateStatus("error");
      setError("Failed to create speech recognition.");
      return;
    }
    
    recognition.onstart = () => {
      updateStatus("listening");
      setError(null);
    };

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalText += result[0].transcript + " ";
        } else {
          interimText += result[0].transcript;
        }
      }

      if (finalText) {
        setTranscriptState((prev) => prev + finalText);
      }
      lastInterimRef.current = interimText;
      setInterimTranscript(interimText);
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "permission-denied") {
        updateStatus("permission_denied");
        setError("Microphone access was denied. Please allow microphone access to use speech recognition.");
        cleanupRecognitionInstance();
      } else if (event.error === "no-speech") {
        setError("No speech was detected. Please try speaking again.");
      } else if (event.error === "network") {
        setError("Network error occurred. Please check your internet connection.");
        updateStatus("error");
        cleanupRecognitionInstance();
      } else if (event.error !== "aborted") {
        updateStatus("error");
        setError(`Speech recognition error: ${event.error}`);
        cleanupRecognitionInstance();
      }
    };

    recognition.onend = () => {
      if (pendingPauseRef.current) {
        pendingPauseRef.current = false;
        updateStatus("paused");
        cleanupRecognitionInstance();
        return;
      }
      
      if (pendingStopRef.current) {
        pendingStopRef.current = false;
        const interimToCommit = lastInterimRef.current.trim();
        if (interimToCommit) {
          setTranscriptState((prev) => prev + interimToCommit + " ");
        }
        lastInterimRef.current = "";
        setInterimTranscript("");
        updateStatus("idle");
        cleanupRecognitionInstance();
        return;
      }
      
      if (statusRef.current === "listening") {
        updateStatus("idle");
        lastInterimRef.current = "";
        setInterimTranscript("");
        cleanupRecognitionInstance();
      }
    };
    
    recognitionRef.current = recognition;
    
    try {
      recognition.start();
    } catch (e) {
      updateStatus("error");
      setError("Failed to start speech recognition. Please try again.");
      cleanupRecognitionInstance();
    }
  }, [createRecognition, cleanupRecognitionInstance, updateStatus]);

  useEffect(() => {
    if (!isSupported) {
      updateStatus("not_supported");
      setError("Your browser does not support speech recognition. Please use Chrome, Edge, or Safari.");
    }

    return () => {
      cleanupRecognitionInstance();
    };
  }, [isSupported, cleanupRecognitionInstance, updateStatus]);

  const setDialect = useCallback((newDialect: string) => {
    if (!canChangeDialect) return;
    setDialectState(newDialect);
  }, [canChangeDialect]);

  const startListening = useCallback(async () => {
    if (!isSupported || status === "listening" || status === "requesting_permission") return;
    
    updateStatus("requesting_permission");
    setError(null);
    lastInterimRef.current = "";
    setInterimTranscript("");
    pendingPauseRef.current = false;
    pendingStopRef.current = false;
    
    await startRecognition(dialect);
  }, [isSupported, status, dialect, startRecognition, updateStatus]);

  const stopListening = useCallback(() => {
    if (status === "paused") {
      const interimToCommit = lastInterimRef.current.trim();
      if (interimToCommit) {
        setTranscriptState((prev) => prev + interimToCommit + " ");
      }
      lastInterimRef.current = "";
      setInterimTranscript("");
      updateStatus("idle");
      return;
    }
    
    if (status !== "listening") return;
    
    pendingStopRef.current = true;
    
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        pendingStopRef.current = false;
        const interimToCommit = lastInterimRef.current.trim();
        if (interimToCommit) {
          setTranscriptState((prev) => prev + interimToCommit + " ");
        }
        lastInterimRef.current = "";
        setInterimTranscript("");
        updateStatus("idle");
        cleanupRecognitionInstance();
      }
    }
  }, [status, cleanupRecognitionInstance, updateStatus]);

  const pauseListening = useCallback(() => {
    if (status !== "listening") return;
    
    pendingPauseRef.current = true;
    
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        pendingPauseRef.current = false;
        updateStatus("paused");
        cleanupRecognitionInstance();
      }
    }
  }, [status, cleanupRecognitionInstance, updateStatus]);

  const resumeListening = useCallback(async () => {
    if (status !== "paused") return;
    
    const savedInterim = lastInterimRef.current.trim();
    if (savedInterim) {
      setTranscriptState((prev) => prev + savedInterim + " ");
    }
    lastInterimRef.current = "";
    setInterimTranscript("");
    
    updateStatus("requesting_permission");
    await startRecognition(dialect);
  }, [status, dialect, startRecognition, updateStatus]);

  const resetTranscript = useCallback(() => {
    setTranscriptState("");
    setInterimTranscript("");
    lastInterimRef.current = "";
  }, []);

  const setTranscript = useCallback((text: string) => {
    setTranscriptState(text);
  }, []);

  return {
    transcript,
    interimTranscript,
    status,
    error,
    isListening: status === "listening",
    isPaused: status === "paused",
    startListening,
    stopListening,
    pauseListening,
    resumeListening,
    resetTranscript,
    setTranscript,
    isSupported,
    dialect,
    setDialect,
    canChangeDialect,
  };
}

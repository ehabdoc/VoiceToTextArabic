import { useState, useCallback, useRef, useEffect } from "react";

export type RecognitionStatus = 
  | "idle" 
  | "requesting_permission" 
  | "listening" 
  | "processing"
  | "permission_denied"
  | "not_supported"
  | "error";

interface SpeechRecognitionHook {
  transcript: string;
  interimTranscript: string;
  status: RecognitionStatus;
  error: string | null;
  isListening: boolean;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  isSupported: boolean;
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
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [status, setStatus] = useState<RecognitionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<WebkitSpeechRecognition | null>(null);
  const isListeningRef = useRef(false);

  const isSupported = typeof window !== "undefined" && 
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  useEffect(() => {
    if (!isSupported) {
      setStatus("not_supported");
      setError("Your browser does not support speech recognition. Please use Chrome, Edge, or Safari.");
      return;
    }

    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) return;
    const recognition = new SpeechRecognitionClass();
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "ar-SA";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListeningRef.current = true;
      setStatus("listening");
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
        setTranscript((prev) => prev + finalText);
      }
      setInterimTranscript(interimText);
    };

    recognition.onerror = (event) => {
      isListeningRef.current = false;
      
      if (event.error === "not-allowed" || event.error === "permission-denied") {
        setStatus("permission_denied");
        setError("Microphone access was denied. Please allow microphone access to use speech recognition.");
      } else if (event.error === "no-speech") {
        setError("No speech was detected. Please try speaking again.");
        setStatus("idle");
      } else if (event.error === "network") {
        setError("Network error occurred. Please check your internet connection.");
        setStatus("error");
      } else if (event.error === "aborted") {
        setStatus("idle");
      } else {
        setStatus("error");
        setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      isListeningRef.current = false;
      setInterimTranscript("");
      if (status === "listening") {
        setStatus("idle");
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [isSupported]);

  const startListening = useCallback(async () => {
    if (!recognitionRef.current || !isSupported) return;

    setStatus("requesting_permission");
    setError(null);

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      recognitionRef.current.start();
    } catch (err) {
      setStatus("permission_denied");
      setError("Microphone access was denied. Please allow microphone access in your browser settings.");
    }
  }, [isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListeningRef.current) {
      recognitionRef.current.stop();
      setStatus("processing");
      setTimeout(() => {
        setStatus("idle");
      }, 500);
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
  }, []);

  return {
    transcript,
    interimTranscript,
    status,
    error,
    isListening: status === "listening",
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
  };
}

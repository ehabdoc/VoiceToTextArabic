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

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

export function useSpeechRecognition(): SpeechRecognitionHook {
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [status, setStatus] = useState<RecognitionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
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

    recognition.onresult = (event: SpeechRecognitionEvent) => {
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

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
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

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

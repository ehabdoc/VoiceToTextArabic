import { Mic, MicOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RecognitionStatus } from "@/hooks/use-speech-recognition";

interface MicrophoneButtonProps {
  status: RecognitionStatus;
  isListening: boolean;
  onToggle: () => void;
}

export function MicrophoneButton({ status, isListening, onToggle }: MicrophoneButtonProps) {
  const isDisabled = status === "not_supported" || status === "permission_denied";
  const isProcessing = status === "requesting_permission" || status === "processing";

  return (
    <div className="relative flex items-center justify-center">
      {isListening && (
        <>
          <div className="absolute w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-destructive/20 animate-pulse-ring" />
          <div className="absolute w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-destructive/10 animate-pulse-ring" style={{ animationDelay: "0.2s" }} />
        </>
      )}
      
      <button
        onClick={onToggle}
        disabled={isDisabled || isProcessing}
        data-testid="button-microphone"
        aria-label={isListening ? "Stop recording" : "Start recording"}
        className={cn(
          "relative z-10 flex items-center justify-center w-24 h-24 sm:w-32 sm:h-32 rounded-full transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-primary/30",
          isListening 
            ? "bg-destructive text-destructive-foreground shadow-lg shadow-destructive/30" 
            : "bg-primary text-primary-foreground shadow-lg shadow-primary/30",
          isDisabled && "opacity-50 cursor-not-allowed",
          isProcessing && "animate-pulse"
        )}
      >
        {isProcessing ? (
          <Loader2 className="w-10 h-10 sm:w-12 sm:h-12 animate-spin" />
        ) : isListening ? (
          <MicOff className="w-10 h-10 sm:w-12 sm:h-12" />
        ) : (
          <Mic className="w-10 h-10 sm:w-12 sm:h-12" />
        )}
      </button>
    </div>
  );
}

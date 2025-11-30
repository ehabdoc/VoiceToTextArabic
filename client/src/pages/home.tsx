import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { MicrophoneButton } from "@/components/microphone-button";
import { StatusIndicator } from "@/components/status-indicator";
import { TranscriptionDisplay } from "@/components/transcription-display";
import { PermissionBanner } from "@/components/permission-banner";
import { Badge } from "@/components/ui/badge";
import { Languages } from "lucide-react";

export default function Home() {
  const {
    transcript,
    interimTranscript,
    status,
    error,
    isListening,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
  } = useSpeechRecognition();

  const handleToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="py-6 px-4 sm:px-6 border-b border-border">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 
              data-testid="text-title"
              className="text-2xl sm:text-3xl font-bold text-foreground"
            >
              Arabic Speech Recognition
            </h1>
            <p 
              data-testid="text-subtitle"
              className="text-base text-muted-foreground mt-1"
            >
              Convert your voice to Arabic text instantly
            </p>
          </div>
          <Badge 
            variant="secondary" 
            data-testid="badge-language"
            className="self-start sm:self-center flex items-center gap-1.5 px-3 py-1.5"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Arabic (العربية)</span>
          </Badge>
        </div>
      </header>

      <main className="flex-1 flex flex-col px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-8">
          <PermissionBanner status={status} error={error} />

          <section 
            className="flex flex-col items-center gap-8 py-8"
            aria-label="Recording controls"
          >
            <StatusIndicator status={status} />
            
            <MicrophoneButton 
              status={status}
              isListening={isListening}
              onToggle={handleToggle}
            />
            
            <p 
              data-testid="text-instruction"
              className="text-sm text-muted-foreground text-center max-w-sm"
            >
              {isSupported 
                ? "Click the microphone button and start speaking in Arabic"
                : "Speech recognition is not supported in your browser"
              }
            </p>
          </section>

          <section aria-label="Transcription output">
            <TranscriptionDisplay 
              transcript={transcript}
              interimTranscript={interimTranscript}
              onClear={resetTranscript}
            />
          </section>
        </div>
      </main>

      <footer className="py-4 px-4 sm:px-6 border-t border-border">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <p data-testid="text-powered-by">
            Powered by Web Speech API
          </p>
          <p data-testid="text-privacy">
            Audio is processed locally in your browser
          </p>
        </div>
      </footer>
    </div>
  );
}

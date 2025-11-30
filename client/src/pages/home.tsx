import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { MicrophoneButton } from "@/components/microphone-button";
import { StatusIndicator } from "@/components/status-indicator";
import { TranscriptionDisplay } from "@/components/transcription-display";
import { PermissionBanner } from "@/components/permission-banner";
import { DialectSelector } from "@/components/dialect-selector";
import { TranscriptionHistory, useTranscriptionHistory } from "@/components/transcription-history";
import { exportAsText } from "@/lib/export";

export default function Home() {
  const {
    transcript,
    interimTranscript,
    status,
    error,
    isListening,
    isPaused,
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
  } = useSpeechRecognition();

  const { saveToHistory } = useTranscriptionHistory();

  const handleSaveToHistory = () => {
    if (transcript.trim()) {
      saveToHistory(transcript, dialect);
    }
  };

  const handleExport = () => {
    exportAsText(transcript, "arabic-transcription");
  };

  const handleLoadFromHistory = (text: string) => {
    setTranscript(text);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="py-6 px-4 sm:px-6 border-b border-border">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
            <DialectSelector 
              value={dialect}
              onChange={setDialect}
              disabled={!canChangeDialect}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-8">
          <PermissionBanner status={status} error={error} />

          <section 
            className="flex flex-col items-center gap-6 py-8"
            aria-label="Recording controls"
          >
            <StatusIndicator status={status} />
            
            <MicrophoneButton 
              status={status}
              isListening={isListening}
              isPaused={isPaused}
              onStart={startListening}
              onStop={stopListening}
              onPause={pauseListening}
              onResume={resumeListening}
            />
            
            <p 
              data-testid="text-instruction"
              className="text-sm text-muted-foreground text-center max-w-sm"
            >
              {!isSupported 
                ? "Speech recognition is not supported in your browser"
                : isListening
                ? "Speak clearly in Arabic. Click pause to take a break."
                : isPaused
                ? "Recording paused. Click to resume or stop to finish."
                : "Click the microphone button and start speaking in Arabic"
              }
            </p>
          </section>

          <section aria-label="Transcription output">
            <TranscriptionDisplay 
              transcript={transcript}
              interimTranscript={interimTranscript}
              onClear={resetTranscript}
              onTranscriptChange={setTranscript}
              onSave={handleSaveToHistory}
              onExport={handleExport}
            />
          </section>

          <section aria-label="Transcription history">
            <TranscriptionHistory 
              onLoad={handleLoadFromHistory}
              currentDialect={dialect}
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

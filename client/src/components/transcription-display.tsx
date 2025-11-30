import { useState, useRef, useEffect } from "react";
import { Copy, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface TranscriptionDisplayProps {
  transcript: string;
  interimTranscript: string;
  onClear: () => void;
}

export function TranscriptionDisplay({ 
  transcript, 
  interimTranscript, 
  onClear 
}: TranscriptionDisplayProps) {
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const fullText = transcript + interimTranscript;
  const hasContent = fullText.trim().length > 0;
  const wordCount = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;
  const charCount = fullText.length;

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [transcript, interimTranscript]);

  const handleCopy = async () => {
    if (!hasContent) return;
    
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  return (
    <Card className="relative w-full bg-card border-card-border">
      <div className="flex items-center justify-between p-4 border-b border-card-border">
        <h2 className="text-sm font-medium text-muted-foreground">Transcription</h2>
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            onClick={handleCopy}
            disabled={!hasContent}
            data-testid="button-copy"
            aria-label="Copy transcription"
            className={cn(
              "transition-colors",
              copied && "text-green-500"
            )}
          >
            {copied ? (
              <Check className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={onClear}
            disabled={!hasContent}
            data-testid="button-clear"
            aria-label="Clear transcription"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="min-h-64 max-h-96 overflow-y-auto p-6 scroll-smooth"
      >
        {hasContent ? (
          <p 
            lang="ar"
            dir="rtl"
            data-testid="text-transcription"
            className="font-arabic text-2xl leading-loose text-right text-foreground"
          >
            {transcript}
            {interimTranscript && (
              <span className="text-muted-foreground opacity-70">
                {interimTranscript}
              </span>
            )}
          </p>
        ) : (
          <div className="flex items-center justify-center h-full min-h-48">
            <p 
              data-testid="text-empty-state"
              className="text-muted-foreground text-center"
            >
              Start speaking to see transcription...
            </p>
          </div>
        )}
      </div>

      {hasContent && (
        <div className="px-4 pb-3 pt-1 border-t border-card-border">
          <p 
            data-testid="text-word-count"
            className="text-xs text-muted-foreground"
          >
            {charCount} characters · {wordCount} words
          </p>
        </div>
      )}
    </Card>
  );
}

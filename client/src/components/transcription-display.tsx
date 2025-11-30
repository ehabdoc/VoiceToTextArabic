import { useState, useRef, useEffect } from "react";
import { Copy, Check, Trash2, Download, Edit3, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface TranscriptionDisplayProps {
  transcript: string;
  interimTranscript: string;
  onClear: () => void;
  onTranscriptChange: (text: string) => void;
  onSave?: () => void;
  onExport?: () => void;
}

export function TranscriptionDisplay({ 
  transcript, 
  interimTranscript, 
  onClear,
  onTranscriptChange,
  onSave,
  onExport,
}: TranscriptionDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(transcript);
  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const fullText = transcript + interimTranscript;
  const hasContent = fullText.trim().length > 0 || editText.trim().length > 0;
  const displayText = isEditing ? editText : fullText;
  const wordCount = displayText.trim() ? displayText.trim().split(/\s+/).length : 0;
  const charCount = displayText.length;

  useEffect(() => {
    if (!isEditing) {
      setEditText(transcript);
    }
  }, [transcript, isEditing]);

  useEffect(() => {
    if (containerRef.current && !isEditing) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [transcript, interimTranscript, isEditing]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(textareaRef.current.value.length, textareaRef.current.value.length);
    }
  }, [isEditing]);

  const handleCopy = async () => {
    if (!hasContent) return;
    
    try {
      await navigator.clipboard.writeText(isEditing ? editText : fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  const handleStartEdit = () => {
    setEditText(transcript);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    onTranscriptChange(editText);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditText(transcript);
    setIsEditing(false);
  };

  const handleClear = () => {
    setEditText("");
    setIsEditing(false);
    onClear();
  };

  return (
    <Card className="relative w-full bg-card border-card-border">
      <div className="flex items-center justify-between p-4 border-b border-card-border flex-wrap gap-2">
        <h2 className="text-sm font-medium text-muted-foreground">Transcription</h2>
        <div className="flex items-center gap-1">
          {isEditing ? (
            <>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleSaveEdit}
                data-testid="button-save-edit"
                aria-label="Save changes"
                className="text-green-500"
              >
                <Save className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCancelEdit}
                data-testid="button-cancel-edit"
                aria-label="Cancel editing"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleStartEdit}
                disabled={!hasContent}
                data-testid="button-edit"
                aria-label="Edit transcription"
              >
                <Edit3 className="w-4 h-4" />
              </Button>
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
              {onExport && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onExport}
                  disabled={!hasContent}
                  data-testid="button-export"
                  aria-label="Export transcription"
                >
                  <Download className="w-4 h-4" />
                </Button>
              )}
              {onSave && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onSave}
                  disabled={!hasContent}
                  data-testid="button-save-history"
                  aria-label="Save to history"
                >
                  <Save className="w-4 h-4" />
                </Button>
              )}
              <Button
                size="icon"
                variant="ghost"
                onClick={handleClear}
                disabled={!hasContent}
                data-testid="button-clear"
                aria-label="Clear transcription"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="min-h-64 max-h-96 overflow-y-auto p-6 scroll-smooth"
      >
        {isEditing ? (
          <Textarea
            ref={textareaRef}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            lang="ar"
            dir="rtl"
            data-testid="textarea-edit"
            className="font-arabic text-2xl leading-loose text-right min-h-48 resize-none border-0 focus-visible:ring-1"
            placeholder="Edit your transcription..."
          />
        ) : hasContent ? (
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

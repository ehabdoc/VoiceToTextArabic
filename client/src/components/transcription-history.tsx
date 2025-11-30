import { useState, useEffect } from "react";
import { History, Trash2, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export interface HistoryItem {
  id: string;
  text: string;
  dialect: string;
  timestamp: number;
}

const STORAGE_KEY = "arabic-speech-history";

interface TranscriptionHistoryProps {
  onLoad: (text: string) => void;
  currentDialect: string;
}

export function useTranscriptionHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse history:", e);
      }
    }
  }, []);

  const saveToHistory = (text: string, dialect: string) => {
    if (!text.trim()) return;
    
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      text: text.trim(),
      dialect,
      timestamp: Date.now(),
    };
    
    const newHistory = [newItem, ...history].slice(0, 20);
    setHistory(newHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  };

  const deleteFromHistory = (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    setHistory(newHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return { history, saveToHistory, deleteFromHistory, clearHistory };
}

export function TranscriptionHistory({ onLoad, currentDialect }: TranscriptionHistoryProps) {
  const { history, deleteFromHistory, clearHistory } = useTranscriptionHistory();
  const [isExpanded, setIsExpanded] = useState(false);

  if (history.length === 0) {
    return null;
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const truncateText = (text: string, maxLength: number = 80) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  return (
    <Card className="w-full bg-card border-card-border">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover-elevate rounded-t-lg"
        data-testid="button-toggle-history"
      >
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-medium text-muted-foreground">
            History ({history.length})
          </h2>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {isExpanded && (
        <>
          <div className="border-t border-card-border">
            <ScrollArea className="max-h-64">
              <div className="p-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-2 p-3 rounded-md hover-elevate group"
                  >
                    <FileText className="w-4 h-4 text-muted-foreground mt-1 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <button
                        onClick={() => onLoad(item.text)}
                        className="text-left w-full"
                        data-testid={`button-load-history-${item.id}`}
                      >
                        <p 
                          lang="ar" 
                          dir="rtl" 
                          className="font-arabic text-sm text-foreground line-clamp-2"
                        >
                          {truncateText(item.text)}
                        </p>
                      </button>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDate(item.timestamp)}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteFromHistory(item.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                      data-testid={`button-delete-history-${item.id}`}
                      aria-label="Delete from history"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
          
          <div className="p-3 border-t border-card-border flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearHistory}
              data-testid="button-clear-history"
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Clear All
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}

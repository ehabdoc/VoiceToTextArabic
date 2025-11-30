import { cn } from "@/lib/utils";
import type { RecognitionStatus } from "@/hooks/use-speech-recognition";

interface StatusIndicatorProps {
  status: RecognitionStatus;
}

const statusMessages: Record<RecognitionStatus, string> = {
  idle: "Ready to listen",
  requesting_permission: "Requesting microphone access...",
  listening: "Listening...",
  paused: "Paused",
  processing: "Processing...",
  permission_denied: "Microphone access denied",
  not_supported: "Browser not supported",
  error: "An error occurred",
};

export function StatusIndicator({ status }: StatusIndicatorProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        {status === "listening" && (
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive" />
          </span>
        )}
        <span 
          data-testid="text-status"
          className={cn(
            "text-xl sm:text-2xl font-semibold transition-colors duration-300",
            status === "listening" && "text-destructive",
            status === "paused" && "text-chart-4",
            status === "permission_denied" && "text-destructive",
            status === "not_supported" && "text-muted-foreground",
            status === "error" && "text-destructive",
            (status === "idle" || status === "requesting_permission" || status === "processing") && "text-foreground"
          )}
        >
          {statusMessages[status]}
        </span>
      </div>
    </div>
  );
}

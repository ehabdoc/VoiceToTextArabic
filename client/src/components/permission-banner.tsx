import { AlertTriangle, Info, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { RecognitionStatus } from "@/hooks/use-speech-recognition";
import { Button } from "@/components/ui/button";

interface PermissionBannerProps {
  status: RecognitionStatus;
  error: string | null;
}

export function PermissionBanner({ status, error }: PermissionBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const showBanner = 
    status === "permission_denied" || 
    status === "not_supported" || 
    (status === "error" && error);

  if (!showBanner) return null;

  const isWarning = status === "permission_denied" || status === "error";
  const Icon = isWarning ? AlertTriangle : Info;

  return (
    <div 
      role="alert"
      data-testid="banner-permission"
      className={cn(
        "w-full px-4 py-3 flex items-start gap-3 rounded-lg",
        isWarning 
          ? "bg-destructive/10 text-destructive border border-destructive/20" 
          : "bg-muted text-muted-foreground border border-muted"
      )}
    >
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm font-medium">
          {status === "permission_denied" && "Microphone Access Required"}
          {status === "not_supported" && "Browser Not Supported"}
          {status === "error" && "Error Occurred"}
        </p>
        <p className="text-sm mt-1 opacity-90">
          {error || "An unexpected error occurred. Please try again."}
        </p>
        {status === "not_supported" && (
          <p className="text-sm mt-2 opacity-75">
            Please use Chrome, Edge, or Safari for speech recognition.
          </p>
        )}
      </div>
      <Button
        size="icon"
        variant="ghost"
        onClick={() => setDismissed(true)}
        data-testid="button-dismiss-banner"
        aria-label="Dismiss"
        className="flex-shrink-0 -mt-1 -mr-1"
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
}

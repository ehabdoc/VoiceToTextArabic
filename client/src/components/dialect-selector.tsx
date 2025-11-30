import { ARABIC_DIALECTS } from "@/hooks/use-speech-recognition";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Languages } from "lucide-react";

interface DialectSelectorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function DialectSelector({ value, onChange, disabled }: DialectSelectorProps) {
  const selectedDialect = ARABIC_DIALECTS.find(d => d.code === value);

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger 
        data-testid="select-dialect"
        className="w-full sm:w-64"
      >
        <div className="flex items-center gap-2">
          <Languages className="w-4 h-4 text-muted-foreground" />
          <SelectValue>
            {selectedDialect ? (
              <span className="flex items-center gap-2">
                <span>{selectedDialect.name}</span>
                <span className="text-muted-foreground font-arabic text-sm">({selectedDialect.nativeName})</span>
              </span>
            ) : (
              "Select dialect"
            )}
          </SelectValue>
        </div>
      </SelectTrigger>
      <SelectContent>
        {ARABIC_DIALECTS.map((dialect) => (
          <SelectItem 
            key={dialect.code} 
            value={dialect.code}
            data-testid={`option-dialect-${dialect.code}`}
          >
            <div className="flex items-center gap-2">
              <span>{dialect.name}</span>
              <span className="text-muted-foreground font-arabic text-sm">({dialect.nativeName})</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

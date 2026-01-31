import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, X, ArrowRight, Loader2 } from "lucide-react";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { cn } from "@/lib/utils";

interface TextInputAreaProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  placeholder?: string;
  showVoiceInput?: boolean;
  label: string;
}

export function TextInputArea({
  value,
  onChange,
  onSubmit,
  isLoading,
  placeholder = "Enter your text here...",
  showVoiceInput = false,
  label,
}: TextInputAreaProps) {
  const { isListening, isSupported, transcript, startListening, stopListening, clearTranscript } =
    useVoiceInput();

  // Append voice transcript to input
  useEffect(() => {
    if (transcript) {
      onChange(value + (value ? " " : "") + transcript);
      clearTranscript();
    }
  }, [transcript, value, onChange, clearTranscript]);

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleClear = () => {
    onChange("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="space-y-3">
      <label htmlFor="text-input" className="block text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <Textarea
          id="text-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            "min-h-[150px] text-base resize-none pr-12",
            "focus:ring-2 focus:ring-primary/50",
            isListening && "border-success ring-2 ring-success/30"
          )}
          disabled={isLoading}
          aria-describedby="input-help"
        />
        
        {/* Clear button */}
        {value && !isLoading && (
          <button
            onClick={handleClear}
            className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-muted transition-colors"
            aria-label="Clear text"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>

      <p id="input-help" className="text-sm text-muted-foreground">
        Press Ctrl+Enter (or Cmd+Enter) to submit
      </p>

      <div className="flex flex-wrap gap-3">
        {showVoiceInput && isSupported && (
          <Button
            type="button"
            variant={isListening ? "default" : "secondary"}
            onClick={handleVoiceToggle}
            className={cn(
              "gap-2",
              isListening && "bg-success hover:bg-success/90 animate-pulse-gentle"
            )}
            aria-label={isListening ? "Stop voice input" : "Start voice input"}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4" />
                Stop Recording
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                Voice Input
              </>
            )}
          </Button>
        )}

        <Button
          onClick={onSubmit}
          disabled={!value.trim() || isLoading}
          className="gap-2 flex-1 sm:flex-none"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              Process
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

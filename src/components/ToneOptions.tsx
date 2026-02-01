import { useEffect } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mic, MicOff } from "lucide-react";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { cn } from "@/lib/utils";

const toneOptions = [
  { value: "professional", label: "Professional", description: "Formal and polished" },
  { value: "friendly", label: "Friendly", description: "Warm and casual" },
  { value: "assertive", label: "Assertive", description: "Direct and confident" },
  { value: "empathetic", label: "Empathetic", description: "Caring and supportive" },
  { value: "enthusiastic", label: "Enthusiastic", description: "Energetic and positive" },
];

interface ToneOptionsProps {
  selectedTone: string;
  onToneChange: (tone: string) => void;
  additionalContext: string;
  onContextChange: (context: string) => void;
}

export function ToneOptions({
  selectedTone,
  onToneChange,
  additionalContext,
  onContextChange,
}: ToneOptionsProps) {
  const { isListening, isSupported, transcript, startListening, stopListening, clearTranscript } =
    useVoiceInput();

  // Append voice transcript to context
  useEffect(() => {
    if (transcript) {
      onContextChange(additionalContext + (additionalContext ? " " : "") + transcript);
      clearTranscript();
    }
  }, [transcript, additionalContext, onContextChange, clearTranscript]);

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label className="text-sm font-medium">Choose a tone style</Label>
        <RadioGroup
          value={selectedTone}
          onValueChange={onToneChange}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          {toneOptions.map((option) => (
            <label
              key={option.value}
              htmlFor={option.value}
              className="flex items-start gap-3 p-4 rounded-lg border-2 border-border hover:border-tone/50 cursor-pointer transition-colors has-[:checked]:border-tone has-[:checked]:bg-tone-light"
            >
              <RadioGroupItem value={option.value} id={option.value} className="mt-0.5" />
              <div>
                <span className="font-medium block">{option.label}</span>
                <span className="text-sm text-muted-foreground">{option.description}</span>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label htmlFor="additional-context" className="text-sm font-medium">
          Additional context (optional)
        </Label>
        <div className="relative">
          <Textarea
            id="additional-context"
            value={additionalContext}
            onChange={(e) => onContextChange(e.target.value)}
            placeholder="E.g., 'This is for a job application' or 'I want to decline politely'"
            className={cn(
              "min-h-[80px] text-base",
              isListening && "border-success ring-2 ring-success/30"
            )}
          />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Help the AI understand the situation better
          </p>
          {isSupported && (
            <Button
              type="button"
              variant={isListening ? "default" : "secondary"}
              size="sm"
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
                  Stop
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Voice
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

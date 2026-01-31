import { useState, useEffect } from "react";
import { FeatureCard } from "@/components/FeatureCard";
import { TextInputArea } from "@/components/TextInputArea";
import { ResultDisplay } from "@/components/ResultDisplay";
import { ToneOptions } from "@/components/ToneOptions";
import { useContextLens } from "@/hooks/useContextLens";
import { useExtensionBridge } from "@/hooks/useExtensionBridge";
import { Separator } from "@/components/ui/separator";

type FeatureType = "decode" | "simplify" | "tone";

const features = [
  {
    id: "decode" as const,
    title: "Context Decoder",
    description: "Understand the real meaning behind messages",
    icon: "decoder" as const,
  },
  {
    id: "simplify" as const,
    title: "Simplify",
    description: "Make complex text easy to understand",
    icon: "simplify" as const,
  },
  {
    id: "tone" as const,
    title: "Tone Check",
    description: "Craft the perfect response",
    icon: "tone" as const,
  },
];

const inputLabels: Record<FeatureType, string> = {
  decode: "Paste the text you want to understand better",
  simplify: "Paste the complex text you want simplified",
  tone: "What do you want to say?",
};

const inputPlaceholders: Record<FeatureType, string> = {
  decode: 'E.g., "Sure, I\'d love to help with that..." or any message you\'re unsure about',
  simplify: "E.g., banking terms, legal documents, government forms, or slang you don't understand",
  tone: "E.g., 'I can't come to the meeting tomorrow' or 'I want to ask for a raise'",
};

const resultTitles: Record<FeatureType, string> = {
  decode: "Context Analysis",
  simplify: "Simplified Version",
  tone: "Suggested Response",
};

export default function Index() {
  const [activeFeature, setActiveFeature] = useState<FeatureType>("decode");
  const [inputText, setInputText] = useState("");
  const [toneStyle, setToneStyle] = useState("friendly");
  const [additionalContext, setAdditionalContext] = useState("");

  const { processText, isLoading, result, clear } = useContextLens({ feature: activeFeature });
  const { pendingAction, clearPendingAction, isExtension } = useExtensionBridge();

  // Handle incoming text from extension content script or context menu
  useEffect(() => {
    if (pendingAction) {
      setActiveFeature(pendingAction.type);
      setInputText(pendingAction.text);
      clearPendingAction();
      
      // Auto-process the text
      setTimeout(() => {
        if (pendingAction.type === "tone") {
          processText(pendingAction.text, toneStyle, additionalContext);
        } else {
          processText(pendingAction.text);
        }
      }, 100);
    }
  }, [pendingAction, clearPendingAction, processText, toneStyle, additionalContext]);

  const handleFeatureChange = (feature: FeatureType) => {
    setActiveFeature(feature);
    setInputText("");
    setAdditionalContext("");
    clear();
  };

  const handleSubmit = () => {
    if (activeFeature === "tone") {
      processText(inputText, toneStyle, additionalContext);
    } else {
      processText(inputText);
    }
  };

  // Extension popup sizing
  const containerClasses = isExtension 
    ? "w-[400px] min-h-[500px] max-h-[600px] overflow-y-auto bg-background"
    : "min-h-screen bg-background";

  return (
    <div className={containerClasses}>
      {/* Header */}
      <header className="border-b border-border bg-card/50 sticky top-0 z-10">
        <div className="container max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-6 h-6 text-primary"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="4" />
                <line x1="12" y1="2" x2="12" y2="6" />
                <line x1="12" y1="18" x2="12" y2="22" />
                <line x1="2" y1="12" x2="6" y2="12" />
                <line x1="18" y1="12" x2="22" y2="12" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">ContextLens</h1>
              <p className="text-xs text-muted-foreground">
                Understand, simplify, and communicate better
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Feature Selection */}
        <section aria-labelledby="features-heading">
          <h2 id="features-heading" className="sr-only">
            Choose a feature
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {features.map((feature) => (
              <FeatureCard
                key={feature.id}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
                isActive={activeFeature === feature.id}
                onClick={() => handleFeatureChange(feature.id)}
              />
            ))}
          </div>
        </section>

        <Separator />

        {/* Input Section */}
        <section className="space-y-6" aria-labelledby="input-heading">
          <h2 id="input-heading" className="text-xl font-semibold text-foreground">
            {features.find((f) => f.id === activeFeature)?.title}
          </h2>

          {activeFeature === "tone" && (
            <ToneOptions
              selectedTone={toneStyle}
              onToneChange={setToneStyle}
              additionalContext={additionalContext}
              onContextChange={setAdditionalContext}
            />
          )}

          <TextInputArea
            value={inputText}
            onChange={setInputText}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            placeholder={inputPlaceholders[activeFeature]}
            label={inputLabels[activeFeature]}
            showVoiceInput={activeFeature === "tone"}
          />
        </section>

        {/* Results */}
        <section aria-labelledby="result-heading" aria-live="polite">
          <h2 id="result-heading" className="sr-only">
            Results
          </h2>
          <ResultDisplay
            result={result}
            isLoading={isLoading}
            title={resultTitles[activeFeature]}
          />
        </section>
      </main>

      {/* Footer - hide in extension mode for space */}
      {!isExtension && (
        <footer className="border-t border-border mt-auto">
          <div className="container max-w-4xl mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
            <p>ContextLens — Making communication accessible for everyone</p>
          </div>
        </footer>
      )}
    </div>
  );
}

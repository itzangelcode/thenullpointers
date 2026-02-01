import { useState } from "react";
import { FeatureCard } from "@/components/FeatureCard";
import { TextInputArea } from "@/components/TextInputArea";
import { ResultDisplay } from "@/components/ResultDisplay";
import { ToneOptions } from "@/components/ToneOptions";
import { useContextLens } from "@/hooks/useContextLens";
import { Separator } from "@/components/ui/separator";
import logoImage from "@/assets/logo.png";

type FeatureType = "decode" | "tone";

const features = [
  {
    id: "decode" as const,
    title: "Context Decoder",
    description: "Understand the real meaning behind messages",
    icon: "decoder" as const,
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
  tone: "What do you want to say?",
};

const inputPlaceholders: Record<FeatureType, string> = {
  decode: 'E.g., "Sure, I\'d love to help with that..." or any message you\'re unsure about',
  tone: "E.g., 'I can't come to the meeting tomorrow' or 'I want to ask for a raise'",
};

const resultTitles: Record<FeatureType, string> = {
  decode: "Context Analysis",
  tone: "Suggested Response",
};

export default function Index() {
  const [activeFeature, setActiveFeature] = useState<FeatureType>("decode");
  const [inputText, setInputText] = useState("");
  const [toneStyle, setToneStyle] = useState("friendly");
  const [additionalContext, setAdditionalContext] = useState("");

  const { processText, isLoading, result, clear } = useContextLens({ feature: activeFeature });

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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-sm">
        <div className="container max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <img
              src={logoImage}
              alt="ContextLens logo"
              className="w-12 h-12 sm:w-14 sm:h-14"
            />
            <div>
              <h1 className="text-2xl font-bold text-foreground">ContextLens</h1>
              <p className="text-sm text-muted-foreground">
                Less confusion. More connection.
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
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

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="container max-w-4xl mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>ContextLens — Making communication accessible for everyone</p>
        </div>
      </footer>
    </div>
  );
}

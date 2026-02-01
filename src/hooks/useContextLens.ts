import { useState, useCallback } from "react";
import { toast } from "sonner";

type FeatureType = "decode" | "simplify" | "tone";

interface UseContextLensOptions {
  feature: FeatureType;
}

export function useContextLens({ feature }: UseContextLensOptions) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string>("");

  const processText = useCallback(
    async (text: string, toneStyle?: string, additionalContext?: string) => {
      if (!text.trim()) {
        toast.error("Please enter some text to process");
        return;
      }

      setIsLoading(true);
      setResult("");

      const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
      const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      try {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/context-lens`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
          body: JSON.stringify({
            text,
            feature,
            toneStyle,
            additionalContext,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to process request");
        }

        if (!response.body) {
          throw new Error("No response body");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let textBuffer = "";
        let fullText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          textBuffer += decoder.decode(value, { stream: true });

          let newlineIndex: number;
          while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
            let line = textBuffer.slice(0, newlineIndex);
            textBuffer = textBuffer.slice(newlineIndex + 1);

            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (line.startsWith(":") || line.trim() === "") continue;
            if (!line.startsWith("data: ")) continue;

            const jsonStr = line.slice(6).trim();
            if (jsonStr === "[DONE]") break;

            try {
              const parsed = JSON.parse(jsonStr);
              // Gemini API format: candidates[0].content.parts[0].text
              const content = parsed.candidates?.[0]?.content?.parts?.[0]?.text as string | undefined;
              if (content) {
                fullText += content;
                setResult(fullText);
              }
            } catch {
              // Incomplete JSON, put back and wait
              textBuffer = line + "\n" + textBuffer;
              break;
            }
          }
        }
      } catch (error) {
        console.error("Context Lens error:", error);
        toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [feature]
  );

  const clear = useCallback(() => {
    setResult("");
  }, []);

  return {
    processText,
    isLoading,
    result,
    clear,
  };
}

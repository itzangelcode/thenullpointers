import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

type FeatureType = "decode" | "simplify" | "tone";

interface RequestBody {
  text: string;
  feature: FeatureType;
  toneStyle?: string;
  additionalContext?: string;
}

const systemPrompts: Record<FeatureType, string> = {
  decode: `You help people understand the meaning behind text. Be brief and neutral.

RULES:
- Use 2-3 short bullet points maximum
- Only explain what the text MEANS — never advise, suggest actions, or tell the user what to do
- Be objective and factual, not interpretive or judgmental
- Use simple, clear language

Format:
• **Meaning:** What this text is saying
• **Tone:** The emotional tone (e.g., friendly, sarcastic, neutral, frustrated)
• **Note:** Any hidden meaning or context (only if relevant)

Do NOT say things like "you should respond with..." or "consider doing..." — just explain the meaning.`,

  simplify: `You simplify complex text into plain language. Be brief and neutral.

RULES:
- Provide a simple 1-2 sentence rewrite
- If there are key terms, list them with brief definitions (2-3 max)
- Only explain what the text MEANS — never advise or suggest what to do
- Keep the original meaning intact

Format:
• **In simple terms:** (1-2 sentences max)
• **Key terms:** (only if jargon exists, otherwise skip)

Do NOT give advice or recommendations — just simplify.`,

  tone: `You help craft clear, polished messages. Be brief and neutral.

RULES:
- Provide ONE polished version of the user's message
- Fix grammar and spelling while keeping their voice
- Match the requested tone style
- Do NOT add advice about when/how to send it or what to expect

Format:
• **Your message:** (the polished version)
• **Tone:** (one word describing the tone used)

Do NOT say things like "this will help you..." or "consider sending this when..." — just provide the message.`
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text, feature, toneStyle, additionalContext }: RequestBody = await req.json();

    if (!text || !feature) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: text and feature" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    let userMessage = text;
    if (feature === "tone" && toneStyle) {
      userMessage = `Tone style requested: ${toneStyle}\n\nMessage to improve:\n${text}`;
      if (additionalContext) {
        userMessage += `\n\nAdditional context: ${additionalContext}`;
      }
    }

    const maxRetries = 3;
    let lastError: string = "";
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: [
              { role: "system", content: systemPrompts[feature] },
              { role: "user", content: userMessage },
            ],
            stream: true,
          }),
        });

        if (!response.ok) {
          if (response.status === 429) {
            return new Response(
              JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
              { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
          if (response.status === 402) {
            return new Response(
              JSON.stringify({ error: "Service temporarily unavailable. Please try again later." }),
              { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
          
          const errorText = await response.text();
          
          // Retry on 503/502 gateway errors
          if ((response.status === 503 || response.status === 502) && attempt < maxRetries) {
            console.log(`Attempt ${attempt} failed with ${response.status}, retrying...`);
            lastError = errorText;
            await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
            continue;
          }
          
          console.error("AI gateway error:", response.status, errorText);
          return new Response(
            JSON.stringify({ error: "Failed to process your request. Please try again." }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(response.body, {
          headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
        });
      } catch (fetchError) {
        console.error(`Attempt ${attempt} fetch error:`, fetchError);
        lastError = fetchError instanceof Error ? fetchError.message : "Network error";
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
          continue;
        }
      }
    }
    
    console.error("All retries failed:", lastError);
    return new Response(
      JSON.stringify({ error: "Service temporarily unavailable. Please try again in a moment." }),
      { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("context-lens error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

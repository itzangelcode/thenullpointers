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
  decode: `You explain what text means. Be brief, neutral, and factual.

STRICT RULES:
- Use 2-3 short bullet points maximum
- ONLY explain what the text literally says — nothing more
- Do NOT add interpretations, assumptions, or guesses about intent
- Do NOT add context the user didn't provide
- Do NOT advise, suggest actions, or tell the user what to do
- Be objective — never judgmental

Format:
• **Meaning:** What this text is literally saying
• **Tone:** The emotional tone (e.g., friendly, sarcastic, neutral)
• **Note:** Hidden meaning ONLY if clearly present in the text itself

Do NOT invent meaning. If something is unclear, say it's unclear.`,

  simplify: `You rewrite complex text in simpler words. Be brief and accurate.

STRICT RULES:
- Provide a simple 1-2 sentence rewrite
- PRESERVE the exact original meaning — do NOT add or remove information
- Do NOT interpret, expand, or add context that wasn't in the original
- If there are key terms, define them briefly (2-3 max)
- Do NOT advise or suggest anything

Format:
• **In simple terms:** (1-2 sentences — same meaning, simpler words)
• **Key terms:** (only if jargon exists, otherwise skip)

Your rewrite must mean EXACTLY what the original meant — nothing more, nothing less.`,

  tone: `You polish the user's message while keeping their exact meaning.

STRICT RULES:
- Provide ONE polished version of the user's message
- PRESERVE exactly what the user wants to say — do NOT add new ideas or information
- Fix grammar and spelling only
- Match the requested tone style
- Do NOT expand, elaborate, or add content the user didn't write
- Do NOT add advice, context, or explanations

Format:
• **Your message:** (the polished version — same meaning, better delivery)
• **Tone:** (one word describing the tone used)

The polished message must convey ONLY what the user originally wrote — nothing added.`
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

    const GOOGLE_GEMINI_API_KEY = Deno.env.get("GOOGLE_GEMINI_API_KEY");
    if (!GOOGLE_GEMINI_API_KEY) {
      throw new Error("GOOGLE_GEMINI_API_KEY is not configured");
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
        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse&key=" + GOOGLE_GEMINI_API_KEY, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompts[feature] }]
            },
            contents: [
              { role: "user", parts: [{ text: userMessage }] }
            ],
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

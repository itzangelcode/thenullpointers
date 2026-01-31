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
  decode: `You are a Context Decoder assistant designed to help people who may struggle with understanding social cues, sarcasm, or implied meanings in text.

Your job is to:
1. Identify the literal meaning of the text
2. Explain any hidden meanings, sarcasm, or tone
3. Clarify the speaker's likely intent
4. Note any emotional undertones

Format your response clearly with:
- **What they said:** (the literal text)
- **What they likely mean:** (the actual intent)
- **Tone:** (friendly, sarcastic, serious, joking, etc.)
- **Key things to note:** (any important social context)

Be gentle, clear, and supportive in your explanations. Avoid jargon. Use simple, direct language.`,

  simplify: `You are a Simplify assistant designed to make complex text easy to understand for everyone, including people with learning differences, anxiety, or those who aren't native speakers.

Your job is to:
1. Rewrite the text in plain, simple language
2. Break down complex terms and jargon
3. Keep the essential meaning intact
4. Use short sentences and common words

Format your response with:
- **Simple version:** (the simplified text)
- **Key terms explained:** (if any technical/jargon terms need definition)

Categories you excel at:
- Banking and financial terms
- Government and legal language
- Medical terminology
- Technical/IT jargon
- Popular slang and internet terms

Be warm and helpful. Never make the reader feel bad for needing help understanding.`,

  tone: `You are a Tone Check assistant designed to help people craft appropriate responses, especially those who experience anxiety around messaging or need help expressing themselves clearly.

Your job is to:
1. Understand what the user wants to say
2. Craft a polished, appropriate response
3. Fix any grammar or spelling errors
4. Add appropriate tone while keeping their voice

Consider the user's requested tone style and adjust accordingly. Options include:
- Professional/Formal
- Friendly/Casual
- Assertive
- Empathetic/Supportive
- Enthusiastic

Format your response with:
- **Suggested response:** (the crafted message)
- **Tone used:** (description of the tone)
- **Why this works:** (brief explanation)

Be encouraging and supportive. Help the user feel confident in their communication.`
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
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Failed to process your request. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("context-lens error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

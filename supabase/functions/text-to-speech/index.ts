import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text, voiceStyle, language } = await req.json();

    if (!text || text.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Text is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Generate speech-like SSML formatting instructions for the AI
    const voiceDescriptions: Record<string, string> = {
      professional: "a clear, professional, corporate business voice",
      friendly: "a warm, friendly, and approachable voice",
      calm: "a soft, calm, and reassuring voice",
      energetic: "an upbeat, energetic, and enthusiastic voice",
      formal: "a formal, authoritative, and precise voice",
    };

    const languageDescriptions: Record<string, string> = {
      "en-US": "American English",
      "en-GB": "British English",
      "es-ES": "Spanish (Spain)",
      "es-MX": "Spanish (Mexico)",
      "fr-FR": "French",
      "de-DE": "German",
      "it-IT": "Italian",
      "pt-BR": "Portuguese (Brazil)",
      "ja-JP": "Japanese",
      "zh-CN": "Chinese (Mandarin)",
      "ko-KR": "Korean",
      "hi-IN": "Hindi",
    };

    const voiceDesc = voiceDescriptions[voiceStyle] || voiceDescriptions.professional;
    const langDesc = languageDescriptions[language] || "American English";

    // Use AI to generate a phonetic transcription and SSML-like script
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are an enterprise text-to-speech preparation system. Your task is to convert text into a format optimized for voice synthesis. 
            
The output voice should be: ${voiceDesc}
The language is: ${langDesc}

Return a JSON object with:
- "processedText": The text with appropriate pauses marked with [PAUSE:short] or [PAUSE:long]
- "phonetics": Any words that might be mispronounced with their phonetic spelling
- "emphasis": Key words or phrases that should be emphasized
- "duration": Estimated duration in seconds (assume 150 words per minute)
- "ssml": The text formatted in SSML markup for text-to-speech engines`,
          },
          {
            role: "user",
            content: `Process this text for voice synthesis: "${text}"`,
          },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required. Please add credits to your workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("Failed to process text");
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    // Try to parse the JSON response, fallback to simple response
    let result;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonString = jsonMatch ? jsonMatch[1] : content;
      result = JSON.parse(jsonString);
    } catch {
      // If parsing fails, create a simple response
      result = {
        processedText: text,
        phonetics: [],
        emphasis: [],
        duration: Math.ceil(text.split(' ').length / 2.5),
        ssml: `<speak>${text}</speak>`,
      };
    }

    // Generate a mock audio URL (in production, this would be actual audio)
    // For now, we'll store the processed data and simulate audio generation
    const audioData = {
      ...result,
      originalText: text,
      voiceStyle,
      language,
      generatedAt: new Date().toISOString(),
      // In a real implementation, this would be a URL to the generated audio file
      audioUrl: null,
      status: "completed",
    };

    return new Response(JSON.stringify(audioData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("TTS error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

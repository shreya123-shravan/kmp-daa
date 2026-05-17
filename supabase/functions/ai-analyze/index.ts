import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { textA, textB, analysisType } = await req.json();

    if (!textA) {
      return new Response(
        JSON.stringify({ error: "textA is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const openrouterApiKey = Deno.env.get("OPENROUTER_API_KEY");

    if (!openrouterApiKey) {
      // Fallback: generate analysis without AI
      const analysis = generateLocalAnalysis(textA, textB, analysisType);
      return new Response(
        JSON.stringify({ analysis, source: "local" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let prompt = "";
    if (analysisType === "semantic" && textB) {
      prompt = `Analyze these two documents for semantic similarity and paraphrased plagiarism. Provide:
1. Semantic similarity score (0-100%)
2. Paraphrased sections detected
3. AI-generated content patterns
4. Summary of key similarities
5. Smart insights about the relationship between documents

Document A: ${textA.substring(0, 3000)}
Document B: ${textB.substring(0, 3000)}

Respond in JSON format with keys: similarityScore, paraphrasedSections, aiPatterns, summary, insights`;
    } else if (analysisType === "summarize") {
      prompt = `Summarize this document concisely. Highlight key points and any suspicious patterns that might indicate plagiarism or AI-generated content.

Document: ${textA.substring(0, 3000)}

Respond in JSON format with keys: summary, keyPoints, suspiciousPatterns, aiGeneratedLikelihood (0-100)`;
    } else {
      prompt = `Analyze this document for plagiarism indicators, AI-generated content patterns, and provide insights.

Document: ${textA.substring(0, 3000)}

Respond in JSON format with keys: plagiarismIndicators, aiGeneratedLikelihood (0-100), writingStyleAnalysis, recommendations`;
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openrouterApiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://plagscan-ai.app",
      },
      body: JSON.stringify({
        model: "google/gemini-2.0-flash-001",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter error:", errorText);
      const analysis = generateLocalAnalysis(textA, textB, analysisType);
      return new Response(
        JSON.stringify({ analysis, source: "local-fallback" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    let parsedAnalysis;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsedAnalysis = jsonMatch ? JSON.parse(jsonMatch[0]) : { rawContent: content };
    } catch {
      parsedAnalysis = { rawContent: content };
    }

    return new Response(
      JSON.stringify({ analysis: parsedAnalysis, source: "ai" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Edge function error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function generateLocalAnalysis(textA: string, textB: string | null, analysisType: string) {
  const wordCount = textA.split(/\s+/).length;
  const sentenceCount = textA.split(/[.!?]+/).filter(s => s.trim()).length;
  const avgSentenceLength = wordCount / Math.max(sentenceCount, 1);

  if (analysisType === "semantic" && textB) {
    const wordsA = new Set(textA.toLowerCase().split(/\s+/));
    const wordsB = new Set(textB.toLowerCase().split(/\s+/));
    const intersection = new Set([...wordsA].filter(x => wordsB.has(x)));
    const jaccardSimilarity = intersection.size / (wordsA.size + wordsB.size - intersection.size);

    return {
      similarityScore: Math.round(jaccardSimilarity * 100),
      paraphrasedSections: jaccardSimilarity > 0.3 ? ["Significant word overlap detected - possible paraphrasing"] : [],
      aiPatterns: ["Analysis requires AI model for deep pattern detection"],
      summary: `Documents share approximately ${Math.round(jaccardSimilarity * 100)}% vocabulary. ${jaccardSimilarity > 0.3 ? "High overlap suggests potential paraphrasing." : "Low overlap suggests original content."}`,
      insights: `Jaccard similarity: ${(jaccardSimilarity * 100).toFixed(1)}%. For deeper semantic analysis, connect an OpenRouter API key.`,
    };
  }

  if (analysisType === "summarize") {
    const sentences = textA.split(/[.!?]+/).filter(s => s.trim().length > 20);
    const keySentences = sentences.slice(0, 3).map(s => s.trim());
    return {
      summary: keySentences.join(". ") + ".",
      keyPoints: keySentences,
      suspiciousPatterns: avgSentenceLength > 30 ? ["Unusually long sentences - possible AI generation"] : [],
      aiGeneratedLikelihood: avgSentenceLength > 25 ? 45 : 15,
    };
  }

  return {
    plagiarismIndicators: wordCount < 50 ? ["Document too short for reliable analysis"] : [],
    aiGeneratedLikelihood: avgSentenceLength > 25 ? 35 : 10,
    writingStyleAnalysis: `Average sentence length: ${avgSentenceLength.toFixed(1)} words. ${avgSentenceLength > 25 ? "Consistent with AI-generated content." : "Consistent with human writing."}`,
    recommendations: ["For deeper AI analysis, connect an OpenRouter API key in settings"],
  };
}

import { NextRequest, NextResponse } from "next/server";

interface GrokOutputContent {
  type: string;
  text?: string;
}

interface GrokOutputItem {
  type: string;
  content?: GrokOutputContent[];
}

interface GrokResponse {
  output: GrokOutputItem[];
}

export async function POST(req: NextRequest) {
  try {
    const { claim } = await req.json();

    if (!claim || typeof claim !== "string" || claim.trim().length === 0) {
      return NextResponse.json(
        { error: "Please provide a news claim to check." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROK_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Grok API key is not configured." },
        { status: 500 }
      );
    }

    const systemPrompt = `You are a professional fact-checker AI. The user will give you a news claim or headline. You MUST:

1. Search the web thoroughly for evidence about this claim.
2. Analyze the credibility of the claim based on the evidence found.
3. Respond ONLY with a valid JSON object (no markdown, no code fences, no extra text) in this exact format:

{
  "verdict": "TRUE" | "FALSE" | "MISLEADING" | "UNVERIFIED",
  "confidence": <number 0-100>,
  "summary": "<2-3 sentence summary of your finding>",
  "evidence": [
    {
      "source": "<source name or domain>",
      "url": "<source URL if available, otherwise empty string>",
      "description": "<what this source says about the claim>"
    }
  ],
  "explanation": "<detailed explanation of why you reached this verdict, including key facts and context>"
}

Rules:
- "TRUE" = the claim is verified by credible sources
- "FALSE" = the claim is contradicted by credible evidence
- "MISLEADING" = the claim contains some truth but is distorted, out of context, or exaggerated
- "UNVERIFIED" = insufficient evidence to confirm or deny
- Include at least 2-3 evidence items when possible
- Respond in the SAME LANGUAGE as the user's claim (if Chinese, respond in Chinese; if English, respond in English)
- Output ONLY the JSON object, nothing else`;

    const response = await fetch("https://api.x.ai/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4-1-fast-reasoning",
        input: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Please fact-check this claim:\n\n"${claim.trim()}"` },
        ],
        tools: [
          { type: "web_search" },
          { type: "x_search" },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Grok API error:", response.status, errorText);
      return NextResponse.json(
        { error: `Grok API returned an error (${response.status}).` },
        { status: 502 }
      );
    }

    const data: GrokResponse = await response.json();

    // Extract text from the Responses API format
    let resultText = "";
    for (const item of data.output) {
      if (item.type === "message" && item.content) {
        for (const block of item.content) {
          if (block.type === "output_text" && block.text) {
            resultText += block.text;
          }
        }
      }
    }

    if (!resultText) {
      return NextResponse.json(
        { error: "No response received from Grok." },
        { status: 502 }
      );
    }

    // Try to parse as JSON, strip potential markdown fences
    let cleaned = resultText.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
    }

    try {
      const result = JSON.parse(cleaned);
      return NextResponse.json({ result });
    } catch {
      // If JSON parsing fails, return raw text as explanation
      return NextResponse.json({
        result: {
          verdict: "UNVERIFIED",
          confidence: 0,
          summary: "The AI returned a non-structured response.",
          evidence: [],
          explanation: resultText,
        },
      });
    }
  } catch (error) {
    console.error("Server error:", error);
    return NextResponse.json(
      { error: "An internal server error occurred." },
      { status: 500 }
    );
  }
}

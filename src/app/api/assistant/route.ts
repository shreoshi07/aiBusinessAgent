import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();
    const apiKey = process.env.GROQ_API_KEY;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ success: false, error: "Prompt is required." }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: "Groq API key is not configured. Set GROQ_API_KEY in your environment.",
      }, { status: 500 });
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a concise executive assistant. Reply briefly, clearly, and professionally.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 220,
      }),
    });

    if (!response.ok) {
      const errorPayload = await response.text();
      return NextResponse.json(
        { success: false, error: `Groq request failed: ${errorPayload}` },
        { status: response.status }
      );
    }

    const payload = await response.json();
    const message = payload?.choices?.[0]?.message?.content?.trim();

    if (!message) {
      return NextResponse.json({ success: false, error: "No response was returned by Groq." }, { status: 500 });
    }

    return NextResponse.json({ success: true, message });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected assistant error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, type Part } from "@google/genai";
import {
  applyCaptureActions,
  buildCaptureSystemInstruction,
  GEMINI_CAPTURE_SCHEMA,
  GeminiCaptureResponseSchema,
} from "@/lib/quick-capture";

export const runtime = "nodejs";

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

interface ParsedRequestPayload {
  inputType: "text" | "audio";
  rawText: string;
  audioBuffer?: Buffer;
  audioMimeType?: string;
}

async function parseIncomingRequest(
  request: NextRequest
): Promise<ParsedRequestPayload> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const textField = formData.get("text");
    const rawText = typeof textField === "string" ? textField.trim() : "";
    const audioField = formData.get("audio");

    if (audioField instanceof Blob && audioField.size > 0) {
      const arrayBuffer = await audioField.arrayBuffer();
      return {
        inputType: "audio",
        rawText,
        audioBuffer: Buffer.from(arrayBuffer),
        audioMimeType: audioField.type || "audio/webm",
      };
    }

    return {
      inputType: "text",
      rawText,
    };
  }

  const body = (await request.json().catch(() => ({}))) as {
    text?: unknown;
    audioBase64?: unknown;
    mimeType?: unknown;
  };

  if (typeof body.audioBase64 === "string" && body.audioBase64.trim()) {
    return {
      inputType: "audio",
      rawText: typeof body.text === "string" ? body.text.trim() : "",
      audioBuffer: Buffer.from(body.audioBase64, "base64"),
      audioMimeType:
        typeof body.mimeType === "string" && body.mimeType
          ? body.mimeType
          : "audio/webm",
    };
  }

  return {
    inputType: "text",
    rawText: typeof body.text === "string" ? body.text.trim() : "",
  };
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured in .env.local. Add a valid key to use Quick Capture.",
        },
        { status: 500 }
      );
    }

    const payload = await parseIncomingRequest(request);
    if (!payload.rawText && !payload.audioBuffer) {
      return NextResponse.json(
        { error: "Provide raw text or an audio recording to capture." },
        { status: 400 }
      );
    }

    const todayIsoDate = new Date().toISOString().split("T")[0];
    const systemInstruction = buildCaptureSystemInstruction(todayIsoDate);

    const parts: Part[] = [];
    if (payload.audioBuffer && payload.audioMimeType) {
      parts.push({
        inlineData: {
          data: payload.audioBuffer.toString("base64"),
          mimeType: payload.audioMimeType,
        },
      });
      parts.push({
        text: payload.rawText
          ? `Transcribe this audio and combine with this context: "${payload.rawText}". Extract all Life OS actions.`
          : "Transcribe this audio recording verbatim and extract all Life OS actions into structured JSON.",
      });
    } else {
      parts.push({ text: payload.rawText });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: GEMINI_CAPTURE_SCHEMA,
      },
    });

    const rawJsonText = response.text?.trim();
    if (!rawJsonText) {
      return NextResponse.json(
        { error: "Gemini returned an empty response." },
        { status: 502 }
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawJsonText);
    } catch {
      return NextResponse.json(
        {
          error: "Gemini returned malformed JSON.",
          raw: rawJsonText,
        },
        { status: 502 }
      );
    }

    const validated = GeminiCaptureResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      return NextResponse.json(
        {
          error: "Structured capture output failed schema validation.",
          issues: validated.error.flatten(),
        },
        { status: 422 }
      );
    }

    const transcript =
      validated.data.transcript?.trim() || payload.rawText || "";
    const modifications = applyCaptureActions(validated.data.actions, {
      todayIsoDate,
      rawText: transcript,
    });

    return NextResponse.json({
      ok: true,
      date: todayIsoDate,
      inputType: payload.inputType,
      transcript,
      actions: validated.data.actions,
      modifications,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Quick Capture request failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import Anthropic from "@anthropic-ai/sdk";
import type { VercelRequest, VercelResponse } from "@vercel/node";

type ChatMessage = { role: "user" | "assistant"; content: string };

const MAX_HISTORY = 20;
const MAX_MESSAGE_LENGTH = 2000;

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (v.role === "user" || v.role === "assistant") && typeof v.content === "string";
}

function buildSystemPrompt(dataSummary: unknown): string {
  return [
    "あなたはパチスロ実践記録アプリ「カウントアプリ」に組み込まれたアシスタントです。",
    "ユーザーの収支記録・機種別成績についての質問に、以下のJSONデータのみを根拠に日本語で簡潔に答えてください。",
    "JSONに含まれない情報については、わからない旨を答えてください。断定的な投資助言は行わないでください。",
    "",
    "```json",
    JSON.stringify(dataSummary ?? null),
    "```",
  ].join("\n");
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "サーバーにANTHROPIC_API_KEYが設定されていません" });
    return;
  }

  const body = (typeof req.body === "object" && req.body !== null ? req.body : {}) as Record<
    string,
    unknown
  >;

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    res.status(400).json({ error: "message は必須です" });
    return;
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    res.status(400).json({ error: "メッセージが長すぎます" });
    return;
  }

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history = rawHistory.filter(isChatMessage).slice(-MAX_HISTORY);

  const client = new Anthropic({ apiKey });
  const model = process.env.CLAUDE_MODEL ?? "claude-opus-5";

  try {
    const response = await client.messages.create({
      model,
      max_tokens: 4096,
      output_config: { effort: "low" },
      system: buildSystemPrompt(body.dataSummary),
      messages: [
        ...history.map((m) => ({ role: m.role, content: m.content })),
        { role: "user" as const, content: message },
      ],
    });

    const reply = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();

    res.status(200).json({ reply: reply || "(応答が空でした)" });
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      res.status(error.status ?? 500).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "サーバーエラーが発生しました" });
  }
}

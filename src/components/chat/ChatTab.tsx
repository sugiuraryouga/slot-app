import { useState } from "react";
import { uid } from "../../lib/id";
import { buildDataSummary } from "../../lib/summary";
import type { BalanceRecord, Machine } from "../../types/domain";
import { type ChatEntry, ChatMessageList } from "./ChatMessageList";

type ChatTabProps = {
  machines: Machine[];
  records: BalanceRecord[];
};

const HISTORY_LIMIT = 12;

export function ChatTab({ machines, records }: ChatTabProps) {
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const message = input.trim();
    if (!message || pending) return;

    const history = entries
      .filter((entry) => entry.role === "user" || entry.role === "assistant")
      .slice(-HISTORY_LIMIT)
      .map((entry) => ({ role: entry.role as "user" | "assistant", content: entry.content }));

    setEntries((prev) => [...prev, { id: uid(), role: "user", content: message }]);
    setInput("");
    setPending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history,
          dataSummary: buildDataSummary(machines, records),
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { reply?: string; error?: string }
        | null;

      if (!res.ok || !data?.reply) {
        const errorMessage = data?.error ?? "サーバーとの通信に失敗しました";
        setEntries((prev) => [...prev, { id: uid(), role: "error", content: errorMessage }]);
        return;
      }

      setEntries((prev) => [...prev, { id: uid(), role: "assistant", content: data.reply as string }]);
    } catch {
      setEntries((prev) => [
        ...prev,
        { id: uid(), role: "error", content: "通信エラーが発生しました。時間をおいて再度お試しください。" },
      ]);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="tab-panel active chat-tab">
      <div className="chat-messages">
        <ChatMessageList entries={entries} pending={pending} />
      </div>
      <form className="chat-input-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="chat-input"
          placeholder="収支や機種別の状況について質問する"
          aria-label="チャット入力"
          value={input}
          disabled={pending}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="chat-send-btn" disabled={pending || !input.trim()}>
          送信
        </button>
      </form>
    </section>
  );
}

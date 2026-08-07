export type ChatEntry = {
  id: string;
  role: "user" | "assistant" | "error";
  content: string;
};

type ChatMessageListProps = {
  entries: ChatEntry[];
  pending: boolean;
};

export function ChatMessageList({ entries, pending }: ChatMessageListProps) {
  if (entries.length === 0 && !pending) {
    return (
      <p className="empty-hint">
        収支や機種別の状況について質問してみましょう。(例:「今月の収支は?」「一番勝ってる機種は?」)
      </p>
    );
  }

  return (
    <ul className="chat-message-list">
      {entries.map((entry) => (
        <li key={entry.id} className={`chat-bubble chat-bubble-${entry.role}`}>
          {entry.content}
        </li>
      ))}
      {pending && <li className="chat-bubble chat-bubble-assistant chat-bubble-pending">考え中…</li>}
    </ul>
  );
}

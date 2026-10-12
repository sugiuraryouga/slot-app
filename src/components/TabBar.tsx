export type TabKey = "counter" | "balance" | "chat" | "settings";

type TabBarProps = {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
};

const TABS: { key: TabKey; label: string }[] = [
  { key: "balance", label: "収支" },
  { key: "counter", label: "カウンター" },
  { key: "chat", label: "チャット" },
];

export function TabBar({ activeTab, onChange }: TabBarProps) {
  return (
    <nav className="tabs">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`tab-btn${activeTab === tab.key ? " active" : ""}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

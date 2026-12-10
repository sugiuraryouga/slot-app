import { findSlolabEntry } from "../../lib/slolab";

type SlolabLinkProps = {
  machineName: string;
  variant: "text" | "icon";
};

// 機種名に対応するすろらぼの解析記事へのリンク。対応記事が見つからない機種では何も表示しない
export function SlolabLink({ machineName, variant }: SlolabLinkProps) {
  const entry = findSlolabEntry(machineName);
  if (!entry) return null;

  return (
    <a
      className={variant === "icon" ? "icon-btn slolab-icon-link" : "slolab-text-link"}
      href={entry.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${machineName}をすろらぼで開く`}
    >
      {variant === "icon" ? "↗" : "すろらぼで見る ↗"}
    </a>
  );
}

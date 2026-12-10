import { useCallback, useRef, useState } from "react";

// 絞り込み検索用の入力状態。日本語変換中(確定前)は絞り込み用のqueryを更新しない。
// 変換中に一覧を描き直すと、iOSで2回目以降の変換候補が出なくなることがあるため
export function useImeSafeQuery() {
  const [value, setValue] = useState("");
  const [query, setQuery] = useState("");
  const composing = useRef(false);

  const inputProps = {
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setValue(e.target.value);
      if (!composing.current) setQuery(e.target.value);
    },
    onCompositionStart: () => {
      composing.current = true;
    },
    onCompositionEnd: (e: React.CompositionEvent<HTMLInputElement>) => {
      composing.current = false;
      setQuery(e.currentTarget.value);
    },
  };

  // 入力欄と絞り込み用queryを同じ値に揃える(既定は空文字)。候補選択で値を差し替える場合にも使う
  const reset = useCallback((initial = "") => {
    composing.current = false;
    setValue(initial);
    setQuery(initial);
  }, []);

  return { query, inputProps, reset };
}

import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import machineList from "./data/machineList.json";
import { localDateString } from "./lib/date";

function pointerEventInit(): PointerEventInit {
  return { pointerId: 1, isPrimary: true };
}

async function addEventButton(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(screen.getByRole("button", { name: "＋ カウントボタンを追加" }));
  const dialog = screen.getByRole("dialog");
  await user.type(within(dialog).getByRole("textbox"), name);
  await user.click(within(dialog).getByRole("button", { name: "OK" }));
}

async function addMachine(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(screen.getByRole("button", { name: "機種を追加" }));
  const dialog = screen.getByRole("dialog");
  await user.type(within(dialog).getByRole("textbox"), name);
  await user.click(within(dialog).getByRole("button", { name: "OK" }));
}

function tapCard(name: string) {
  const card = screen.getByText(name).closest(".event-btn") as HTMLElement;
  fireEvent.pointerDown(card, pointerEventInit());
  fireEvent.pointerUp(card, pointerEventInit());
}

beforeEach(() => {
  localStorage.clear();
});

describe("App", () => {
  it("opens the balance tab on today's entry screen and can go back to the calendar", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: localDateString() })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "記録を追加" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "カレンダーに戻る" }));
    expect(screen.getByRole("button", { name: "稼働を増やす" })).toBeInTheDocument();
  });

  it("links to slolaboratory.com/top/ next to the title, opening in a new tab", () => {
    render(<App />);

    const link = screen.getByRole("link", { name: "すろらぼ ↗" });
    expect(link).toHaveAttribute("href", "https://slolaboratory.com/top/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("keeps session counts independent per machine when switching", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "カウンター" }));
    await addEventButton(user, "強チェリー");
    tapCard("強チェリー");
    tapCard("強チェリー");
    expect(screen.getByText("2")).toBeInTheDocument();

    await addMachine(user, "2台目");
    // The newly added machine has no buttons yet.
    expect(
      screen.getByText("「＋ カウントボタンを追加」から強チェリーなどのボタンを作成できます"),
    ).toBeInTheDocument();

    await user.click(screen.getByLabelText("機種"));
    await user.click(screen.getByRole("button", { name: machineList[0] }));
    expect(screen.getByText("強チェリー")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("undoes only the last +1 once, per machine", async () => {
    const user = userEvent.setup();
    render(<App />);
    const countOf = (name: string) =>
      (screen.getByText(name).closest(".event-btn") as HTMLElement).querySelector(".ev-count")
        ?.textContent;
    const undo = () => screen.getByRole("button", { name: "直前の1回を戻す" });

    await user.click(screen.getByRole("button", { name: "カウンター" }));
    await addEventButton(user, "ベル");
    await addEventButton(user, "チェリー");
    expect(undo()).toBeDisabled();

    tapCard("ベル");
    tapCard("チェリー");
    expect(document.querySelector(".undo-bar-name")).toHaveTextContent("チェリー 1回");

    await user.click(undo());
    expect(countOf("ベル")).toBe("1");
    expect(countOf("チェリー")).toBe("0");
    expect(undo()).toBeDisabled();
    expect(screen.getByText("戻せる操作はありません")).toBeInTheDocument();
  });

  it("forgets the undo target after a long-press decrement", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<App />);
      await user.click(screen.getByRole("button", { name: "カウンター" }));
      await addEventButton(user, "ベル");
      tapCard("ベル");
      tapCard("ベル");

      const card = screen.getByText("ベル").closest(".event-btn") as HTMLElement;
      fireEvent.pointerDown(card, pointerEventInit());
      act(() => {
        vi.advanceTimersByTime(600);
      });
      fireEvent.pointerUp(card, pointerEventInit());

      expect(card.querySelector(".ev-count")?.textContent).toBe("1");
      expect(screen.getByRole("button", { name: "直前の1回を戻す" })).toBeDisabled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("resets session state but keeps persisted machines across a simulated reload", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole("button", { name: "カウンター" }));
    await addEventButton(user, "強チェリー");
    tapCard("強チェリー");
    tapCard("強チェリー");
    tapCard("強チェリー");
    expect(screen.getByText("3")).toBeInTheDocument();

    unmount();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "カウンター" }));

    // The button itself (persisted in machines) survives the reload...
    expect(screen.getByText("強チェリー")).toBeInTheDocument();
    // ...but its in-memory count does not.
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.queryByText("3")).not.toBeInTheDocument();
  });

  it("navigates to settings via the gear icon and reflects a machine added there in other tabs", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "設定" }));
    expect(screen.getByText("機種の管理")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "＋ 機種を追加" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByRole("textbox"), "新機種A");
    await user.click(within(dialog).getByRole("button", { name: "OK" }));

    expect(screen.getByText("新機種A")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "カウンター" }));
    expect(screen.getByLabelText("機種")).toHaveTextContent("新機種A");
  });
});

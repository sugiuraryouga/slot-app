(() => {
  "use strict";

  const MACHINES_KEY = "slotcount.machines.v1";
  const RECORDS_KEY = "slotcount.records.v1";
  const LAST_MACHINE_KEY = "slotcount.lastMachineId.v1";

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));

  function localDateString(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatDiff(n) {
    if (n > 0) return `+${n.toLocaleString("ja-JP")}`;
    if (n < 0) return `${n.toLocaleString("ja-JP")}`;
    return "±0";
  }

  // ---------- storage ----------

  function loadMachines() {
    try {
      const raw = localStorage.getItem(MACHINES_KEY);
      if (!raw) throw new Error("empty");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      throw new Error("invalid");
    } catch {
      return [{ id: uid(), name: "機種1", buttons: [] }];
    }
  }

  function saveMachines() {
    localStorage.setItem(MACHINES_KEY, JSON.stringify(machines));
  }

  function loadRecords() {
    try {
      const raw = localStorage.getItem(RECORDS_KEY);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveRecords() {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  }

  // ---------- state ----------

  let machines = loadMachines();
  let records = loadRecords();

  const lastMachineId = localStorage.getItem(LAST_MACHINE_KEY);
  let currentMachineId = machines.some((m) => m.id === lastMachineId)
    ? lastMachineId
    : machines[0].id;

  // per-machine, in-memory only (intentionally not persisted)
  const sessionState = {};
  function getSession(machineId) {
    if (!sessionState[machineId]) {
      sessionState[machineId] = { rotation: "", events: {} };
    }
    return sessionState[machineId];
  }

  function currentMachine() {
    return machines.find((m) => m.id === currentMachineId);
  }

  // ---------- elements ----------

  const machineSelect = document.getElementById("machineSelect");
  const machineAddBtn = document.getElementById("machineAddBtn");
  const machineRenameBtn = document.getElementById("machineRenameBtn");
  const machineDeleteBtn = document.getElementById("machineDeleteBtn");
  const rotationInput = document.getElementById("rotationInput");
  const eventGrid = document.getElementById("eventGrid");
  const eventAddBtn = document.getElementById("eventAddBtn");
  const resetAllBtn = document.getElementById("resetAllBtn");

  const balanceForm = document.getElementById("balanceForm");
  const recordDate = document.getElementById("recordDate");
  const recordInvestment = document.getElementById("recordInvestment");
  const recordPayout = document.getElementById("recordPayout");
  const recordDiffPreview = document.getElementById("recordDiffPreview");
  const totalDiffEl = document.getElementById("totalDiff");
  const recordList = document.getElementById("recordList");

  // ---------- tabs ----------

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });

  // ---------- counter tab rendering ----------

  function renderMachineSelect() {
    machineSelect.innerHTML = machines
      .map((m) => `<option value="${m.id}"${m.id === currentMachineId ? " selected" : ""}>${escapeHtml(m.name)}</option>`)
      .join("");
  }

  function renderEventGrid() {
    const machine = currentMachine();
    const sess = getSession(machine.id);
    if (machine.buttons.length === 0) {
      eventGrid.innerHTML = `<p class="empty-hint">「＋ カウントボタンを追加」から強チェリーなどのボタンを作成できます</p>`;
      return;
    }
    eventGrid.innerHTML = machine.buttons
      .map((btn) => {
        const count = sess.events[btn.id] || 0;
        return `
        <div class="event-btn" data-id="${btn.id}">
          <div class="ev-actions">
            <button type="button" class="ev-edit" data-action="rename" data-id="${btn.id}">✎</button>
            <button type="button" class="ev-edit" data-action="delete" data-id="${btn.id}">×</button>
          </div>
          <div class="ev-name">${escapeHtml(btn.name)}</div>
          <div class="ev-count" data-count-for="${btn.id}">${count}</div>
        </div>`;
      })
      .join("");
  }

  function renderCounterTab() {
    renderMachineSelect();
    const sess = getSession(currentMachineId);
    rotationInput.value = sess.rotation;
    renderEventGrid();
  }

  // ---------- counter tab events ----------

  machineSelect.addEventListener("change", () => {
    currentMachineId = machineSelect.value;
    localStorage.setItem(LAST_MACHINE_KEY, currentMachineId);
    renderCounterTab();
  });

  machineAddBtn.addEventListener("click", () => {
    const name = prompt("機種名を入力してください");
    if (name === null) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    const m = { id: uid(), name: trimmed, buttons: [] };
    machines.push(m);
    saveMachines();
    currentMachineId = m.id;
    localStorage.setItem(LAST_MACHINE_KEY, currentMachineId);
    renderCounterTab();
  });

  machineRenameBtn.addEventListener("click", () => {
    const machine = currentMachine();
    const name = prompt("機種名を変更", machine.name);
    if (name === null) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    machine.name = trimmed;
    saveMachines();
    renderCounterTab();
  });

  machineDeleteBtn.addEventListener("click", () => {
    if (machines.length <= 1) {
      alert("最後の機種は削除できません");
      return;
    }
    const machine = currentMachine();
    if (!confirm(`「${machine.name}」を削除しますか？(ボタン構成も削除されます)`)) return;
    machines = machines.filter((m) => m.id !== machine.id);
    delete sessionState[machine.id];
    saveMachines();
    currentMachineId = machines[0].id;
    localStorage.setItem(LAST_MACHINE_KEY, currentMachineId);
    renderCounterTab();
  });

  rotationInput.addEventListener("input", () => {
    getSession(currentMachineId).rotation = rotationInput.value;
  });

  eventAddBtn.addEventListener("click", () => {
    const name = prompt("カウントボタンの名称(例: 強チェリー)");
    if (name === null) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    const machine = currentMachine();
    const btn = { id: uid(), name: trimmed };
    machine.buttons.push(btn);
    saveMachines();
    getSession(machine.id).events[btn.id] = 0;
    renderEventGrid();
  });

  resetAllBtn.addEventListener("click", () => {
    if (!confirm("現在の機種の回転数・カウントを全てリセットしますか？")) return;
    const sess = getSession(currentMachineId);
    sess.rotation = "";
    Object.keys(sess.events).forEach((k) => (sess.events[k] = 0));
    renderCounterTab();
  });

  function changeCount(machineId, buttonId, delta) {
    const sess = getSession(machineId);
    const next = Math.max(0, (sess.events[buttonId] || 0) + delta);
    sess.events[buttonId] = next;
    const el = eventGrid.querySelector(`[data-count-for="${buttonId}"]`);
    if (el) el.textContent = String(next);
  }

  function renameEventButton(buttonId) {
    const machine = currentMachine();
    const btn = machine.buttons.find((b) => b.id === buttonId);
    if (!btn) return;
    const name = prompt("新しい名称", btn.name);
    if (name === null) return;
    const trimmed = name.trim();
    if (!trimmed) {
      alert("名称を空にはできません");
      return;
    }
    btn.name = trimmed;
    saveMachines();
    renderEventGrid();
  }

  function deleteEventButton(buttonId) {
    const machine = currentMachine();
    const btn = machine.buttons.find((b) => b.id === buttonId);
    if (!btn) return;
    if (!confirm(`「${btn.name}」を削除しますか？`)) return;
    machine.buttons = machine.buttons.filter((b) => b.id !== buttonId);
    saveMachines();
    delete getSession(machine.id).events[buttonId];
    renderEventGrid();
  }

  const LONG_PRESS_MS = 500;
  let pressTimer = null;
  let pressButtonId = null;
  let longPressFired = false;

  function clearPress() {
    clearTimeout(pressTimer);
    pressTimer = null;
    pressButtonId = null;
  }

  eventGrid.addEventListener("contextmenu", (e) => e.preventDefault());

  eventGrid.addEventListener("pointerdown", (e) => {
    if (e.target.closest("[data-action]")) return;
    const card = e.target.closest(".event-btn");
    if (!card) return;
    pressButtonId = card.dataset.id;
    longPressFired = false;
    pressTimer = setTimeout(() => {
      longPressFired = true;
      changeCount(currentMachineId, pressButtonId, -1);
      if (navigator.vibrate) navigator.vibrate(15);
    }, LONG_PRESS_MS);
  });

  eventGrid.addEventListener("pointerup", (e) => {
    if (e.target.closest("[data-action]")) return;
    const card = e.target.closest(".event-btn");
    clearTimeout(pressTimer);
    if (card && !longPressFired && card.dataset.id === pressButtonId) {
      changeCount(currentMachineId, pressButtonId, 1);
    }
    clearPress();
  });

  eventGrid.addEventListener("pointercancel", clearPress);
  eventGrid.addEventListener("pointerleave", (e) => {
    if (e.target.closest(".event-btn")) clearPress();
  });

  eventGrid.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    e.stopPropagation();
    const id = actionBtn.dataset.id;
    if (actionBtn.dataset.action === "rename") renameEventButton(id);
    else if (actionBtn.dataset.action === "delete") deleteEventButton(id);
  });

  // ---------- balance tab ----------

  function computeDiff(investment, payout) {
    return (Number(payout) || 0) - (Number(investment) || 0);
  }

  function updateDiffPreview() {
    const diff = computeDiff(recordInvestment.value, recordPayout.value);
    recordDiffPreview.textContent = formatDiff(diff);
  }

  recordInvestment.addEventListener("input", updateDiffPreview);
  recordPayout.addEventListener("input", updateDiffPreview);

  function renderRecordList() {
    if (records.length === 0) {
      recordList.innerHTML = `<p class="empty-hint">まだ記録がありません</p>`;
      totalDiffEl.textContent = "±0";
      return;
    }
    const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
    recordList.innerHTML = sorted
      .map((r) => {
        const cls = r.diff > 0 ? "positive" : r.diff < 0 ? "negative" : "";
        return `
        <li class="record-item" data-id="${r.id}">
          <span class="rec-date">${escapeHtml(r.date)}</span>
          <span class="rec-nums">投資 ${Number(r.investment).toLocaleString("ja-JP")} / 回収 ${Number(r.payout).toLocaleString("ja-JP")}</span>
          <span class="rec-diff ${cls}">${formatDiff(r.diff)}</span>
          <button type="button" class="rec-delete" data-id="${r.id}">×</button>
        </li>`;
      })
      .join("");
    const total = records.reduce((sum, r) => sum + r.diff, 0);
    totalDiffEl.textContent = formatDiff(total);
  }

  recordList.addEventListener("click", (e) => {
    const delBtn = e.target.closest(".rec-delete");
    if (!delBtn) return;
    const id = delBtn.dataset.id;
    const rec = records.find((r) => r.id === id);
    if (!rec) return;
    if (!confirm(`${rec.date} の記録を削除しますか？`)) return;
    records = records.filter((r) => r.id !== id);
    saveRecords();
    renderRecordList();
  });

  balanceForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const date = recordDate.value || localDateString();
    const investment = Number(recordInvestment.value);
    const payout = Number(recordPayout.value);
    if (Number.isNaN(investment) || Number.isNaN(payout)) return;
    records.push({ id: uid(), date, investment, payout, diff: computeDiff(investment, payout) });
    saveRecords();
    recordInvestment.value = "";
    recordPayout.value = "";
    updateDiffPreview();
    renderRecordList();
  });

  // ---------- init ----------

  recordDate.value = localDateString();
  renderCounterTab();
  renderRecordList();
  updateDiffPreview();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("service-worker.js").catch(() => {});
    });
  }
})();

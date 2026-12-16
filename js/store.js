// Fortschritt, nur auf diesem Gerät gespeichert.

const KEY = "japantrainer.v1";

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

let state = { done: {}, ...read() };

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Privater Modus oder voller Speicher: Die App läuft weiter, merkt sich nur nichts.
  }
}

export const isDone = (day, step) => Boolean(state.done[day]?.[step]);

export function markDone(day, step) {
  state.done[day] = { ...state.done[day], [step]: new Date().toISOString() };
  write();
  navigator.storage?.persist?.().catch(() => {});
}

/* ---------- Karten zum Wiederholen ---------- */

// Nach so vielen Tagen kommt eine Karte wieder, je nachdem, wie oft sie schon saß.
const PAUSE = [1, 3, 7, 14, 30, 60];

/** Datum nach der Uhr des Geräts, nicht nach Weltzeit. */
function dayString(date, plus = 0) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + plus);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Wann ist die Karte dran? null, solange der Lernschritt dazu noch offen ist. */
function dueDate(card) {
  const saved = state.cards?.[card.id];
  if (saved) return saved.due;
  const learned = state.done[card.day]?.[card.step];
  return learned ? dayString(new Date(learned), PAUSE[0]) : null;
}

export function isDue(card) {
  const due = dueDate(card);
  return due !== null && due <= dayString(new Date());
}

export function grade(card, knew) {
  const box = state.cards?.[card.id]?.box ?? 0;
  // Zu früh geübt zählt nicht als Fortschritt, vergessen zählt immer.
  if (knew && !isDue(card)) return;
  const next = knew ? Math.min(box + 1, PAUSE.length - 1) : 0;
  state.cards = { ...state.cards, [card.id]: { box: next, due: dayString(new Date(), PAUSE[next]) } };
  write();
}

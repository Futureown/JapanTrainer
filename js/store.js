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

export const bestScore = (station) => state.best?.[station] ?? null;

/** Merkt sich das beste Quiz-Ergebnis: { right, total }. */
export function saveScore(station, score) {
  const old = bestScore(station);
  if (old && old.right >= score.right) return;
  state.best = { ...state.best, [station]: score };
  write();
}

/** Stationen, die jemand vor der Zeit geöffnet hat. */
export const isForced = (station) => Boolean(state.open?.[station]);

export function forceOpen(station) {
  state.open = { ...state.open, [station]: true };
  write();
}

/* ---------- Stärke der Karten ---------- */

export const STRONGEST = 5;

/** 0 = noch nicht gelernt, 1 = frisch, 5 = sitzt. Kein Verfallsdatum, nichts wird fällig. */
export function strength(card) {
  const saved = state.cards?.[card.id];
  if (saved) return saved.s ?? Math.min(STRONGEST, (saved.box ?? 0) + 1); // ältere Stände hatten „box“
  return state.done[card.day]?.[card.step] ? 1 : 0;
}

export function train(card, knew) {
  const now = Math.max(1, strength(card));
  const s = knew ? Math.min(STRONGEST, now + 1) : Math.max(1, now - 1);
  state.cards = { ...state.cards, [card.id]: { s } };
  write();
}

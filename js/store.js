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

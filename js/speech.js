// Spielt die fertigen Aufnahmen ab (siehe tools/stimmen.mjs), dazu Klopfgeräusche für die Szene.
//
// Bewusst über Web Audio statt <audio>: Safari spielt <audio> aus dem Offline-Speicher nicht zuverlässig ab.

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let audio;
let playing = null;
let turn = 0;
let index = null; // Verzeichnis aller Aufnahmen
const buffers = new Map();

/** Muss einmal direkt aus einem Klick heraus laufen, sonst bleibt der Ton auf dem iPhone stumm. */
export function unlockAudio() {
  context();
  if (audio.state !== "running") audio.resume();
}

function context() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    mediaMode("playback");
  }
  return audio;
}

/** "playback" spielt auf dem iPhone auch bei stumm geschaltetem Klingelton. Zum Aufnehmen muss es "auto" sein. */
export function mediaMode(type) {
  if (navigator.audioSession) navigator.audioSession.type = type;
}

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res;
}

export const clipKey = (say, who) => `${who || "wort"}|${say}`;

async function load(say, { who, slow } = {}) {
  index ??= get("audio/liste.json").then((r) => r.json());
  let name;
  try {
    name = (await index)[clipKey(say, who)];
  } catch (err) {
    index = null; // beim nächsten Antippen neu versuchen
    throw err;
  }
  if (!name) throw new Error(`Keine Aufnahme für ${clipKey(say, who)}`);
  const url = `audio/${name}${slow ? "-langsam" : ""}.mp3`;
  if (!buffers.has(url)) {
    const data = await (await get(url)).arrayBuffer();
    buffers.set(url, await new Promise((ok, fail) => context().decodeAudioData(data, ok, fail)));
  }
  return buffers.get(url);
}

export function stop() {
  turn++;
  playing?.stop();
  playing = null;
}

/** Spielt eine Aufnahme ganz ab. Ergibt false, wenn sie abgebrochen wurde oder fehlt. */
async function play(say, opts, mine) {
  let buffer;
  try {
    buffer = await load(say, opts);
  } catch (err) {
    console.error(err);
    if (mine === turn) document.dispatchEvent(new CustomEvent("tonfehler"));
    return false;
  }
  if (mine !== turn) return false;
  const node = audio.createBufferSource();
  node.buffer = buffer;
  node.connect(audio.destination);
  playing = node;
  await new Promise((resolve) => {
    node.onended = resolve;
    setTimeout(resolve, buffer.duration * 1000 + 1500); // falls der Ton vom System angehalten wird
    node.start();
  });
  return mine === turn;
}

/** Spielt einen Satz. Ein neuer Aufruf bricht den alten ab. */
export function speak(say, opts) {
  stop();
  return play(say, opts, turn);
}

/** Spielt mehrere Einträge nacheinander: { say, who } oder { knock: "soft" | "hard" }. */
export async function playAll(items, onItem = () => {}) {
  stop();
  const mine = turn;
  for (let i = 0; i < items.length; i++) {
    onItem(i);
    if (items[i].knock) await knock(items[i].knock);
    else if (!(await play(items[i].say, items[i], mine))) return false;
    if (mine !== turn) return false;
    await wait(items[i].knock ? 250 : 380);
    if (mine !== turn) return false;
  }
  return true;
}

async function knock(kind) {
  context();
  const hard = kind === "hard";
  const gap = hard ? 0.24 : 0.19;
  for (let i = 0; i < 2; i++) {
    const t = audio.currentTime + 0.03 + i * gap;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(hard ? 150 : 420, t);
    osc.frequency.exponentialRampToValueAtTime(hard ? 55 : 190, t + 0.08);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(hard ? 0.9 : 0.35, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (hard ? 0.2 : 0.09));
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }
  await wait(gap * 1000 + 280);
}

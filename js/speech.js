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

/** Spielt mehrere Einträge nacheinander: { say, who } oder { sound: Name aus SOUNDS }. */
export async function playAll(items, onItem = () => {}) {
  stop();
  const mine = turn;
  for (let i = 0; i < items.length; i++) {
    onItem(i);
    if (items[i].sound) await effect(items[i].sound);
    else if (!(await play(items[i].say, items[i], mine))) return false;
    if (mine !== turn) return false;
    await wait(items[i].sound ? 250 : 380);
    if (mine !== turn) return false;
  }
  return true;
}

// Geräusche der Szenen: Zeitpunkte der Schläge in Sekunden, Tonhöhe von/bis (oder feste Töne), Lautstärke, Nachklang.
const SOUNDS = {
  soft: { hits: [0, 0.19], from: 420, to: 190, loud: 0.35, ring: 0.09 },
  hard: { hits: [0, 0.24], from: 150, to: 55, loud: 0.9, ring: 0.2 },
  clack: { hits: [0, 0.07], from: 680, to: 240, loud: 0.4, ring: 0.07 },
  rattle: { hits: [0, 0.09, 0.17, 0.27, 0.35, 0.45, 0.53, 0.63], from: 520, to: 160, loud: 0.5, ring: 0.08 },
  silence: { hits: [0.7] },
  train: { hits: [0, 0.14, 0.62, 0.76, 1.24, 1.38], from: 190, to: 60, loud: 0.55, ring: 0.16 },
  tadaa: { hits: [0, 0.13, 0.26], tones: [523, 659, 1047], loud: 0.28, ring: 0.5 },
};

async function effect(name) {
  const { hits, tones, from, to, loud, ring } = SOUNDS[name];
  context();
  if (loud) {
    for (const [i, at] of hits.entries()) {
      const t = audio.currentTime + 0.03 + at;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(tones?.[i] ?? from, t);
      if (!tones) osc.frequency.exponentialRampToValueAtTime(to, t + 0.08);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(loud, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + ring);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + Math.max(0.25, ring + 0.05));
    }
  }
  await wait(hits.at(-1) * 1000 + 280);
}

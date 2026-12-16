// Vorlesen mit den japanischen Stimmen des Geräts, dazu Klopfgeräusche für die Szene.

const synth = window.speechSynthesis;

// Bevorzugte Stimmen zuerst. Die "Eloquence"-Stimmen (Eddy, Flo ...) klingen blechern und kommen zuletzt.
const FEMALE = ["kyoko", "o-ren", "nanami", "google", "ayumi", "haruka"];
const MALE = ["otoya", "hattori", "keita", "ichiro"];
const ROBOTIC_FEMALE = ["flo", "shelley", "sandy"];
const ROBOTIC_MALE = ["reed", "eddy", "rocko"];

// Tonlage je Figur. Eine echte Männerstimme braucht weniger Verschiebung als eine tiefer gestellte Frauenstimme.
const CAST = {
  yuki: { male: false, pitch: 1.2, rate: 1 },
  haru: { male: true, pitch: 1.1, pitchIfFemale: 0.85, rate: 0.95 },
  ren: { male: true, pitch: 0.85, pitchIfFemale: 0.55, rate: 1.05 },
  sensei: { male: false, pitch: 0.9, rate: 0.88 },
};

let voices = [];
const broken = new Set(); // Stimmen, die in diesem Browser sofort abbrechen
let current = null; // hält die Äußerung fest, sonst verliert Chrome das onend-Ereignis
let turn = 0;

function load() {
  voices = (synth?.getVoices() || []).filter((v) => /^ja([-_]|$)/i.test(v.lang));
}
load();
synth?.addEventListener?.("voiceschanged", load);

export async function voicesReady() {
  for (let i = 0; i < 15 && !voices.length; i++) {
    await wait(100);
    load();
  }
  return voices.length > 0;
}

function pick(male) {
  const usable = voices.filter((v) => !broken.has(v.voiceURI));
  const find = (names) => {
    for (const n of names) {
      const hits = usable.filter((v) => v.name.toLowerCase().startsWith(n) || v.name.toLowerCase().includes(` ${n}`));
      if (hits.length) {
        return (
          hits.find((v) => /premium|enhanced|erweitert/i.test(v.name + v.voiceURI)) ||
          hits.find((v) => !v.voiceURI.includes("super-compact")) ||
          hits[0]
        );
      }
    }
  };
  const natural = male && find(MALE);
  if (natural) return { voice: natural, isMale: true };
  const female = find(FEMALE);
  if (female) return { voice: female, isMale: false };
  const robot = male && find(ROBOTIC_MALE);
  if (robot) return { voice: robot, isMale: true };
  return { voice: find(ROBOTIC_FEMALE) || usable[0] || voices[0], isMale: false };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function stop() {
  turn++;
  synth?.cancel();
}

/** So lange dauert ein Text mindestens. Endet er früher, hat die Stimme nichts gesagt. */
const shortest = (text) => Math.max(230, text.replace(/[^\p{L}ー]/gu, "").length * 80);

async function utter(text, opts = {}) {
  const mine = turn;
  for (let attempt = 0; attempt < 4; attempt++) {
    const role = CAST[opts.who] || { male: false, pitch: 1, rate: 0.92 };
    const { voice, isMale } = pick(role.male);
    const started = performance.now();
    const ok = await utterWith(text, {
      voice,
      pitch: role.male && !isMale ? role.pitchIfFemale : role.pitch,
      rate: opts.slow ? 0.5 : role.rate,
    });
    if (mine !== turn) return false;
    const tooShort = performance.now() - started < shortest(text);
    if (!voice || !tooShort || broken.size >= voices.length - 1) return ok;
    broken.add(voice.voiceURI);
  }
  return false;
}

function utterWith(text, { voice, pitch, rate }) {
  return new Promise((resolve) => {
    if (!synth) return resolve(false);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    if (voice) u.voice = voice;
    u.pitch = pitch;
    u.rate = rate;
    let finished = false;
    const end = (ok) => {
      if (finished) return;
      finished = true;
      clearTimeout(guard);
      resolve(ok);
    };
    // Manche Browser melden das Ende nie. Dann geht es trotzdem weiter.
    const guard = setTimeout(() => end(false), 4000 + text.length * 700);
    u.onend = () => end(true);
    u.onerror = () => end(false);
    current = u;
    synth.speak(u);
  });
}

/** Liest einen Text vor. Ein neuer Aufruf bricht den alten ab. */
export async function speak(text, opts) {
  stop();
  const mine = turn;
  await wait(30); // Safari verschluckt sonst Text direkt nach cancel()
  if (mine !== turn) return false;
  return utter(text, opts);
}

/** Spielt mehrere Einträge nacheinander: { say, who } oder { knock: "soft" | "hard" }. */
export async function playAll(items, onItem = () => {}) {
  stop();
  const mine = turn;
  await wait(30);
  for (let i = 0; i < items.length; i++) {
    if (mine !== turn) return false;
    onItem(i);
    if (items[i].knock) await knock(items[i].knock);
    else await utter(items[i].say, items[i]);
    if (mine !== turn) return false;
    await wait(items[i].knock ? 250 : 420);
  }
  return mine === turn;
}

let audio;

/** Muss einmal direkt aus einem Klick heraus laufen, sonst bleibt der Ton auf dem iPhone stumm. */
export function unlockAudio() {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state !== "running") audio.resume();
}

async function knock(kind) {
  if (!audio) return;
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

// Erzeugt alle Aufnahmen mit VOICEVOX. Nur nötig, wenn sich Texte ändern oder ein Tag dazukommt.
//
//   1. VOICEVOX Engine starten (Anschluss 50021)
//   2. node tools/stimmen.mjs            erzeugt audio/*.mp3 und audio/liste.json
//      node tools/stimmen.mjs --pruefen  zeigt nur die Betonung jedes Satzes
//
// Braucht ffmpeg.

import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { accents, voices } from "./besetzung.mjs";
import { glide, longVowels, seam, stretch } from "./klang.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "audio");
const ENGINE = process.env.VOICEVOX || "http://127.0.0.1:50021";
const checkOnly = process.argv.includes("--pruefen");

async function api(pathname, params = {}, body) {
  const res = await fetch(`${ENGINE}${pathname}?${new URLSearchParams(params)}`, {
    method: body === undefined && pathname !== "/audio_query" ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${pathname}: ${res.status} ${await res.text()}`);
  return res;
}

/** Sammelt jeden gesprochenen Text eines Tages, je Figur einmal. */
function collect(day) {
  const found = new Map();
  const add = (say, who = "wort") => found.set(`${who}|${say}`, { say, who });
  day.kana.forEach((k) => add(k.char));
  day.words.forEach((w) => add(w.say));
  [day.minimalPair.a, day.minimalPair.b].forEach((x) => add(x.say));
  day.scene.panels.flatMap((p) => p.lines).forEach((l) => add(l.say, l.who));
  day.scene.insight.rows.forEach((r) => add(r.say, r.who));
  day.shadow.forEach((x) => add(x.say, x.who));
  day.quiz.filter((q) => q.say).forEach((q) => add(q.say, q.who));
  return found;
}

/** Zeigt die Tonhöhe: ↗ steigt nach der ersten Silbe, ↘ fällt hinter der betonten Silbe. */
const contour = (query) =>
  query.accent_phrases
    .map((p) => p.moras.map((m, i) => m.text + (i + 1 === p.accent && p.accent < p.moras.length ? "↘" : i === 0 && p.accent !== 1 ? "↗" : "")).join(""))
    .join(" / ");

const speakers = await (await api("/speakers")).json();
function styleId({ name, style }) {
  const id = speakers.find((s) => s.name === name)?.styles.find((s) => s.name === style)?.id;
  if (id === undefined) throw new Error(`Stimme ${name} (${style}) gibt es nicht`);
  return id;
}

async function makeQuery(say, voice) {
  const speaker = styleId(voice);
  // Ein einzelner kurzer Vokal klingt rau und bricht ab. Über zwei Silben gesprochen wird er ruhig.
  const single = /^[ぁ-ん]$/.test(say); // nur Kana, nicht Kanji wie 声
  const query = await (await api("/audio_query", { text: single ? `${say}ー` : say, speaker })).json();
  const want = accents[say];
  if (want) {
    if (want.length !== query.accent_phrases.length) {
      throw new Error(`${say}: ${query.accent_phrases.length} Wortgruppen, aber ${want.length} Betonungen angegeben`);
    }
    if (want.some((a, i) => a !== query.accent_phrases[i].accent)) {
      const before = contour(query);
      query.accent_phrases.forEach((p, i) => (p.accent = want[i]));
      query.accent_phrases = await (await api("/mora_data", { speaker }, query.accent_phrases)).json();
      query.changed = before;
    }
  }
  const moras = query.accent_phrases.flatMap((p) => p.moras);
  if (single) {
    const top = Math.max(...moras.map((m) => m.pitch));
    moras.forEach((m, i) => Object.assign(m, { vowel_length: i ? 0.2 : 0.17, pitch: i ? top - 0.07 : top }));
  } else if (voice.takt && moras.length <= 4 && moras.every((m) => /^[aiueo]$/.test(m.vowel))) {
    // Einzelne Wörter: jede Silbe genau ein Schlag, die letzte klingt etwas nach.
    moras.forEach((m, i) => {
      const beat = (voice.takt + (i === moras.length - 1 ? 0.04 : 0)) * voice.speed;
      m.vowel_length = Math.max(0.07, beat - (m.consonant_length ?? 0));
    });
  }
  return { query, speaker, single };
}

const RATE = 12000;

/** Holt die Töne aus der WAV-Datei (24 kHz, 16 Bit, mono) und halbiert die Rate. Genügt zum Messen. */
function samplesOf(wav) {
  const at = wav.indexOf("data") + 8;
  const out = new Float32Array((wav.length - at) >> 2);
  for (let i = 0; i < out.length; i++) out[i] = (wav.readInt16LE(at + i * 4) + wav.readInt16LE(at + i * 4 + 2)) / 65536;
  return out;
}

/** Spricht einen Satz. Enthält er lange Laute, gewinnt die Fassung mit dem glattesten Übergang. */
async function speakSmooth(query, speaker, speed, pitch) {
  const base = { ...query, speedScale: speed, pitchScale: pitch, prePhonemeLength: 0.06, postPhonemeLength: 0.12, outputStereo: false };
  const synth = async (q) => Buffer.from(await (await api("/synthesis", { speaker }, q)).arrayBuffer());
  if (!longVowels(base).length) return { wav: await synth(base) };
  let best;
  for (const longer of [1, 1.12, 1.25]) {
    for (const shift of [0, -0.04, 0.04]) {
      const q = glide(stretch(structuredClone({ ...base, pitchScale: pitch + shift }), longer));
      const wav = await synth(q);
      const samples = samplesOf(wav);
      const marks = longVowels(q).map((span) => seam(samples, RATE, span));
      const dip = Math.max(...marks.map((m) => m.dip));
      const rough = Math.max(...marks.map((m) => m.rough));
      const score = dip + rough * 8 + Math.abs(shift) * 8 + (longer - 1);
      if (!best || score < best.score) best = { wav, dip, rough, score };
    }
  }
  return best;
}

/** Bringt alle Aufnahmen auf ähnliche Lautstärke. Erwartet 16 Bit, mono. */
function level(wav) {
  const at = wav.indexOf("data") + 8;
  const pcm = new Int16Array(wav.buffer.slice(wav.byteOffset + at, wav.byteOffset + at + ((wav.length - at) & ~1)));
  let peak = 1;
  let sum = 0;
  let n = 0;
  for (const v of pcm) {
    peak = Math.max(peak, Math.abs(v));
    if (Math.abs(v) > 300) {
      sum += v * v;
      n++;
    }
  }
  return Math.min(5200 / Math.sqrt(sum / Math.max(1, n)), 30000 / peak);
}

const list = {};
const all = new Map();
for (const file of readdirSync(path.join(ROOT, "content")).filter((f) => /^day\d+\.js$/.test(f)).sort()) {
  const day = (await import(path.join(ROOT, "content", file))).default;
  for (const [key, item] of collect(day)) if (!all.has(key)) all.set(key, { ...item, day: day.id });
}

if (!checkOnly) {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT);
}

const counter = {};
for (const [key, { say, who, day }] of all) {
  const cast = voices[who];
  const voice = { ...cast, ...cast.lines?.[say] };
  const { query, speaker, single } = await makeQuery(say, voice);
  console.log(`${who.padEnd(7)} ${say.padEnd(12, "　")} ${contour(query)}${query.changed ? `   (vorher ${query.changed})` : ""}`);
  if (checkOnly) continue;
  delete query.changed;
  const prefix = `t${String(day).padStart(2, "0")}-${who}`;
  counter[prefix] = (counter[prefix] || 0) + 1;
  const name = `${prefix}-${String(counter[prefix]).padStart(2, "0")}`;
  for (const slow of [false, true]) {
    const { wav, dip, rough } = await speakSmooth(query, speaker, slow ? 0.62 : single ? 1 : voice.speed ?? 1, voice.pitch ?? 0);
    if (dip !== undefined) console.log(`        ${slow ? "langsam" : "normal "} langer Laut: sackt ${dip.toFixed(1)} dB ab, rau ${Math.round(rough * 100)} %`);
    const seconds = (wav.length - 44) / 48000;
    const filters = [`volume=${level(wav).toFixed(3)}`];
    if (single) filters.push(`afade=t=out:st=${(seconds - 0.2).toFixed(3)}:d=0.1:curve=hsin`); // weich ausklingen
    execFileSync(
      "ffmpeg",
      ["-v", "error", "-y", "-i", "pipe:0", "-af", filters.join(","), "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k",
        "-map_metadata", "-1", path.join(OUT, `${name}${slow ? "-langsam" : ""}.mp3`)],
      { input: wav },
    );
  }
  list[key] = name;
}
if (!checkOnly) {
  writeFileSync(path.join(OUT, "liste.json"), `${JSON.stringify(list, null, 1)}\n`);
  console.log(`\n${Object.keys(list).length} Sätze, je normal und langsam.`);
}

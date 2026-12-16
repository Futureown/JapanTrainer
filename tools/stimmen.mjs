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
  Object.values(day.minimalPair).forEach((x) => add(x.jp));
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
  const query = await (await api("/audio_query", { text: say, speaker })).json();
  const moras = query.accent_phrases.flatMap((p) => p.moras);
  if (voice.single && moras.length === 1) moras[0].vowel_length = voice.single; // einzelne Zeichen sonst zu kurz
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
  return { query, speaker };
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
  const { query, speaker } = await makeQuery(say, voice);
  console.log(`${who.padEnd(7)} ${say.padEnd(12, "　")} ${contour(query)}${query.changed ? `   (vorher ${query.changed})` : ""}`);
  if (checkOnly) continue;
  delete query.changed;
  const prefix = `t${String(day).padStart(2, "0")}-${who}`;
  counter[prefix] = (counter[prefix] || 0) + 1;
  const name = `${prefix}-${String(counter[prefix]).padStart(2, "0")}`;
  for (const slow of [false, true]) {
    const wav = Buffer.from(
      await (
        await api("/synthesis", { speaker }, {
          ...query,
          speedScale: slow ? 0.62 : voice.speed ?? 1,
          prePhonemeLength: 0.06,
          postPhonemeLength: 0.12,
          outputStereo: false,
        })
      ).arrayBuffer(),
    );
    execFileSync(
      "ffmpeg",
      ["-v", "error", "-y", "-i", "pipe:0", "-af", `volume=${level(wav).toFixed(3)}`, "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k",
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

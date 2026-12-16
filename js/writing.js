// Schreibfeld: Strich für Strich nachziehen, danach aus dem Kopf.

import { h, s, reducedMotion } from "./dom.js";

const STEPS = 40;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function sample(path) {
  const len = path.getTotalLength();
  return Array.from({ length: STEPS + 1 }, (_, i) => path.getPointAtLength((len * i) / STEPS));
}

function lengthOf(points) {
  let sum = 0;
  for (let i = 1; i < points.length; i++) sum += dist(points[i - 1], points[i]);
  return sum;
}

/** Glättet Zittern: behält nur Punkte mit etwas Abstand, sonst wirkt ein kurzer Strich viel zu lang. */
const steady = (points) =>
  points.reduce((kept, p) => (kept.length && dist(kept.at(-1), p) < 5 ? kept : [...kept, p]), []);

const meanNearest = (from, to) =>
  from.reduce((sum, p) => sum + Math.min(...to.map((q) => dist(p, q))), 0) / from.length;

/** Vergleicht einen gezeichneten Strich mit der Vorlage. Feldgröße: 109 Einheiten. */
export function judge(drawn, ref, loose) {
  const ends = loose ? 28 : 20;
  const shape = loose ? 12 : 8;
  if (drawn.length < 3 || lengthOf(drawn) < 8) return "short";
  const first = drawn[0];
  const last = drawn.at(-1);
  const refFirst = ref[0];
  const refLast = ref.at(-1);
  const forward = dist(first, refFirst) + dist(last, refLast);
  const backward = dist(first, refLast) + dist(last, refFirst);
  const ratio = lengthOf(steady(drawn)) / lengthOf(ref);
  const off = Math.max(meanNearest(drawn, ref), meanNearest(ref, drawn));
  if (off > shape) return dist(first, refFirst) > ends ? "start" : "shape";
  if (backward < forward * 0.6) return "reverse";
  if (dist(first, refFirst) > ends) return "start";
  if (dist(last, refLast) > ends || ratio < 0.6) return "short";
  if (ratio > 1.7) return "shape";
  return "ok";
}

const HINTS = {
  short: "Zieh den Strich bis ganz zum Ende.",
  reverse: "Richtige Form, aber andersherum. Beginne am Punkt.",
  start: "Der Strich beginnt an einer anderen Stelle.",
  shape: "Noch nicht ganz. Folge der Form langsam.",
};

/** onHide(true), solange aus dem Kopf geschrieben wird: Dann darf das Zeichen nirgends stehen. */
export function writingPad(kana, { onHide = () => {} } = {}) {
  const path = (d, cls) => s("path", { d, class: cls });
  const ghosts = kana.strokes.map((d) => path(d, "w-ghost"));
  const inks = kana.strokes.map((d) => path(d, "w-ink"));
  const live = s("polyline", { class: "w-live" });
  const dot = s("circle", { class: "w-dot", r: 4.5 });
  const svg = s(
    "svg",
    { viewBox: "0 0 109 109", class: "pad", role: "img", "aria-label": `Schreibfeld für den Laut ${kana.romaji}` },
    s("path", { d: "M54.5 4V105M4 54.5H105", class: "w-grid" }),
    ghosts, inks, live, dot,
  );
  const status = h("p", { class: "pad-status", role: "status" });

  let index = 0;
  let fromMemory = false;
  let misses = 0;
  let points = null;
  let demo = 0; // zählt hoch, damit ein laufendes Vormachen merkt, dass es abgebrochen wurde
  let playing = false;

  const total = kana.strokes.length;
  const refs = [];
  const ref = (i) => (refs[i] ??= sample(ghosts[i]));

  function paint() {
    const finished = index >= total;
    const help = !fromMemory || misses >= 2;
    onHide(fromMemory && !finished);
    ghosts.forEach((g, i) => {
      g.classList.toggle("current", i === index && help);
      g.classList.toggle("hidden", fromMemory && !(i === index && help));
    });
    inks.forEach((p, i) => p.classList.toggle("on", i < index));
    dot.classList.toggle("on", !finished && help);
    if (!finished) {
      const m = kana.strokes[index].match(/^M\s*([\d.]+)\s+([\d.]+)/);
      dot.setAttribute("cx", m[1]);
      dot.setAttribute("cy", m[2]);
    }
  }

  function say(text) {
    status.textContent = text;
  }

  function prompt() {
    if (index < total) {
      say(
        fromMemory
          ? `Aus dem Kopf: Strich ${index + 1} von ${total}.`
          : `Strich ${index + 1} von ${total}. Beginne am Punkt.`,
      );
    } else if (fromMemory) say("Sitzt. Du hast es ohne Vorlage geschrieben.");
    else say("Gut. Jetzt ohne Vorlage?");
    memoryBtn.classList.toggle("primary", index >= total && !fromMemory);
  }

  function restart(memory) {
    demo++;
    playing = false;
    index = 0;
    misses = 0;
    fromMemory = memory;
    inks.forEach((p) => p.getAnimations().forEach((a) => a.cancel()));
    paint();
    prompt();
  }

  const at = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return { x: p.x, y: p.y };
  };

  svg.addEventListener("pointerdown", (e) => {
    if (index >= total || e.button > 0) return;
    e.preventDefault();
    if (playing) restart(false);
    svg.setPointerCapture(e.pointerId);
    points = [at(e)];
    live.classList.remove("miss");
  });
  svg.addEventListener("pointermove", (e) => {
    if (!points) return;
    const p = at(e);
    if (dist(p, points.at(-1)) < 0.8) return;
    points.push(p);
    live.setAttribute("points", points.map((q) => `${q.x},${q.y}`).join(" "));
  });
  const finish = (cancelled) => {
    if (!points) return;
    const drawn = points;
    points = null;
    const verdict = cancelled ? "short" : judge(drawn, ref(index), fromMemory);
    if (verdict === "ok") {
      live.setAttribute("points", "");
      index++;
      misses = 0;
      paint();
      prompt();
      return;
    }
    misses++;
    live.classList.add("miss");
    setTimeout(() => !points && live.setAttribute("points", ""), 450);
    paint();
    say(HINTS[verdict]);
  };
  svg.addEventListener("pointerup", () => finish(false));
  svg.addEventListener("pointercancel", () => finish(true));

  async function show() {
    restart(false);
    const mine = demo;
    playing = true;
    dot.classList.remove("on");
    for (let i = 0; i < total; i++) {
      say(`Strich ${i + 1} von ${total}`);
      const len = inks[i].getTotalLength();
      inks[i].classList.add("on");
      if (reducedMotion()) await new Promise((r) => setTimeout(r, 600));
      else {
        await inks[i]
          .animate(
            [{ strokeDasharray: `${len}`, strokeDashoffset: len }, { strokeDasharray: `${len}`, strokeDashoffset: 0 }],
            { duration: 350 + len * 7, easing: "ease-in-out" },
          )
          .finished.catch(() => {});
        await new Promise((r) => setTimeout(r, 180));
      }
      if (mine !== demo) return;
    }
    await new Promise((r) => setTimeout(r, 700));
    if (mine === demo) restart(false);
  }

  const memoryBtn = h("button", { class: "btn", type: "button", onclick: () => restart(true) }, "Aus dem Kopf");
  const el = h(
    "div",
    { class: "writing" },
    svg,
    status,
    h(
      "div",
      { class: "row center" },
      h("button", { class: "btn", type: "button", onclick: show }, "Vormachen"),
      h("button", { class: "btn", type: "button", onclick: () => restart(false) }, "Neu"),
      memoryBtn,
    ),
  );
  restart(false);
  return el;
}

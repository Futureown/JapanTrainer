// Die Lektionen: Aufwärmen, Schrift, Wörter, Szene, Nachsprechen und Quiz.

import { chapterOf, dayOf, days, stationInfo } from "../content/curriculum.js";
import { icon } from "./art.js";
import { cardsOf, drill, weakestFirst } from "./cards.js";
import { btn, h, jp, rich, shuffle, title } from "./dom.js";
import { face } from "./faces.js";
import { Recorder, RecorderError } from "./recorder.js";
import { speak, playAll, stop } from "./speech.js";
import { isDone, markDone, saveScore } from "./store.js";
import { writingPad } from "./writing.js";

const hear = (say, opts = {}, label = "Anhören") => btn(label, () => speak(say, opts), "sound");

/** Alle Zeichen, die bis einschließlich dieser Station dran waren. */
const knownChars = (day) => new Set(days.filter((d) => d.id <= day.id).flatMap((d) => d.kana.map((k) => k.char)));

const STEPS = [
  { key: "wiederholen", name: "Aufwärmen", view: viewWarmup },
  { key: "schrift", name: "Schrift", view: viewKana },
  { key: "woerter", name: "Wörter", view: viewWords },
  { key: "szene", name: "Szene", view: viewScene },
  { key: "sprechen", name: "Nachsprechen", view: viewShadow },
  { key: "quiz", name: "Was ist gemeint?", view: viewQuiz },
];

/** Abschnitte einer Lektion. Beschreibung und Dauer stehen beim Inhalt, nicht genannte entfallen. */
export const stepsOf = (day) => STEPS.filter((x) => day.steps[x.key]).map((x) => ({ ...x, ...day.steps[x.key] }));
export const doneSteps = (day) => stepsOf(day).filter((x) => isDone(day.id, x.key)).length;
export const isFinished = (day) => Boolean(day) && doneSteps(day) === stepsOf(day).length;

let leave = null; // räumt auf, wenn die Ansicht wechselt

export function leaveLesson() {
  leave?.();
  leave = null;
}

/** Rahmen einer Lektion ohne Ablenkung: Kopf mit Fahrtanzeige, Inhalt, unten der Hauptknopf. */
export function lessonFrame({ color, closeTo, label, stops = 1 }) {
  const fill = h("i");
  const main = h("main", { class: "lesson" });
  const dock = h("div", { class: "dock" });
  const el = h("div", { class: "ride", style: `--line:${color}` },
    h("header", { class: "ride-head" },
      h("a", { class: "icon-btn", href: closeTo, "aria-label": "Lektion verlassen" }, icon("close")),
      h("div", { class: "track", role: "progressbar", "aria-label": "Fortschritt", "aria-valuemin": 0, "aria-valuemax": 100 },
        fill, Array.from({ length: stops + 1 }, (_, i) => h("b", { style: `left:${(i / stops) * 100}%` }))),
      h("span", { class: "ride-label" }, label)),
    main, dock);
  const track = el.querySelector(".track");
  return {
    el,
    mount: (body, controls) => {
      main.replaceChildren(body);
      dock.replaceChildren(controls);
    },
    progress: (share) => {
      fill.style.width = `${share * 100}%`;
      track.setAttribute("aria-valuenow", Math.round(share * 100));
      track.querySelectorAll("b").forEach((b, i) => b.classList.toggle("on", i / stops <= share + 0.001));
    },
  };
}

/** Blättert durch die Seiten eines Abschnitts. */
function pager(ctx, pages) {
  const body = h("div", { class: "page" });
  const sheet = h("div", { class: "sheet", role: "status", hidden: true });
  const back = h("button", { type: "button", class: "icon-btn", "aria-label": "Zurück", onclick: () => go(index - 1) }, icon("back"));
  const next = btn("Weiter", () => (action ? action() : go(index + 1)), "primary big");
  const count = h("span", { class: "count" });
  let index = 0;
  let cleanup = null;
  let action = null; // ersetzt „Weiter“, solange auf der Seite noch etwas zu tun ist

  function go(i) {
    stop();
    cleanup?.();
    cleanup = action = null;
    if (i >= pages.length) return ctx.finish();
    index = Math.max(0, i);
    const normal = index === pages.length - 1 ? ctx.lastLabel : "Weiter";
    next.textContent = normal;
    sheet.hidden = true;
    back.disabled = index === 0;
    count.textContent = `${index + 1} von ${pages.length}`;
    ctx.progress(index / pages.length);
    const nav = {
      next,
      onLeave: (fn) => (cleanup = fn),
      action: (label, fn) => {
        next.textContent = label;
        action = () => {
          action = null;
          next.textContent = normal;
          fn();
        };
      },
      result: (good, ...content) => {
        sheet.className = `sheet ${good ? "good" : "bad"}`;
        sheet.replaceChildren(...content);
        sheet.hidden = false;
      },
    };
    body.replaceChildren(...[pages[index](nav)].flat());
    scrollTo(0, 0);
    body.querySelector("h1")?.focus({ preventScroll: true });
  }

  leave = () => cleanup?.();
  ctx.mount(body, h("div", { class: "dock-in" }, sheet, h("nav", { class: "pager", "aria-label": "Seiten" }, back, count, next)));
  go(0);
}

function viewWarmup(day, ctx) {
  drill(weakestFirst(cardsOf(days.filter((d) => d.id < day.id))).slice(0, 10), {
    ...ctx,
    doneText: "Aufgewärmt. Weiter geht es mit den neuen Zeichen.",
  });
}

/** Höraufgabe: Laut abspielen, richtige Antwort antippen. */
function listenGame({ heading, intro, items, rounds }) {
  return (nav) => {
    let order = [];
    while (order.length < rounds) {
      const next = shuffle(items);
      if (order.length && next[0] === order.at(-1)) next.reverse();
      order.push(...next);
    }
    order = order.slice(0, rounds);
    let round = 0;
    let correct = 0;
    let tried = false;
    const note = h("p", { class: "pad-status", role: "status" }, "Tippe auf „Abspielen“.");
    const play = btn("Abspielen", () => speak(order[round]?.say ?? order.at(-1).say), "sound big");
    const choices = items.map((it) =>
      h("button", { type: "button", class: "choice", onclick: (e) => answer(it, e.currentTarget) },
        jp(it.jp), it.de && h("small", {}, it.de)),
    );
    const dots = h("div", { class: "dots", "aria-hidden": "true" }, order.map(() => h("i")));

    function answer(it, el) {
      if (round >= rounds || el.classList.contains("right")) return;
      const want = order[round];
      if (it !== want) {
        tried = true;
        el.classList.add("wrong");
        setTimeout(() => el.classList.remove("wrong"), 500);
        note.textContent = `Das war nicht ${it.jp}. Hör noch mal hin.`;
        speak(want.say);
        return;
      }
      dots.children[round].className = tried ? "late" : "hit";
      if (!tried) correct++;
      tried = false;
      round++;
      el.classList.add("right");
      if (round >= rounds) {
        note.textContent = `Fertig: ${correct} von ${rounds} beim ersten Versuch richtig.`;
        play.disabled = true;
        return;
      }
      note.textContent = "Richtig.";
      const timer = setTimeout(() => {
        el.classList.remove("right");
        note.textContent = "Und das hier?";
        speak(order[round].say);
      }, 800);
      nav.onLeave(() => clearTimeout(timer));
    }

    return [
      title(heading),
      h("p", { class: "lead" }, intro),
      h("div", { class: "row center" }, play),
      h("div", { class: "choices" }, choices),
      dots, note,
    ];
  };
}

/* ---------- Schritte ---------- */

/** Schreiben, Hören und Merkhilfe für ein einzelnes Zeichen. */
export function kanaPage(k) {
  const char = jp(k.char);
  const hook = [
    h("dt", {}, "Merkhilfe"), h("dd", {}, rich(k.hook)),
    k.note && [h("dt", {}, "Druck und Hand"), h("dd", {}, rich(k.note))],
  ].flat().filter(Boolean);
  const pad = writingPad(k, {
    onHide: (hide) => {
      char.textContent = hide ? "？" : k.char;
      char.classList.toggle("mute", hide);
      hook.forEach((el) => (el.hidden = hide)); // beschreibt die Form und würde sie verraten
    },
  });
  return h("div", { class: "kana" },
    h("div", { class: "kana-head" },
      title(h("span", {}, char, h("span", { class: "romaji" }, k.romaji))),
      hear(k.char)),
    pad,
    h("dl", { class: "facts" }, h("dt", {}, "Laut"), h("dd", {}, rich(k.sound)), hook));
}

function viewKana(day, ctx) {
  pager(ctx, [
    ...day.kana.map((k) => () => kanaPage(k)),
    listenGame({
      heading: "Hör genau hin",
      intro: "Welches Zeichen hörst du?",
      items: day.kana.map((k) => ({ jp: k.char, say: k.char })),
      rounds: 8,
    }),
  ]);
}

const facts = (x) =>
  h("dl", { class: "facts" },
    h("dt", {}, "Wörtlich"), h("dd", {}, rich(x.literal)),
    h("dt", {}, "Gemeint"), h("dd", { class: "strong" }, rich(x.meant)),
    h("dt", {}, "Im Anime"), h("dd", {}, rich(x.anime)),
    h("dt", {}, "Im echten Leben"), h("dd", {}, rich(x.real)));

function romajiToggle(text) {
  const out = h("span", { class: "romaji-line", hidden: true }, text);
  const b = btn("Lateinschrift", () => {
    out.hidden = !out.hidden;
    b.setAttribute("aria-expanded", String(!out.hidden));
  }, "quiet");
  b.setAttribute("aria-expanded", "false");
  return [b, out];
}

function viewWords(day, ctx) {
  const known = knownChars(day);
  const pages = day.words.map((w) => (nav) => {
    const answer = h("div", { class: "word-back", hidden: true },
      h("div", { class: "row" }, hear(w.say), hear(w.say, { slow: true }, "Langsam"), romajiToggle(w.romaji)),
      facts(w));
    const hint = h("p", { class: "lead" }, "Lies es zuerst laut. Du kennst jedes Zeichen.");
    nav.action("Aufdecken", () => {
      answer.hidden = false;
      hint.textContent = w.core;
      hint.className = "core";
      speak(w.say);
    });
    return h("div", { class: "word" },
      h("div", { class: "word-face" },
        h("span", { class: "tag" }, w.jlpt),
        title(jp(w.jp, { cls: "huge", known })),
        hint),
      answer);
  });
  const { heading, intro, a, b } = day.minimalPair;
  pages.push(listenGame({ heading, intro: rich(intro), items: [a, b], rounds: 6 }));
  pager(ctx, pages);
}

const sceneItems = (scene) =>
  scene.panels.flatMap((p) => [
    { sound: p.sound },
    ...p.lines.map((l) => ({ say: l.say, who: l.who })),
  ]);

function viewScene(day, ctx) {
  const { scene, characters } = day;
  const known = knownChars(day);

  function panels(withText) {
    const parts = []; // in derselben Reihenfolge wie sceneItems
    const els = scene.panels.map((p) => {
      const sfx = h("div", { class: `sfx ${p.loud ? "hard" : ""}` },
        jp(p.sfx), h("small", {}, p.sfxDe));
      parts.push(sfx);
      const speaker = ({ who, mood }, open) => {
        const { name, secret } = characters[who];
        const hidden = !open && (secret || (scene.hideNames && who !== "yuki"));
        return h("div", { class: "speaker" },
          !open && secret ? h("span", { class: "face unknown", "aria-hidden": "true" }, "?") : face(who, mood),
          h("span", {}, hidden ? (secret ? "Wer?" : "?") : name));
      };
      const lines = p.lines.map((l) => {
        const detail = h("div", { class: "detail", hidden: true });
        const bubble = h("button", {
          type: "button", class: "bubble", "aria-expanded": withText ? "false" : null,
          onclick: () => {
            speak(l.say, { who: l.who });
            if (!withText) return;
            const open = detail.hidden;
            document.querySelectorAll(".detail:not([hidden])").forEach((d) => {
              d.hidden = true;
              d.parentElement.querySelector(".bubble").setAttribute("aria-expanded", "false");
            });
            if (!open) return;
            detail.replaceChildren(
              h("div", { class: "row" },
                hear(l.say, { who: l.who }, "Noch mal"),
                hear(l.say, { who: l.who, slow: true }, "Langsam"),
                romajiToggle(l.romaji)),
              facts(l));
            detail.hidden = false;
            bubble.setAttribute("aria-expanded", "true");
          },
        }, withText ? jp(l.jp, { known }) : h("span", { class: "mute", "aria-label": "Satz anhören" }, "• • •"));
        const row = h("div", { class: `line who-${l.who} ${l.who === "yuki" ? "inside" : "outside"}` },
          speaker(l, withText),
          bubble, detail);
        parts.push(row);
        return row;
      });
      return h("section", { class: "panel" }, sfx, lines);
    });
    return { els, parts };
  }

  function player(parts, label) {
    let playing = false;
    const b = btn(label, async () => {
      if (playing) {
        stop();
        return;
      }
      playing = true;
      b.textContent = "Stopp";
      await playAll(sceneItems(scene), (i) => {
        parts.forEach((p, j) => p.classList.toggle("now", i === j));
        parts[i].scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
      parts.forEach((p) => p.classList.remove("now"));
      playing = false;
      b.textContent = "Noch mal hören";
    }, "sound big");
    return b;
  }

  pager(ctx, [
    () => {
      const { els, parts } = panels(false);
      return [title(scene.title), h("p", { class: "lead" }, scene.place, " ", scene.ask),
        h("div", { class: "row" }, player(parts, "Szene abspielen")), h("div", { class: "comic" }, els)];
    },
    () => {
      const { els, parts } = panels(true);
      return [title("Jetzt mit Text"),
        h("p", { class: "lead" }, "Tippe auf eine Sprechblase und sieh nach, was wirklich gesagt wird. ",
          h("span", { class: "known" }, "Markierte"), " Zeichen kannst du schon lesen."),
        h("div", { class: "row" }, player(parts, "Szene abspielen")), h("div", { class: "comic" }, els)];
    },
    () => [title(scene.insight.title),
      h("div", { class: "compare" }, scene.insight.rows.map((r) =>
        h("button", { type: "button", class: `card who-${r.who}`, onclick: () => speak(r.say, { who: r.who }) },
          face(r.who, r.mood), jp(r.jp, { known, cls: "large" }), h("span", {}, r.hears)))),
      h("p", { class: "lead" }, rich(scene.insight.note))],
  ]);
}

function viewShadow(day, ctx) {
  const known = knownChars(day);
  pager(ctx, day.shadow.map((x) => (nav) => {
    const rec = new Recorder();
    let alive = true;
    nav.onLeave(() => {
      alive = false;
      rec.dispose();
    });
    const level = h("i");
    const note = h("p", { class: "pad-status", role: "status" }, "Hör zweimal zu, dann nimm dich auf.");
    const mine = btn("Meine Aufnahme", () => {
      stop();
      rec.play();
    });
    const both = btn("Im Wechsel", async () => {
      rec.halt();
      const heard = await speak(x.say, { who: x.who });
      if (heard && alive) rec.play();
    });
    mine.disabled = both.disabled = true;
    const record = btn("Aufnehmen", async () => {
      if (rec.active) return rec.stop();
      stop();
      rec.halt();
      record.disabled = true;
      try {
        await rec.start({
          onLevel: (v) => (level.style.transform = `scaleX(${v})`),
          onDone: ({ silent }) => {
            record.textContent = "Neu aufnehmen";
            record.classList.remove("live");
            level.style.transform = "scaleX(0)";
            if (!alive) return;
            mine.disabled = both.disabled = false;
            note.textContent = silent
              ? "Ich habe fast nichts gehört. Ist das richtige Mikrofon eingestellt?"
              : "Hör dir beide im Wechsel an. Was klingt anders?";
          },
        });
        if (!alive) return rec.dispose();
        record.textContent = "Stopp";
        record.classList.add("live");
        note.textContent = "Sprich jetzt.";
      } catch (err) {
        note.textContent = err instanceof RecorderError ? err.message : "Die Aufnahme hat nicht geklappt. Versuch es noch mal.";
        note.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } finally {
        record.disabled = false;
      }
    }, "record big");

    return [
      h("div", { class: `say who-${x.who}` }, face(x.who, x.mood), title(jp(x.jp, { known, cls: "large" }))),
      h("p", { class: "lead" }, x.de),
      h("div", { class: "row" }, hear(x.say, { who: x.who }, "Original"),
        hear(x.say, { who: x.who, slow: true }, "Langsam"), romajiToggle(x.romaji)),
      h("p", { class: "tip" }, h("strong", {}, "Achte auf: "), rich(x.listen)),
      h("div", { class: "row" }, record, mine, both),
      h("div", { class: "level", "aria-hidden": "true" }, level),
      note,
      h("p", { class: "fine" }, "Deine Aufnahme bleibt auf diesem Gerät und wird nicht gespeichert."),
    ];
  }));
}

function viewQuiz(day, ctx) {
  let first = 0;
  const answered = new Map();
  const pages = day.quiz.map((q, n) => (nav) => {
    const text = q.jp && jp(q.jp, { cls: "large", known: knownChars(day) });
    const mask = q.hidden && h("span", { class: "large mute" }, "？");
    const options = q.options.map((o, i) =>
      h("button", { type: "button", class: "option", onclick: () => choose(i) }, h("b", { "aria-hidden": "true" }, "ABC"[i]), h("span", {}, rich(o))));

    function choose(i, replay) {
      if (!replay) {
        if (answered.has(n)) return;
        answered.set(n, i);
        if (i === q.right) first++;
      }
      options.forEach((o, j) => {
        o.disabled = true;
        if (j === q.right) o.classList.add("right");
        else if (j === i) o.classList.add("wrong");
      });
      if (mask) mask.replaceWith(text);
      nav.result(i === q.right, h("strong", {}, i === q.right ? "Genau." : "Nicht ganz."), h("p", {}, rich(q.why)));
      nav.next.disabled = false;
    }

    nav.next.disabled = true;
    nav.onLeave(() => (nav.next.disabled = false));
    const view = h("div", { class: "quiz" },
      q.jp && h("div", { class: "quote" }, q.who && !q.hidden && face(q.who, q.mood), q.hidden ? mask : text, hear(q.say, { who: q.who })),
      title(rich(q.q)),
      h("div", { class: "options" }, options));
    if (answered.has(n)) choose(answered.get(n), true);
    return view;
  });
  const finish = ctx.finish;
  ctx.finish = () => finish({ right: first, total: day.quiz.length });
  pager(ctx, pages);
}

/** Öffnet einen Abschnitt. onArrive läuft, wenn der letzte geschafft ist. */
export function openLesson(stationId, key, { show, onArrive }) {
  const day = dayOf(stationId);
  const steps = day ? stepsOf(day) : [];
  const at = steps.findIndex((x) => x.key === key);
  if (at < 0) return (location.hash = "#/");
  const step = steps[at];
  const following = steps[at + 1];
  const frame = lessonFrame({
    color: chapterOf(stationId).color,
    closeTo: `#/station/${stationId}`,
    label: step.name,
    stops: steps.length,
  });
  show(frame.el);
  step.view(day, {
    lastLabel: following ? `Weiter: ${following.name}` : "Ankommen",
    mount: frame.mount,
    progress: (share) => frame.progress((at + share) / steps.length),
    finish: (score) => {
      markDone(stationId, step.key);
      if (score) saveScore(stationId, score);
      if (following) location.hash = `#/station/${stationId}/${following.key}`;
      else onArrive(day, stationInfo(stationId), score);
    },
  });
}

import day1 from "../content/day01.js";
import day2 from "../content/day02.js";
import { h, jp, plain, rich, shuffle } from "./dom.js";
import { isDone, markDone } from "./store.js";
import { speak, playAll, stop, unlockAudio } from "./speech.js";
import { Recorder, RecorderError } from "./recorder.js";
import { writingPad } from "./writing.js";
import { face } from "./faces.js";
import { dueCards, viewReview } from "./review.js";

const root = document.getElementById("app");
const days = [day1, day2];

const OUTLINE = [
  "„Ich“ und was es verrät", "„Ich“ im Streit und im Ernst", "Ausrufe", "Staunen und Zweifeln", "Satzenden ね und よ",
  "Satzenden な und ぞ", "Wiederholung nur per Gehör", "Erste Verben", "Verneinen", "„Lass uns …“",
  "Verkürzungen", "Schnelles Reden", "Höflich, locker, grob", "Abschlussszene ohne Untertitel",
];

const CREDITS = [
  ["栗田まろん", "https://aivoice.jp/character/maron/"],
  ["春日部つむぎ", "https://tsumugi-official.studio.site/rule"],
  ["白上虎太郎", "https://www.virvoxproject.com/voicevoxの利用規約"],
  ["玄野武宏", "https://www.virvoxproject.com/voicevoxの利用規約"],
  ["青山龍星", "https://www.virvoxproject.com/voicevoxの利用規約"],
];

// Beschreibung und Dauer stehen beim jeweiligen Tag. Schritte, die ein Tag nicht nennt, entfallen.
const STEPS = [
  { key: "wiederholen", name: "Wiederholen", view: (day, ctx) => viewReview(days.filter((d) => d.id < day.id), ctx) },
  { key: "schrift", name: "Schrift", view: viewKana },
  { key: "woerter", name: "Wörter", view: viewWords },
  { key: "szene", name: "Szene", view: viewScene },
  { key: "sprechen", name: "Nachsprechen", view: viewShadow },
  { key: "quiz", name: "Was ist gemeint?", view: viewQuiz },
];

const stepsOf = (day) => STEPS.filter((x) => day.steps[x.key]).map((x) => ({ ...x, ...day.steps[x.key] }));

/* ---------- Bausteine ---------- */

let leave = null; // räumt auf, wenn die Ansicht wechselt

const btn = (label, onclick, cls = "") => h("button", { type: "button", class: `btn ${cls}`, onclick }, label);
const link = (label, href, cls = "") => h("a", { class: `btn ${cls}`, href }, label);
const hear = (say, opts = {}, label = "Anhören") => btn(label, () => speak(say, opts), "sound");

function show(...nodes) {
  root.replaceChildren(...nodes);
  scrollTo(0, 0);
  root.querySelector("h1")?.focus({ preventScroll: true });
}

const title = (text) => h("h1", { tabindex: "-1" }, text);

/** Blättert durch eine Liste von Seiten innerhalb eines Lernschritts. */
function pager(ctx, pages) {
  const body = h("div", { class: "page" });
  const back = btn("Zurück", () => go(index - 1));
  const next = btn("Weiter", () => go(index + 1), "primary");
  const count = h("span", { class: "count" });
  let index = 0;
  let cleanup = null;

  function go(i) {
    stop();
    cleanup?.();
    cleanup = null;
    if (i >= pages.length) return ctx.finish();
    index = Math.max(0, i);
    const nav = { next, onLeave: (fn) => (cleanup = fn) };
    next.textContent = index === pages.length - 1 ? ctx.lastLabel : "Weiter";
    next.classList.add("primary");
    back.disabled = index === 0;
    count.textContent = `${index + 1} / ${pages.length}`;
    body.replaceChildren(...[pages[index](nav)].flat());
    scrollTo(0, 0);
    body.querySelector("h1")?.focus({ preventScroll: true });
  }

  leave = () => cleanup?.();
  ctx.mount(body, h("nav", { class: "pager", "aria-label": "Seiten" }, back, count, next));
  go(0);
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

function viewKana(day, ctx) {
  const learn = day.kana.map((k) => () => {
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
  });
  pager(ctx, [
    ...learn,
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
  const pages = day.words.map((w) => () => {
    const answer = h("div", { hidden: true },
      h("div", { class: "row" }, hear(w.say), hear(w.say, { slow: true }, "Langsam"), romajiToggle(w.romaji)),
      facts(w));
    const reveal = btn("Aufdecken und anhören", () => {
      answer.hidden = false;
      reveal.remove();
      hint.textContent = w.core;
      hint.className = "core";
      speak(w.say);
    }, "primary");
    const hint = h("p", { class: "lead" }, "Lies es zuerst laut. Du kennst jedes Zeichen.");
    return [title(jp(w.jp, { cls: "huge", known })), hint, reveal, answer];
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
            root.querySelectorAll(".detail:not([hidden])").forEach((d) => {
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
    const why = h("div", { class: "why", role: "status" });
    const text = q.jp && jp(q.jp, { cls: "large", known: knownChars(day) });
    const mask = q.hidden && h("span", { class: "large mute" }, "？");
    const options = q.options.map((o, i) =>
      h("button", { type: "button", class: "option", onclick: () => choose(i) }, rich(o)));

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
      why.replaceChildren(h("strong", {}, i === q.right ? "Genau. " : "Nicht ganz. "), ...rich(q.why));
      if (!replay) why.scrollIntoView({ block: "nearest", behavior: "smooth" });
      nav.next.disabled = false;
    }

    nav.next.disabled = true;
    nav.onLeave(() => (nav.next.disabled = false));
    const view = [
      q.jp && h("div", { class: "row" }, q.hidden ? mask : text, hear(q.say, { who: q.who })),
      title(rich(q.q)),
      h("div", { class: "options" }, options),
      why,
    ].filter(Boolean);
    if (answered.has(n)) choose(answered.get(n), true);
    return view;
  });
  ctx.lastLabel = "Auswertung";
  const finish = ctx.finish;
  ctx.finish = () => {
    finish(`${first} von ${day.quiz.length} Fragen beim ersten Versuch richtig.`);
  };
  pager(ctx, pages);
}

/* ---------- Rahmen ---------- */

/** Alle Zeichen, die bis einschließlich dieses Tages dran waren. */
const knownChars = (day) => new Set(days.filter((d) => d.id <= day.id).flatMap((d) => d.kana.map((k) => k.char)));

function viewLesson(day, key) {
  const steps = stepsOf(day);
  const at = steps.findIndex((x) => x.key === key);
  if (at < 0) return (location.hash = "#/");
  const step = steps[at];
  const following = steps[at + 1];
  const main = h("main", { class: "lesson" });
  const header = h("header", { class: "bar" },
    h("a", { href: "#/", class: "home" }, `Tag ${day.id}`),
    h("ol", { class: "steps" }, steps.map((x, i) =>
      h("li", {}, h("a", {
        href: `#/tag/${day.id}/${x.key}`,
        class: isDone(day.id, x.key) ? "done" : "",
        "aria-current": i === at ? "step" : null,
      }, h("span", {}, x.name))))));

  show(header, main);
  step.view(day, {
    lastLabel: following ? `Weiter: ${following.name}` : "Fertig",
    mount: (body, nav) => main.replaceChildren(body, nav),
    finish: (result) => {
      markDone(day.id, step.key);
      if (following) location.hash = `#/tag/${day.id}/${following.key}`;
      else viewDone(day, result);
    },
  });
}

function viewDone(day, result) {
  leave = null;
  const open = stepsOf(day).filter((x) => !isDone(day.id, x.key));
  const tomorrow = days.find((d) => d.id === day.id + 1);
  show(
    h("header", { class: "bar" }, h("a", { href: "#/", class: "home" }, "Übersicht")),
    h("main", { class: "lesson done-page" },
      title(open.length ? "Quiz geschafft" : `Tag ${day.id} geschafft`),
      h("p", { class: "lead" }, result),
      h("ul", { class: "can" }, day.can.map((x) => h("li", {}, rich(x)))),
      h("p", { class: "tip" }, h("strong", {}, "Für heute Abend: "), rich(day.tonight)),
      open.length
        ? h("div", {}, h("p", {}, "Noch offen:"),
            h("div", { class: "row" }, open.map((x) => link(x.name, `#/tag/${day.id}/${x.key}`))))
        : h("div", { class: "row" }, link("Zur Übersicht", "#/", "primary"),
            tomorrow && link(`Tag ${tomorrow.id} ansehen`, `#/tag/${tomorrow.id}/${stepsOf(tomorrow)[0].key}`))),
  );
}

const finished = (day) => stepsOf(day).every((x) => isDone(day.id, x.key));

function viewHome() {
  const day = days.find((d) => !finished(d)) ?? days.at(-1);
  const steps = stepsOf(day);
  const next = steps.find((x) => !isDone(day.id, x.key));
  const started = steps.some((x) => isDone(day.id, x.key));
  // Steht das Wiederholen heute ohnehin an, braucht es keinen zweiten Hinweis.
  const due = next?.key === "wiederholen" ? 0 : dueCards(days).length;
  const planned = OUTLINE.length - days.length;
  show(
    h("header", { class: "bar" }, h("span", { class: "home" }, "JapanTrainer")),
    h("main", { class: "start" },
      h("section", { class: "cover" },
        h("div", { class: "cover-art", "aria-hidden": "true" },
          h("span", { class: "cover-kana", lang: "ja" }, day.cover.text),
          h("div", { class: "cover-faces" }, day.cover.faces.map(([who, mood]) => face(who, mood)))),
        h("div", { class: "cover-text" },
          h("p", { class: "day" }, `Tag ${day.id}`),
          title(rich(day.title)),
          h("p", { class: "lead" }, rich(day.lead)),
          h("div", { class: "row" },
            next
              ? link(started ? `Weiter: ${next.name}` : `Tag ${day.id} starten`, `#/tag/${day.id}/${next.key}`, "primary big")
              : link(`Tag ${day.id} noch mal`, `#/tag/${day.id}/${steps[0].key}`, "primary big")))),
      due > 0 && h("section", { class: "due" },
        h("p", {}, h("strong", {}, due === 1 ? "1 Karte" : `${due} Karten`), " zum Wiederholen. Dauert nur ein paar Minuten."),
        link("Jetzt wiederholen", "#/wiederholen")),
      h("section", {},
        h("h2", {}, `Tag ${day.id}, etwa ${steps.reduce((sum, x) => sum + x.min, 0)} Minuten`),
        h("ol", { class: "agenda" }, steps.map((x) =>
          h("li", {}, h("a", { href: `#/tag/${day.id}/${x.key}`, class: isDone(day.id, x.key) ? "done" : "" },
            h("strong", {}, x.name), h("span", {}, rich(x.what)),
            h("em", {}, isDone(day.id, x.key) ? "erledigt" : `${x.min} Min.`)))))),
      h("section", {},
        h("h2", {}, "Deine zwei Wochen"),
        h("ol", { class: "weeks" }, OUTLINE.map((text, i) => {
          const built = days.find((d) => d.id === i + 1);
          const label = [h("b", {}, i + 1), h("span", {}, rich(text)), built && finished(built) && h("em", {}, "fertig")];
          return h("li", { class: built === day ? "today" : "" },
            built ? h("a", { href: `#/tag/${built.id}/${stepsOf(built)[0].key}` }, label) : h("div", {}, label));
        })),
        planned > 0 && h("p", { class: "fine" }, `Tag ${days.length + 1} bis ${OUTLINE.length} sind geplant, aber noch nicht gebaut.`)),
      h("footer", { class: "fine" },
        h("p", {}, "Stimmen: ", CREDITS.map(([name, url], i) => [i ? ", " : "", h("a", { href: url, lang: "ja" }, `VOICEVOX:${name}`)])),
        h("p", {}, "Die Sätze sind künstlich gesprochen. Bitte verwende die Aufnahmen nicht außerhalb dieser App weiter."))),
  );
}

function viewDueCards() {
  const main = h("main", { class: "lesson" });
  show(h("header", { class: "bar" }, h("a", { href: "#/", class: "home" }, "Übersicht")), main);
  viewReview(days, {
    lastLabel: "Fertig",
    mount: (body, nav) => main.replaceChildren(body, nav),
    finish: () => (location.hash = "#/"),
  });
}

function route() {
  stop();
  leave?.();
  leave = null;
  const m = location.hash.match(/^#\/tag\/(\d+)\/(\w+)/);
  const day = m && days.find((d) => d.id === Number(m[1]));
  document.title = day ? `Tag ${day.id}: ${plain(day.title)}` : "JapanTrainer";
  if (day) viewLesson(day, m[2]);
  else if (location.hash === "#/wiederholen") viewDueCards();
  else viewHome();
}

addEventListener("pointerdown", unlockAudio, { once: false, passive: true });
addEventListener("keydown", unlockAudio);
addEventListener("hashchange", route);
let toastTimer;
document.addEventListener("tonfehler", () => {
  const toast = document.getElementById("toast");
  toast.textContent = "Der Ton konnte nicht geladen werden. Prüfe deine Internetverbindung und tippe noch mal.";
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 5000);
});
route();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

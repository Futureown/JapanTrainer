// Die Seiten außerhalb der Lektionen: Strecke, Station, Ankunft, Üben und Fortschritt.

import { chapterOf, chapters, dayOf, days, hiragana, later, levels, stationInfo } from "../content/curriculum.js";
import { icon, landscape, ring, sign, stamp } from "./art.js";
import { cardsOf, drill, meter, weakestFirst } from "./cards.js";
import { btn, h, jp, link, rich, title } from "./dom.js";
import { face } from "./faces.js";
import { doneSteps, isFinished, kanaPage, lessonFrame, stepsOf } from "./lesson.js";
import { speak } from "./speech.js";
import { bestScore, forceOpen, isDone, isForced, strength } from "./store.js";

const CREDITS = [
  ["栗田まろん", "https://aivoice.jp/character/maron/"],
  ["春日部つむぎ", "https://tsumugi-official.studio.site/rule"],
  ["白上虎太郎", "https://www.virvoxproject.com/voicevoxの利用規約"],
  ["玄野武宏", "https://www.virvoxproject.com/voicevoxの利用規約"],
  ["青山龍星", "https://www.virvoxproject.com/voicevoxの利用規約"],
];

const stations = chapters.flatMap((c) => c.stations);

/* ---------- Zustand einer Station ---------- */

/** planned: noch nicht gebaut, locked: Vorgänger offen, now: hier geht es weiter, done: Stempel da. */
function stateOf(station) {
  const day = dayOf(station.id);
  if (!day) return "planned";
  if (isFinished(day)) return "done";
  const before = dayOf(station.id - 1);
  if (station.id > 1 && !isFinished(before) && !doneSteps(day) && !isForced(station.id)) return "locked";
  return "now";
}

/** Wo es weitergeht. Ist alles Gebaute geschafft, gibt es keine. */
const currentStation = () => stations.find((s) => stateOf(s) === "now") ?? null;

const finishedIn = (chapter) => chapter.stations.filter((s) => stateOf(s) === "done").length;
const isPerfect = (id) => {
  const best = bestScore(id);
  return Boolean(best) && best.right === best.total;
};

const nextStep = (day) => stepsOf(day).find((x) => !isDone(day.id, x.key)) ?? stepsOf(day)[0];

function signFor(station) {
  const day = dayOf(station.id);
  return sign({
    station,
    color: chapterOf(station.id).color,
    chars: day ? day.kana.map((k) => k.char).join("") : station.char,
    romaji: day?.kana.map((k) => k.romaji).join(" "),
    title: rich(station.title),
    prev: stationInfo(station.id - 1),
    next: stationInfo(station.id + 1),
  });
}

const credits = () =>
  h("footer", { class: "foot" },
    h("p", {}, "Stimmen: ", CREDITS.map(([name, url], i) => [i ? ", " : "", h("a", { href: url, lang: "ja" }, `VOICEVOX:${name}`)])),
    h("p", {}, "Die Sätze sind künstlich gesprochen. Bitte verwende die Aufnahmen nicht außerhalb dieser App."));

/* ---------- Strecke ---------- */

export function viewPath() {
  const here = currentStation();
  const station = here ?? stations.filter((s) => dayOf(s.id)).at(-1);
  const day = dayOf(station.id);
  const step = nextStep(day);
  const begun = doneSteps(day) > 0;

  const hero = h("section", { class: "hero" },
    landscape(day.cover.faces),
    h("div", { class: "hero-in" },
      h("div", { class: "hero-card" },
        signFor(station),
        h("div", { class: "hero-go" },
          here
            ? link(begun ? `Weiterfahren: ${step.name}` : "Einsteigen", `#/station/${station.id}/${step.key}`, "primary big")
            : link("Zum Üben", "#/ueben", "primary big"),
          h("p", {}, here
            ? begun ? `${doneSteps(day)} von ${stepsOf(day).length} Abschnitten geschafft` : `Etwa ${minutes(day)} Minuten`
            : "Alle fertigen Stationen geschafft. Die nächste ist in Planung.")))));

  return h("main", { class: "path" },
    hero,
    h("h1", { tabindex: "-1", class: "sr" }, "Deine Strecke"),
    chapters.map((c) => chapterBand(c, here)),
    h("section", { class: "band later" },
      h("h2", {}, "Weiter auf der N5-Linie"),
      h("ol", { class: "later-list" }, later.map((c) =>
        h("li", {}, h("b", {}, c.id), h("div", {}, h("strong", {}, c.title), h("span", {}, rich(c.goal))))))),
    h("section", { class: "band levels-band" },
      h("h2", {}, "Dein Weg bis N1"),
      levelLine(),
      h("p", { class: "fine" }, "Wörter und Kanji sind übliche Schätzungen. Der JLPT veröffentlicht keine offiziellen Listen.")),
    credits());
}

const minutes = (day) => stepsOf(day).reduce((sum, x) => sum + x.min, 0);

function chapterBand(chapter, here) {
  const done = finishedIn(chapter);
  const total = chapter.stations.length;
  return h("section", { class: "band chapter", style: `--line:${chapter.color}`, "aria-labelledby": `k${chapter.id}` },
    h("header", { class: "chapter-head" },
      h("div", {},
        h("p", {}, `Kapitel ${chapter.id}`),
        h("h2", { id: `k${chapter.id}` }, chapter.title),
        h("p", { class: "goal" }, rich(chapter.goal))),
      h("div", { class: "chapter-score" },
        h("strong", {}, `${done}`, h("small", {}, ` von ${total}`)),
        h("span", {}, total === 1 ? "Station" : "Stationen"))),
    h("ol", { class: "stations", style: `--n:${total}` }, chapter.stations.map((s) => stationStop(s, s === here))));
}

function stationStop(station, isHere) {
  const day = dayOf(station.id);
  const state = stateOf(station);
  const status = { planned: "In Planung", locked: "Noch gesperrt", now: day && doneSteps(day) ? `${doneSteps(day)} von ${stepsOf(day).length}` : "Bereit", done: isPerfect(station.id) ? "Fehlerfrei" : "Geschafft" }[state];
  const inner = [
    h("span", { class: "stop-ring" },
      ring({ char: station.char, done: day ? doneSteps(day) : 0, total: day ? stepsOf(day).length : 1, state }),
      state === "done" && h("span", { class: "badge" }, icon("check")),
      state === "locked" && h("span", { class: "badge grey" }, icon("lock"))),
    h("span", { class: "stop-text" },
      isHere && h("em", {}, icon("train"), "Du bist hier"),
      h("strong", {}, rich(station.title)),
      h("small", {}, status)),
  ];
  return h("li", { class: `stop ${state} ${isHere ? "here" : ""}` },
    state === "planned" ? h("div", {}, inner) : h("a", { href: `#/station/${station.id}` }, inner));
}

const levelLine = () =>
  h("ol", { class: "levels" }, levels.map((l, i) =>
    h("li", { class: i === 0 ? "on" : "" },
      h("b", {}, l.id),
      h("p", {}, l.can),
      h("small", {}, `etwa ${l.words.toLocaleString("de-DE")} Wörter, ${l.kanji.toLocaleString("de-DE")} Kanji`))));

/* ---------- Station ---------- */

export function viewStation(id) {
  const station = stationInfo(id);
  const day = dayOf(id);
  if (!day) return viewPath();
  const state = stateOf(station);
  const chapter = chapterOf(id);
  const step = nextStep(day);
  const locked = state === "locked";
  const best = bestScore(id);
  return h("main", { class: "station", style: `--line:${chapter.color}` },
    h("div", { class: "station-top" },
      h("a", { class: "back", href: "#/" }, icon("back"), `Kapitel ${chapter.id}: ${chapter.title}`),
      h("h1", { tabindex: "-1", class: "sr" }, `Station ${id}: `, rich(station.title)),
      signFor(station)),
    h("div", { class: "station-grid" },
      h("div", { class: "station-main" },
        h("p", { class: "lead" }, rich(day.lead)),
        locked
          ? h("div", { class: "notice" },
              h("p", {}, icon("lock"), `Station ${id} baut auf Station ${id - 1} auf.`),
              h("div", { class: "row" },
                link(`Zu Station ${id - 1}`, `#/station/${id - 1}`, "primary"),
                btn("Trotzdem öffnen", () => {
                  forceOpen(id);
                  dispatchEvent(new HashChangeEvent("hashchange"));
                })))
          : link(state === "done" ? "Noch mal fahren" : doneSteps(day) ? `Weiterfahren: ${step.name}` : "Einsteigen", `#/station/${id}/${step.key}`, "primary big"),
        h("ol", { class: "legs" }, stepsOf(day).map((x) => {
          const finished = isDone(id, x.key);
          const inner = [h("i", {}, finished && icon("check")), h("span", {}, h("strong", {}, x.name), h("small", {}, rich(x.what))), h("em", {}, `${x.min} Min.`)];
          return h("li", { class: finished ? "done" : x === step || x.key === step.key ? "next" : "" },
            locked ? h("div", {}, inner) : h("a", { href: `#/station/${id}/${x.key}` }, inner));
        }))),
      h("aside", { class: "station-side" },
        state === "done"
          ? [stamp({ station, title: plainTitle(station), color: chapter.color, perfect: isPerfect(id) }),
             best && h("p", {}, `Bestes Quiz: ${best.right} von ${best.total}`)]
          : [h("div", { class: "stamp-empty" }, icon("stamp")), h("p", {}, "Hier kommt dein Stempel hin.")],
        h("div", { class: "cast" }, day.cover.faces.map(([who, mood]) => face(who, mood))))));
}

const plainTitle = (station) => station.title.replace(/[„“]/g, "");

/* ---------- Ankunft ---------- */

export function viewArrival(day, station, score) {
  const chapter = chapterOf(station.id);
  const open = stepsOf(day).filter((x) => !isDone(day.id, x.key));
  const next = stationInfo(station.id + 1);
  const nextReady = next && dayOf(next.id);
  const complete = !open.length;
  return h("main", { class: "arrival", style: `--line:${chapter.color}` },
    h("div", { class: "arrival-stamp" },
      complete
        ? stamp({ station, title: plainTitle(station), color: chapter.color, perfect: isPerfect(station.id) })
        : h("div", { class: "stamp-empty" }, icon("stamp"))),
    h("div", { class: "arrival-text" },
      title(complete ? `Station ${station.id} geschafft` : "Quiz geschafft"),
      h("p", { class: "lead" }, `${score.right} von ${score.total} Fragen beim ersten Versuch richtig.`),
      complete
        ? h("ul", { class: "can" }, day.can.map((x) => h("li", {}, icon("check"), h("span", {}, rich(x)))))
        : h("div", {}, h("p", {}, "Für den Stempel fehlt noch:"), h("div", { class: "row" }, open.map((x) => link(x.name, `#/station/${day.id}/${x.key}`)))),
      h("p", { class: "tip" }, h("strong", {}, "Zum Ausprobieren: "), rich(day.tonight)),
      h("div", { class: "row" },
        complete && nextReady
          ? [link(`Nächste Station: ${plainTitle(next)}`, `#/station/${next.id}`, "primary big"), link("Zur Strecke", "#/", "big")]
          : link("Zur Strecke", "#/", "primary big"))));
}

/* ---------- Üben ---------- */

const learned = () => cardsOf(days).filter((c) => strength(c) > 0);

const PRACTICE = {
  gemischt: { name: "Gemischt", what: "Zeichen und Wörter durcheinander", art: "あ上", pick: (c) => c },
  zeichen: { name: "Zeichen", what: "Sehen und sagen, wie es klingt", art: "かき", pick: (c) => c.filter((x) => x.kind === "zeichen") },
  woerter: { name: "Wörter", what: "Laut lesen und die Bedeutung wissen", art: "いえ", pick: (c) => c.filter((x) => x.kind === "woerter") },
};

export function viewPractice() {
  const cards = learned();
  const heard = days.filter((d) => isDone(d.id, "szene"));
  return h("main", { class: "practice" },
    h("div", { class: "band" },
      title("Üben, wann du willst"),
      h("p", { class: "lead" }, cards.length
        ? "Jede richtige Antwort macht eine Karte stärker. Die schwächsten kommen zuerst dran."
        : "Nach den ersten Abschnitten von Station 1 liegen hier deine Karten."),
      h("div", { class: "tickets" }, Object.entries(PRACTICE).map(([key, p]) => {
        const n = p.pick(cards).length;
        const inner = [
          h("span", { class: "ticket-art", lang: "ja", "aria-hidden": "true" }, p.art),
          h("span", { class: "ticket-text" }, h("strong", {}, p.name), h("span", {}, p.what), h("small", {}, n === 1 ? "1 Karte" : `${n} Karten`)),
        ];
        return n ? h("a", { class: `ticket ${key}`, href: `#/ueben/${key}` }, inner) : h("div", { class: `ticket ${key} off` }, inner);
      })),
      !cards.length && link("Zu Station 1", "#/station/1", "primary big")),
    heard.length > 0 && h("section", { class: "band" },
      h("h2", {}, "Szenen noch mal hören"),
      h("ul", { class: "replays" }, heard.map((d) =>
        h("li", {}, h("a", { href: `#/station/${d.id}/szene` },
          h("span", { class: "replay-cast" }, d.cover.faces.map(([who, mood]) => face(who, mood))),
          h("strong", {}, d.scene.title), h("small", {}, `Station ${d.id}`)))))),
    h("section", { class: "band" },
      h("h2", {}, "Einzelne Zeichen schreiben"),
      kanaTable()));
}

export function viewDrill(kind, show) {
  const p = PRACTICE[kind];
  const cards = p ? weakestFirst(p.pick(learned())).slice(0, 12) : [];
  if (!cards.length) return (location.hash = "#/ueben");
  const frame = lessonFrame({ color: chapters[0].color, closeTo: "#/ueben", label: p.name });
  show(frame.el);
  drill(cards, {
    mount: frame.mount,
    progress: frame.progress,
    lastLabel: "Fertig",
    doneText: "Die schwächeren Karten tauchen beim nächsten Üben zuerst auf.",
    finish: () => (location.hash = "#/ueben"),
  });
}

export function viewCharacter(char, show) {
  const day = days.find((d) => d.kana.some((k) => k.char === char));
  if (!day) return (location.hash = "#/fortschritt");
  const frame = lessonFrame({ color: chapterOf(day.id).color, closeTo: "#/fortschritt", label: "Schreiben" });
  show(frame.el);
  frame.mount(h("div", { class: "page" }, kanaPage(day.kana.find((k) => k.char === char))),
    h("div", { class: "dock-in" }, h("nav", { class: "pager" }, h("span"), link("Fertig", "#/fortschritt", "primary big"))));
  frame.progress(1);
}

/* ---------- Fortschritt ---------- */

function kanaTable() {
  const cards = new Map(cardsOf(days).filter((c) => c.kind === "zeichen").map((c) => [c.front, c]));
  return h("div", { class: "kana-table", role: "list" }, hiragana.flatMap((row) => [...row].map((ch) => {
    if (ch === "　") return h("span", { class: "gap", "aria-hidden": "true" });
    const card = cards.get(ch);
    const known = card && strength(card) > 0;
    return h(known ? "a" : "span", { class: `cell ${known ? "known-cell" : ""}`, href: known ? `#/zeichen/${encodeURIComponent(ch)}` : null, role: "listitem" },
      h("span", { lang: "ja" }, ch), known && meter(card));
  })));
}

export function viewProgress() {
  const n5 = levels[0];
  const cards = learned();
  const chars = cards.filter((c) => c.kind === "zeichen");
  const words = cards.filter((c) => c.kind === "woerter");
  const stamps = stations.filter((s) => stateOf(s) === "done").length;
  const bar = (name, value, total, note) =>
    h("div", { class: "measure" },
      h("span", {}, name),
      h("strong", {}, value.toLocaleString("de-DE"), h("small", {}, ` von ${note}${total.toLocaleString("de-DE")}`)),
      h("div", { class: "measure-bar", "aria-hidden": "true" }, h("i", { style: `width:${Math.max(value ? 1.5 : 0, (value / total) * 100)}%` })));
  return h("main", { class: "progress" },
    h("section", { class: "level-hero" },
      h("div", { class: "band" },
        h("div", { class: "level-big" }, h("span", {}, "Deine Linie"), title(n5.id), h("p", {}, n5.can)),
        h("div", { class: "measures" },
          bar("Stempel", stamps, stations.length, ""),
          bar("Hiragana", chars.length, 46, ""),
          bar("Wörter", words.length, n5.words, "etwa "),
          bar("Kanji", 0, n5.kanji, "etwa ")))),
    h("section", { class: "band" },
      h("h2", {}, "Stempelheft"),
      h("div", { class: "book" }, chapters.map((c) =>
        h("section", { class: "book-page", style: `--line:${c.color}` },
          h("h3", {}, `Kapitel ${c.id}`, h("small", {}, c.title)),
          h("div", { class: "book-stamps" }, c.stations.map((s) =>
            stateOf(s) === "done"
              ? h("a", { href: `#/station/${s.id}` }, stamp({ station: s, title: plainTitle(s), color: c.color, perfect: isPerfect(s.id) }))
              : h("span", { class: "stamp-empty", lang: "ja" }, s.char))))))),
    h("section", { class: "band" }, h("h2", {}, "Hiragana"), kanaTable()),
    h("section", { class: "band" },
      h("h2", {}, "Wörter"),
      words.length
        ? h("ul", { class: "word-list" }, words.map((c) =>
            h("li", {}, h("button", { type: "button", onclick: () => speak(c.say), "aria-label": `${c.front} anhören` }, jp(c.front)),
              h("span", {}, h("strong", {}, c.answer), h("small", {}, c.jlpt)), meter(c))))
        : h("p", { class: "lead" }, "Deine ersten Wörter lernst du an Station 1.")),
    credits());
}

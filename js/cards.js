// Karten zum freiwilligen Üben. Es gibt keine Termine, nur eine Stärke von 1 bis 5.

import { btn, h, jp, rich, shuffle, title } from "./dom.js";
import { STRONGEST, strength, train } from "./store.js";
import { speak, stop } from "./speech.js";

/** Alle Karten aus den genannten Lektionen. */
export const cardsOf = (days) =>
  days.flatMap((day) => [
    ...day.kana.map((k) => ({ id: `z:${k.char}`, kind: "zeichen", day: day.id, step: "schrift", front: k.char, say: k.char, answer: k.romaji, more: k.hook, ask: "Wie klingt das?" })),
    ...day.words.map((w) => ({ id: `w:${w.jp}`, kind: "woerter", day: day.id, step: "woerter", front: w.jp, say: w.say, answer: w.core, more: w.meant, jlpt: w.jlpt, ask: "Lies es laut. Was heißt es?" })),
  ]);

export const weakestFirst = (cards) => shuffle(cards).sort((a, b) => strength(a) - strength(b));

/** Fünf kleine Felder, so viele gefüllt, wie die Karte stark ist. */
export function meter(card) {
  const now = strength(card);
  return h("span", { class: "meter", role: "img", "aria-label": `Stärke ${now} von ${STRONGEST}` },
    Array.from({ length: STRONGEST }, (_, i) => h("i", { class: i < now ? "on" : "" })));
}

/** Fragt Karten ab. Was nicht sitzt, kommt am Ende noch einmal. */
export function drill(cards, ctx) {
  const queue = [...cards];
  const total = queue.length;
  const missed = new Set();
  let done = 0;
  const page = h("div", { class: "page" });
  const bar = h("nav", { class: "pager", "aria-label": "Antwort" });
  ctx.mount(page, h("div", { class: "dock-in" }, bar));

  function ask() {
    stop();
    ctx.progress(done / total);
    const card = queue[0];
    const back = h("div", { class: "word-back", hidden: true },
      h("p", { class: "core" }, card.answer),
      h("div", { class: "row" }, btn("Anhören", () => speak(card.say), "sound"), meter(card)),
      h("p", {}, rich(card.more)));
    const heading = title(jp(card.front, { cls: "huge" }));
    page.replaceChildren(h("div", { class: "word" },
      h("div", { class: "word-face" }, h("span", { class: "tag" }, card.jlpt || "Hiragana"), heading, h("p", { class: "lead" }, card.ask)),
      back));
    bar.replaceChildren(h("span", { class: "count" }, `${done} von ${total}`), btn("Aufdecken", () => {
      back.hidden = false;
      speak(card.say);
      const yes = btn("Wusste ich", () => answer(true), "primary big");
      bar.replaceChildren(btn("Noch nicht", () => answer(false), "big"), yes);
      yes.focus({ preventScroll: true });
    }, "primary big"));
    scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }

  function answer(knew) {
    const card = queue.shift();
    if (!missed.has(card.id)) train(card, knew); // nur die erste Antwort zählt
    if (knew) done++;
    else {
      missed.add(card.id);
      queue.push(card);
    }
    if (queue.length) ask();
    else finish();
  }

  function finish() {
    stop();
    ctx.progress(1);
    const heading = title(`${total - missed.size} von ${total} sofort gewusst`);
    page.replaceChildren(heading, h("p", { class: "lead" }, ctx.doneText));
    bar.replaceChildren(h("span"), btn(ctx.lastLabel, () => ctx.finish(), "primary big"));
    heading.focus({ preventScroll: true });
  }

  ask();
}

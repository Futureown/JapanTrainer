// Wiederholen: Karten aus früheren Lektionen, kurz bevor sie vergessen werden.

import { h, jp, rich, shuffle } from "./dom.js";
import { grade, isDue } from "./store.js";
import { speak, stop } from "./speech.js";

const MOST = 16; // mehr Karten passen nicht in wenige Minuten

/** Alle Karten aus den genannten Tagen. */
export const cardsOf = (days) =>
  days.flatMap((day) => [
    ...day.kana.map((k) => ({ id: `z:${k.char}`, day: day.id, step: "schrift", front: k.char, say: k.char, answer: k.romaji, more: k.hook, ask: "Wie klingt das?" })),
    ...day.words.map((w) => ({ id: `w:${w.jp}`, day: day.id, step: "woerter", front: w.jp, say: w.say, answer: w.core, more: w.meant, ask: "Lies es laut. Was heißt es?" })),
  ]);

export const dueCards = (days) => cardsOf(days).filter(isDue);

export function viewReview(days, ctx) {
  const due = dueCards(days);
  let queue = shuffle(due.length ? due : cardsOf(days)).slice(0, MOST);
  const total = queue.length;
  const missed = new Set();
  let done = 0;

  const page = h("div", { class: "page" });
  const bar = h("nav", { class: "pager", "aria-label": "Antwort" });
  const button = (label, onclick, cls = "") => h("button", { type: "button", class: `btn ${cls}`, onclick }, label);
  const count = () => h("span", { class: "count" }, `${done} / ${total}`);

  function ask() {
    stop();
    const card = queue[0];
    const answer = h("div", { class: "answer", hidden: true },
      h("p", { class: "core" }, card.answer),
      h("div", { class: "row" }, button("Anhören", () => speak(card.say), "sound")),
      h("p", {}, rich(card.more)));
    const heading = h("h1", { tabindex: "-1" }, jp(card.front, { cls: "huge" }));
    page.replaceChildren(h("p", { class: "lead" }, card.ask), heading, answer);
    const reveal = button("Aufdecken", () => {
      answer.hidden = false;
      speak(card.say);
      bar.replaceChildren(button("Noch nicht", () => next(false)), count(), button("Wusste ich", () => next(true), "primary"));
      bar.querySelector(".primary").focus({ preventScroll: true });
    }, "primary");
    bar.replaceChildren(h("span"), count(), reveal);
    scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }

  function next(knew) {
    const card = queue.shift();
    if (!missed.has(card.id)) grade(card, knew); // nur die erste Antwort zählt
    if (knew) done++;
    else {
      missed.add(card.id);
      queue.push(card); // kommt gleich noch mal
    }
    if (queue.length) ask();
    else finish();
  }

  function finish() {
    stop();
    const heading = h("h1", { tabindex: "-1" }, "Wiederholt");
    const good = total - missed.size;
    page.replaceChildren(heading,
      h("p", { class: "lead" }, `${good} von ${total} Karten wusstest du sofort.`),
      missed.size
        ? h("p", {}, "Die anderen kommen morgen wieder. Das ist normal und gehört zum Lernen.")
        : h("p", {}, "Sie kommen erst in ein paar Tagen wieder."));
    bar.replaceChildren(h("span"), h("span"), button(ctx.lastLabel, () => ctx.finish(), "primary"));
    heading.focus({ preventScroll: true });
  }

  ctx.mount(page, bar);
  if (!due.length) {
    page.replaceChildren(
      h("h1", { tabindex: "-1" }, "Heute ist nichts fällig"),
      h("p", { class: "lead" }, "Neue Karten kommen frühestens am nächsten Tag dran, weil Abstand beim Merken hilft. Du kannst trotzdem schon üben."));
    bar.replaceChildren(button("Überspringen", () => ctx.finish()), h("span"), button("Trotzdem üben", ask, "primary"));
  } else ask();
}

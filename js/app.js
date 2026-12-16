// Navigation und Seitenwechsel.

import { icon } from "./art.js";
import { h } from "./dom.js";
import { leaveLesson, openLesson } from "./lesson.js";
import { stop, unlockAudio } from "./speech.js";
import { viewArrival, viewCharacter, viewDrill, viewPath, viewPractice, viewProgress, viewStation } from "./views.js";

const root = document.getElementById("app");

const TABS = [
  { key: "", name: "Strecke", icon: "train" },
  { key: "ueben", name: "Üben", icon: "cards" },
  { key: "fortschritt", name: "Fortschritt", icon: "stamp" },
];

/** Seite mit Navigation. */
function withNav(view, tab) {
  show(
    h("header", { class: "top" },
      h("a", { class: "brand", href: "#/" }, h("span", { lang: "ja" }, "日"), "JapanTrainer"),
      h("nav", { class: "tabs", "aria-label": "Hauptmenü" }, TABS.map((t) =>
        h("a", { href: `#/${t.key}`, "aria-current": t.key === tab ? "page" : null }, icon(t.icon), h("span", {}, t.name))))),
    view,
  );
}

function show(...nodes) {
  root.replaceChildren(...nodes);
  scrollTo(0, 0);
  root.querySelector("h1")?.focus({ preventScroll: true });
}

function route() {
  stop();
  leaveLesson();
  document.title = "JapanTrainer";
  const [page, id, step] = location.hash.replace(/^#\//, "").split("/").map(decodeURIComponent);
  if (page === "station" && step) {
    return openLesson(Number(id), step, { show, onArrive: (day, station, score) => show(viewArrival(day, station, score)) });
  }
  if (page === "tag") return location.replace(`#/station/${id}/${step}`); // alte Lesezeichen
  if (page === "ueben" && id) return viewDrill(id, show);
  if (page === "zeichen") return viewCharacter(id, show);
  if (page === "station") return withNav(viewStation(Number(id)), "");
  if (page === "ueben") return withNav(viewPractice(), "ueben");
  if (page === "fortschritt") return withNav(viewProgress(), "fortschritt");
  withNav(viewPath(), "");
}

let toastTimer;
document.addEventListener("tonfehler", () => {
  const toast = document.getElementById("toast");
  toast.textContent = "Der Ton konnte nicht geladen werden. Prüfe deine Internetverbindung und tippe noch mal.";
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 5000);
});

addEventListener("pointerdown", unlockAudio, { passive: true });
addEventListener("keydown", unlockAudio);
addEventListener("hashchange", route);
route();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

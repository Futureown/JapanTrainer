// Kleine Helfer zum Bauen der Oberfläche. Text landet immer als Text im DOM, nie als HTML.

import readings from "../content/readings.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function fill(el, props, children) {
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
    else if (key === "class") el.setAttribute("class", value);
    else el.setAttribute(key, value === true ? "" : value);
  }
  el.append(...children.flat(Infinity).filter((c) => c != null && c !== false));
  return el;
}

export const h = (tag, props, ...children) => fill(document.createElement(tag), props, children);
export const s = (tag, props, ...children) => fill(document.createElementNS(SVG_NS, tag), props, children);

/** Markiert Zeichen, die schon gelernt wurden. */
function marked(text, known) {
  const out = [];
  let run = "";
  for (const ch of text) {
    if (known.has(ch)) {
      if (run) out.push(run);
      run = "";
      out.push(h("span", { class: "known" }, ch));
    } else run += ch;
  }
  if (run) out.push(run);
  return out;
}

/** Japanischer Text. {漢字|かんじ} wird zu Kanji mit Lesehilfe. */
export function jp(text, { known = new Set(), cls = "" } = {}) {
  const el = h("span", { lang: "ja", class: `jp ${cls}` });
  for (const part of text.split(/(\{[^}]+\})/)) {
    const m = part.match(/^\{(.+)\|(.+)\}$/);
    if (m) el.append(h("ruby", {}, m[1], h("rt", {}, marked(m[2], known))));
    else el.append(...marked(part, known));
  }
  return el;
}

/** Deutscher Text mit japanischen Einschüben. Diese bekommen eine Lesung darüber und werden nicht umbrochen. */
export function rich(text) {
  return text.split(/([\u3005-\u30ff\u4e00-\u9fff！？]+)/).map((part, i) => {
    if (i % 2 === 0) return part;
    const reading = readings[part];
    return h("span", { lang: "ja", class: "jp inline" }, reading ? h("ruby", {}, part, h("rt", {}, reading)) : part);
  });
}

export const plain = (text) => text.replace(/\{(.+?)\|.+?\}/g, "$1");

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const btn = (label, onclick, cls = "") => h("button", { type: "button", class: `btn ${cls}`, onclick }, label);
export const link = (label, href, cls = "") => h("a", { class: `btn ${cls}`, href }, label);

/** Überschrift, auf die beim Seitenwechsel der Fokus springt. */
export const title = (...text) => h("h1", { tabindex: "-1" }, text);

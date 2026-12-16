// Bilder der Bahnlinie: Landschaft mit Zug, Bahnhofsschild, Stationsring und Stempel.

import { h, jp, s } from "./dom.js";
import { face } from "./faces.js";

const rect = (x, y, width, height, cls, rx) => s("rect", { x, y, width, height, class: cls, rx });
const path = (d, cls) => s("path", { d, class: cls });
const circle = (cx, cy, r, cls) => s("circle", { cx, cy, r, class: cls });
const range = (n) => Array.from({ length: n }, (_, i) => i);

let uid = 0;

/** Eine große Sommerwolke, wie sie in jedem Anime über dem Meer steht. */
function cloud(x, y, size) {
  const id = `cloud${++uid}`;
  const puffs = [[0, 0, 62], [58, -34, 70], [128, -78, 84], [204, -44, 74], [262, -4, 60], [112, -10, 80], [172, 0, 74]];
  return s("g", { transform: `translate(${x} ${y}) scale(${size})` },
    s("clipPath", { id }, puffs.map(([cx, cy, r]) => s("circle", { cx, cy, r })), s("rect", { x: -62, y: 0, width: 384, height: 62 })),
    s("g", { "clip-path": `url(#${id})` },
      rect(-80, -180, 440, 260, "a-cloud"),
      puffs.map(([cx, cy, r]) => s("ellipse", { cx: cx + r * 0.35, cy: cy + r * 0.62, rx: r, ry: r * 0.55, class: "a-cloud-shade" })),
      puffs.slice(1, 4).map(([cx, cy, r]) => circle(cx - r * 0.22, cy - r * 0.2, r * 0.62, "a-cloud"))));
}

/** Ein Regionalzug. passengers: Figuren hinter den Fenstern. */
export function train(passengers = []) {
  const windows = [96, 236, 436, 576];
  return s("g", { class: "a-train" },
    s("ellipse", { cx: 400, cy: 196, rx: 400, ry: 12, class: "a-shadow" }),
    rect(-60, 170, 790, 18, "a-under"),
    [110, 190, 560, 640].map((x) => [circle(x, 186, 15, "a-wheel"), circle(x, 186, 6, "a-hub")]),
    path("M-60 8 H712 Q752 8 764 62 L772 122 Q774 172 744 172 H-60 Z", "a-body"),
    path("M-60 8 H712 Q732 8 744 26 H-60 Z", "a-roof"),
    path("M-60 118 H771 L773 144 H-60 Z", "a-stripe"),
    path("M-60 144 H773 Q770 172 744 172 H-60 Z", "a-body-low"),
    windows.map((x, i) => {
      const clip = `win${++uid}`;
      const who = passengers[i];
      return [
        s("clipPath", { id: clip }, s("rect", { x, y: 40, width: 108, height: 66, rx: 9 })),
        rect(x - 4, 36, 116, 74, "a-frame", 12),
        s("g", { "clip-path": `url(#${clip})` },
          rect(x, 40, 108, 66, "a-glass"),
          who && face(who[0], who[1], { x: x + 24, y: 42, width: 62, height: 70 }),
          path(`M${x + 8} 106 L${x + 46} 40 H${x + 62} L${x + 24} 106 Z`, "a-glint")),
      ];
    }),
    [[358, 34], [392, 34]].map(([x]) => [rect(x, 34, 32, 134, "a-door", 4), rect(x + 6, 44, 20, 48, "a-glass", 5)]),
    path("M706 38 H732 Q744 38 750 66 L755 98 Q756 106 748 106 H706 Q698 106 698 98 V46 Q698 38 706 38 Z", "a-glass a-frame-line"),
    s("rect", { x: 750, y: 126, width: 20, height: 12, rx: 5, class: "a-lamp" }));
}

/** Das große Bild: Küste, Wolken, Oberleitung, Zug und Bahnsteig. */
export function landscape(passengers) {
  const sky = `sky${++uid}`;
  const sea = `sea${uid}`;
  return s("svg", { viewBox: "0 0 1200 520", preserveAspectRatio: "xMinYMax slice", class: "landscape", "aria-hidden": "true" },
    s("defs", {},
      s("linearGradient", { id: sky, x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: "0", class: "a-sky-1" }), s("stop", { offset: "1", class: "a-sky-2" })),
      s("linearGradient", { id: sea, x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: "0", class: "a-sea-1" }), s("stop", { offset: "1", class: "a-sea-2" }))),
    s("rect", { x: -400, y: -600, width: 2000, height: 940, fill: `url(#${sky})` }),
    s("g", { class: "a-stars" }, range(46).map((i) => circle((i * 397) % 1200, (i * 151) % 270 - 40, 1.2 + (i % 3) * 0.7))),
    circle(1010, 84, 40, "a-moon"),
    cloud(330, 262, 1.5),
    cloud(960, 300, 1.05),
    cloud(-30, 312, 0.8),
    s("rect", { x: -400, y: 316, width: 2000, height: 140, fill: `url(#${sea})` }),
    path("M-400 318 H180 Q250 300 330 296 Q400 270 470 290 Q540 300 600 318 H-400 Z", "a-isle"),
    range(16).map((i) => rect((i * 173) % 1200, 330 + ((i * 29) % 58), 34 + (i % 4) * 16, 2.4, "a-sparkle", 1.2)),
    [130, 620, 1110].map((x) => [rect(x, 96, 9, 340, "a-pole"), rect(x - 62, 128, 130, 6, "a-pole"), path(`M${x + 4} 172 L${x - 48} 132`, "a-wire thick")]),
    path("M-400 134 Q-110 158 130 134 Q375 160 620 134 Q865 160 1110 134 Q1300 156 1600 134", "a-wire"),
    path("M-400 150 H1600", "a-wire"),
    s("g", { transform: "translate(-64 236) scale(1.02)" }, train(passengers)),
    rect(-400, 432, 2000, 10, "a-edge"),
    rect(-400, 442, 2000, 78, "a-platform"),
    rect(-400, 456, 2000, 26, "a-tactile"),
    range(80).map((i) => [circle(-190 + i * 20, 464, 3.4, "a-bump"), circle(-190 + i * 20, 475, 3.4, "a-bump")]));
}

/** Ein japanisches Bahnhofsschild. prev und next sind die Nachbarstationen. */
export function sign({ level = "N5", station, chars, romaji, title, prev, next, color }) {
  const neighbour = (st, dir) =>
    h("span", { class: `neighbour ${dir}` }, st ? jp(st.char) : "", h("small", {}, st ? st.title : ""));
  return h("div", { class: "sign", style: `--line:${color}` },
    h("div", { class: "sign-top" },
      h("span", { class: "number" }, h("b", {}, level), h("i", {}, String(station.id).padStart(2, "0"))),
      h("div", { class: "sign-name" },
        h("span", { class: "sign-chars", lang: "ja" }, chars),
        romaji && h("span", { class: "sign-romaji" }, romaji))),
    h("div", { class: "sign-title" }, title),
    h("div", { class: "sign-line", "aria-hidden": "true" }, h("span")),
    h("div", { class: "sign-neighbours", "aria-hidden": "true" }, neighbour(prev, "prev"), neighbour(next, "next")));
}

/** Stationsring: Der Rand füllt sich mit jedem geschafften Abschnitt. */
export function ring({ char, done, total, state }) {
  const r = 34;
  const full = 2 * Math.PI * r;
  const gap = total > 1 ? 5 : 0;
  const part = full / total;
  return s("svg", { viewBox: "0 0 84 84", class: `ring ${state}`, "aria-hidden": "true" },
    circle(42, 42, 40, "r-base"),
    state === "planned"
      ? circle(42, 42, r, "r-planned")
      : range(total).map((i) =>
          s("circle", {
            cx: 42, cy: 42, r, class: `r-part ${i < done ? "on" : ""}`,
            "stroke-dasharray": `${part - gap} ${full - part + gap}`,
            transform: `rotate(${-90 + (360 / total) * i + (gap / full) * 180} 42 42)`,
          })),
    circle(42, 42, 26, "r-core"),
    s("text", { x: 42, y: 43, class: "r-char", lang: "ja", "text-anchor": "middle", "dominant-baseline": "central" }, char));
}

/** Stempel, wie er an japanischen Bahnhöfen zum Sammeln ausliegt. */
export function stamp({ station, title, color, perfect }) {
  const id = `stamp${++uid}`;
  return s("svg", { viewBox: "0 0 200 200", class: "stamp", style: `--line:${color}`, role: "img", "aria-label": `Stempel: ${title}${perfect ? ", fehlerfrei" : ""}` },
    s("path", { id, d: "M100 100 m-74 0 a74 74 0 1 1 148 0", fill: "none" }),
    circle(100, 100, 95, "s-ring"), circle(100, 100, 87, "s-ring thin"), circle(100, 100, 58, "s-disc"),
    s("text", { class: "s-title" }, s("textPath", { href: `#${id}`, startOffset: "50%", "text-anchor": "middle" }, title)),
    s("text", { x: 100, y: 103, class: "s-char", lang: "ja", "text-anchor": "middle", "dominant-baseline": "central" }, station.char),
    s("text", { x: 100, y: 180, class: "s-foot", "text-anchor": "middle" }, perfect ? "★ fehlerfrei ★" : `Station ${station.id}`));
}

const ICONS = {
  line: "M12 3v18M12 7.5a0 0 0 0 1 0 0M7 5.5h10M7 12h10M7 18.5h10",
  train: "M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM4 11h16M8 18l-2 3M16 18l2 3M8 14.5h.01M16 14.5h.01M9 6.5h6",
  cards: "M8 7h11a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM4 16V5a1 1 0 0 1 1-1h11",
  stamp: "M9 11V9.5C9 8 7.5 7.5 7.5 5.5a4.5 4.5 0 0 1 9 0C16.5 7.5 15 8 15 9.5V11M5 11h14a1 1 0 0 1 1 1v4H4v-4a1 1 0 0 1 1-1ZM5 20h14",
  close: "M6 6l12 12M18 6L6 18",
  back: "M15 5l-7 7 7 7",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1Z",
  check: "M5 12.5l4.5 4.5L19 7.5",
};

export const icon = (name) => s("svg", { viewBox: "0 0 24 24", class: "icon", "aria-hidden": "true" }, s("path", { d: ICONS[name] }));

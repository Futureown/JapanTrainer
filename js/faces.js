// Die Figuren als kleine Zeichnungen.

import { s } from "./dom.js";

const p = (d, cls) => s("path", { d, class: cls });
const eye = (cx, cy = 37, r = 2.6) => s("ellipse", { cx, cy, rx: r * 0.8, ry: r * 1.25, class: "f-ink" });

const DRAW = {
  yuki: () => [
    p("M13 60 C9 34 12 11 32 11 C52 11 55 34 51 60 Z", "f-hair"),
    p("M19 30 C19 49 26 55 32 55 C38 55 45 49 45 30 C45 20 19 20 19 30 Z", "f-skin"),
    p("M17 34 C18 21 25 17 32 17 C40 17 46 21 47 34 C42 31 40 27 39 23 C35 29 25 31 17 34 Z", "f-hair"),
    eye(26), eye(38),
    p("M29.5 46 Q32 48.5 34.5 46", "f-line"),
  ],
  haru: () => [
    p("M19 30 C19 49 26 55 32 55 C38 55 45 49 45 30 C45 20 19 20 19 30 Z", "f-skin"),
    p("M15 36 C10 18 22 9 33 10 C46 10 53 21 49 36 C47 32 46 29 44 27 C40 29 36 28 33 25 C29 29 22 29 20 28 C18 30 17 33 15 36 Z", "f-hair"),
    p("M23.5 37 Q26 34 28.5 37 M35.5 37 Q38 34 40.5 37", "f-line"),
    p("M27.5 44 Q32 50 36.5 44", "f-line"),
  ],
  "yuki-froh": () => [
    p("M13 60 C9 34 12 11 32 11 C52 11 55 34 51 60 Z", "f-hair"),
    p("M19 30 C19 49 26 55 32 55 C38 55 45 49 45 30 C45 20 19 20 19 30 Z", "f-skin"),
    p("M17 34 C18 21 25 17 32 17 C40 17 46 21 47 34 C42 31 40 27 39 23 C35 29 25 31 17 34 Z", "f-hair"),
    p("M23.5 38 Q26 34.5 28.5 38 M35.5 38 Q38 34.5 40.5 38", "f-line"),
    p("M27.5 44 H36.5 Q35.5 50.5 32 50.5 Q28.5 50.5 27.5 44 Z", "f-mouth"),
  ],
  "ren-baff": () => [
    p("M19 30 C19 49 26 55 32 55 C38 55 45 49 45 30 C45 20 19 20 19 30 Z", "f-skin"),
    p("M15 38 L11 25 L18 24 L15 13 L25 16 L29 6 L36 15 L46 9 L46 20 L55 21 L49 38 L45 28 L39 30 L36 24 L30 31 L26 25 L20 30 Z", "f-hair"),
    s("circle", { cx: 26, cy: 38, r: 3.6, class: "f-white" }), s("circle", { cx: 38, cy: 38, r: 3.6, class: "f-white" }),
    eye(26, 38, 1.1), eye(38, 38, 1.1),
    s("ellipse", { cx: 32, cy: 48.5, rx: 2.8, ry: 3.6, class: "f-mouth" }),
  ],
  "haru-ernst": () => [
    p("M19 30 C19 49 26 55 32 55 C38 55 45 49 45 30 C45 20 19 20 19 30 Z", "f-skin"),
    p("M15 36 C10 18 22 9 33 10 C46 10 53 21 49 36 C47 32 46 29 44 27 C40 29 36 28 33 25 C29 29 22 29 20 28 C18 30 17 33 15 36 Z", "f-hair"),
    eye(26, 38, 2.4), eye(38, 38, 2.4),
    p("M22.5 33.5 L29 34.8 M41.5 33.5 L35 34.8", "f-line"),
    p("M28.5 47 H35.5", "f-line"),
  ],
  neko: () => [
    p("M12 34 L13 12 L25 21 C29 19.5 35 19.5 39 21 L51 12 L52 34 C53 48 43 55 32 55 C21 55 11 48 12 34 Z", "f-hair"),
    eye(23, 35, 2.8), eye(41, 35, 2.8),
    p("M27 43 Q29.5 46.5 32 43 Q34.5 46.5 37 43 M6 39 L17 40 M6 46 L17 44 M58 39 L47 40 M58 46 L47 44", "f-line"),
  ],
  ren: () => [
    p("M19 30 C19 49 26 55 32 55 C38 55 45 49 45 30 C45 20 19 20 19 30 Z", "f-skin"),
    p("M15 38 L11 25 L18 24 L15 13 L25 16 L29 6 L36 15 L46 9 L46 20 L55 21 L49 38 L45 28 L39 30 L36 24 L30 31 L26 25 L20 30 Z", "f-hair"),
    eye(26, 38, 2.2), eye(38, 38, 2.2),
    p("M22 32.5 L29 35 M42 32.5 L35 35", "f-line"),
    p("M28 47 L36 45.5", "f-line"),
  ],
  sensei: () => [
    p("M19 30 C19 49 26 55 32 55 C38 55 45 49 45 30 C45 20 19 20 19 30 Z", "f-skin"),
    p("M16 35 C14 17 23 11 33 11 C44 11 51 18 48 35 C46 31 46 27 43 24 C35 26 27 23 23 20 C20 25 18 30 16 35 Z", "f-hair"),
    s("rect", { x: 20.5, y: 33, width: 10, height: 7.5, rx: 2, class: "f-glass" }),
    s("rect", { x: 33.5, y: 33, width: 10, height: 7.5, rx: 2, class: "f-glass" }),
    p("M30.5 36 H33.5", "f-line"),
    eye(25.5, 36.8, 1.7), eye(38.5, 36.8, 1.7),
    p("M28.5 47 H35.5", "f-line"),
  ],
};

/** mood: anderer Gesichtsausdruck, zum Beispiel "ernst". place: x, y, width, height innerhalb eines Bildes. */
export const face = (who, mood, place = {}) =>
  s("svg", { viewBox: "0 0 64 64", class: `face who-${who}`, "aria-hidden": "true", ...place }, DRAW[mood ? `${who}-${mood}` : who]());

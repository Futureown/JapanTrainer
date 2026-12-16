// Der Fahrplan: JLPT-Stufen, Kapitel und Stationen. Eine Station ist eine Lektion.
// Gebaut ist eine Station, sobald es in `days` einen Eintrag mit derselben Nummer gibt.

import day1 from "./day01.js";
import day2 from "./day02.js";
import day3 from "./day03.js";

export const days = [day1, day2, day3];

// Wörter und Kanji sind übliche Schätzungen, jeweils insgesamt bis zu dieser Stufe.
// Offizielle Listen veröffentlicht der JLPT seit 2010 nicht mehr.
export const levels = [
  { id: "N5", words: 800, kanji: 100, can: "Einfache Sätze lesen und langsam gesprochenen Alltag verstehen." },
  { id: "N4", words: 1500, kanji: 300, can: "Vertraute Alltagsthemen lesen und einfachen Gesprächen folgen." },
  { id: "N3", words: 3700, kanji: 650, can: "Alltag in fast normalem Tempo verstehen. Vieles im Anime wird klar." },
  { id: "N2", words: 6000, kanji: 1000, can: "Artikel lesen und Gesprächen in natürlichem Tempo folgen." },
  { id: "N1", words: 10000, kanji: 2000, can: "Komplexe Texte verstehen und auch zwischen den Zeilen lesen." },
];

// char: was im Stationsring steht. topic: worum es geht.
export const chapters = [
  {
    id: 1, color: "#d63a24", title: "Wer spricht da?",
    goal: "Die ersten 25 Zeichen und was ein „Ich“ über eine Figur verrät.",
    stations: [
      { id: 1, char: "あ", title: "Wer ist da?" },
      { id: 2, char: "か", title: "Plötzlich 俺" },
      { id: 3, char: "さ", title: "Ausrufe" },
      { id: 4, char: "た", title: "Staunen und Zweifeln" },
      { id: 5, char: "な", title: "Satzenden ね und よ" },
    ],
  },
  {
    id: 2, color: "#0a72b8", title: "Zwischen den Zeilen",
    goal: "Alle 46 Hiragana und die ersten Verben.",
    stations: [
      { id: 6, char: "は", title: "Satzenden な und ぞ" },
      { id: 7, char: "♪", title: "Alles nur per Gehör" },
      { id: 8, char: "ま", title: "Erste Verben" },
      { id: 9, char: "や", title: "Verneinen" },
      { id: 10, char: "ら", title: "„Lass uns …“" },
    ],
  },
  {
    id: 3, color: "#7a46b0", title: "Schnell gesprochen",
    goal: "Verkürzungen verstehen und eine Szene ohne Untertitel hören.",
    stations: [
      { id: 11, char: "が", title: "Verkürzungen" },
      { id: 12, char: "ぱ", title: "Schnelles Reden" },
      { id: 13, char: "文", title: "Höflich, locker, grob" },
      { id: 14, char: "終", title: "Szene ohne Untertitel" },
    ],
  },
];

// Noch ohne einzelne Stationen geplant.
export const later = [
  { id: 4, title: "Katakana I", goal: "Namen und Fremdwörter lesen" },
  { id: 5, title: "Katakana II", goal: "Speisekarten und Manga-Geräusche lesen" },
  { id: 6, title: "Die ersten Kanji", goal: "Menschen, Tage und Zahlen: 人, 日, 一" },
  { id: 7, title: "Wer tut was?", goal: "Die Partikel は, が, を, に und で" },
  { id: 8, title: "Verben im Alltag", goal: "Höfliche Formen, Vergangenheit, Verneinung" },
  { id: 9, title: "Wie ist es?", goal: "Eigenschaften beschreiben und vergleichen" },
  { id: 10, title: "Wann und wo?", goal: "Uhrzeit, Orte, あります und います" },
  { id: 11, title: "Bitten und verbinden", goal: "Die て-Form, der Schlüssel zu langen Sätzen" },
  { id: 12, title: "N5-Abschlussfahrt", goal: "Lesen und Hören im Stil der Prüfung" },
];

export const chapterOf = (stationId) => chapters.find((c) => c.stations.some((s) => s.id === stationId));
export const stationInfo = (stationId) => chapterOf(stationId)?.stations.find((s) => s.id === stationId);
export const dayOf = (stationId) => days.find((d) => d.id === stationId);

/** Die 46 Grundzeichen in der üblichen Reihenfolge. Leere Felder gibt es auch in echten Tafeln. */
export const hiragana = ["あいうえお", "かきくけこ", "さしすせそ", "たちつてと", "なにぬねの", "はひふへほ", "まみむめも", "や　ゆ　よ", "らりるれろ", "わ　　　を", "ん　　　　"];

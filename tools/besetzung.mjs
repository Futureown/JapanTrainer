// Wer spricht wen, und wie wird betont?

export const voices = {
  // Lernstimme für Zeichen und Wörter. Gewählt, weil ihre fünf Vokale am klarsten getrennt sind:
  // Das う von 九州そら lag mit rund 2070 Hz (F2) so hell, dass es fast wie い klang, hier sind es rund 1650 Hz.
  wort: { name: "冥鳴ひまり", style: "ノーマル", speed: 0.9, single: 0.3 },
  yuki: { name: "春日部つむぎ", style: "ノーマル" },
  haru: { name: "白上虎太郎", style: "ふつう", speed: 0.95 },
  ren: {
    name: "玄野武宏", style: "ノーマル",
    lines: { "おい！レンだ！": { style: "ツンギレ" }, "おい！": { style: "ツンギレ" } },
  },
  sensei: { name: "九州そら", style: "ノーマル", speed: 0.92 },
};

// Betonung nach Tokioter Standard, je Wortgruppe: die Silbe, nach der die Stimme fällt.
// Ist sie so hoch wie die Zahl der Silben, fällt die Stimme innerhalb der Gruppe nicht.
export const accents = {
  "いえ": [2],
  "うえ": [2],
  "だれ？": [1],
  "俺って、だれ？": [4, 1],
  "もう！だれ？": [1, 1],
};

// Wer spricht wen, und wie wird betont?

export const voices = {
  // Lernstimme für Zeichen und Wörter: klar, nicht gehaucht, alle fünf Vokale gut getrennt.
  // takt: Länge einer Silbe in Sekunden, damit いえ und いいえ sich genau um einen Schlag unterscheiden.
  wort: { name: "栗田まろん", style: "ノーマル", speed: 0.9, takt: 0.17 },
  yuki: { name: "春日部つむぎ", style: "ノーマル" },
  haru: {
    name: "白上虎太郎", style: "ふつう", speed: 0.95,
    lines: {
      "ぼ、僕？怖くないよ。": { style: "びくびく" },
      // Der ernste Haru: tiefer und ruhiger.
      "俺の後ろに！": { pitch: -0.07, speed: 1 },
      "俺が行く。": { pitch: -0.08, speed: 0.9 },
    },
  },
  ren: {
    name: "玄野武宏", style: "ノーマル",
    lines: { "おい！レンだ！": { style: "ツンギレ" }, "おい！": { style: "ツンギレ" }, "はあ！？": { style: "ツンギレ" } },
  },
  neko: { name: "春日部つむぎ", style: "ノーマル", pitch: 0.12 },
  sensei: { name: "青山龍星", style: "ノーマル", speed: 0.95 },
};

// Betonung nach Tokioter Standard, je Wortgruppe: die Silbe, nach der die Stimme fällt.
// Ist sie so hoch wie die Zahl der Silben, fällt die Stimme innerhalb der Gruppe nicht.
export const accents = {
  "いえ": [2],
  "うえ": [2],
  "だれ？": [1],
  "俺って、だれ？": [4, 1],
  "もう！だれ？": [1, 1],
  "そう": [1],
  "そう。猫の役で。": [1, 1, 2],
  "まさか、俺も出てる？": [1, 3, 1],
};

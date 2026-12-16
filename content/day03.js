// Station 3: さしすせそ und Ausrufe, die wörtlich übersetzt in die Irre führen.
// Schreibweise siehe day01.js.

export default {
  id: 3,
  title: "Ausrufe",
  lead: "うそ！ heißt wörtlich „Lüge!“, und trotzdem hat niemand gelogen. Hier lernst du, was Ausrufe wirklich sagen.",
  cover: { text: "うそ！", faces: [["yuki", "froh"], ["haru"], ["ren", "baff"]] },

  steps: {
    wiederholen: { what: "Zeichen und Wörter der letzten Stationen", min: 3 },
    schrift: { what: "さ し す せ そ lesen und schreiben", min: 5 },
    woerter: { what: "Sechs Wörter, eines davon für große Gefühle", min: 4 },
    szene: { what: "Yuki kommt zu spät und hat Neuigkeiten", min: 4 },
    sprechen: { what: "Aufnehmen und vergleichen", min: 2 },
    quiz: { what: "Sechs Fragen zur Absicht", min: 2 },
  },

  characters: {
    yuki: { name: "Yuki" },
    haru: { name: "Haru" },
    ren: { name: "Ren" },
  },

  kana: [
    {
      char: "さ", romaji: "sa",
      sound: "Scharfes s wie in „Tasse“, dann ein kurzes a. Nie summend wie in „Sonne“.",
      hook: "Sieht aus wie き, nur mit einem Querstrich: „Sag mal, da fehlt doch einer!“",
      note: "Gedruckt hängt der Bogen unten oft am schrägen Strich. Von Hand sind es drei getrennte Striche.",
      strokes: [
        "M18 34 C42 34 66 31 87 25",
        "M49 12 C54 28 65 47 84 65",
        "M29 63 C18 76 28 92 54 92 C66 92 75 91 82 88",
      ],
    },
    {
      char: "し", romaji: "shi",
      sound: "Zwischen „schi“ und dem ch in „ich“. Zieh die Lippen leicht breit, statt sie zu spitzen.",
      hook: "Ein Angelhaken. Beim Auswerfen macht die Schnur: „Schiii!“",
      strokes: ["M31 14 C30 32 30 48 30 66 C30 84 38 92 54 92 C76 92 87 76 92 58"],
    },
    {
      char: "す", romaji: "su",
      sound: "Scharfes s mit entspanntem u. Am Satzende hört man das u fast nicht, deshalb klingt です wie „dess“.",
      hook: "Eine Achterbahn mit Looping: „Ssssuuu!“",
      strokes: [
        "M13 27 C40 25 68 25 94 25",
        "M63 11 C63 28 63 40 63 52 C63 64 56 70 47 70 C37 70 31 64 31 56 C31 47 38 42 46 42 C58 42 67 52 67 66 C67 80 54 90 37 93",
      ],
    },
    {
      char: "せ", romaji: "se",
      sound: "Scharfes s und offenes e wie in „Messer“.",
      hook: "Ein Sessel von der Seite: Lehne, Sitzfläche und rechts die Armlehne.",
      strokes: [
        "M12 40 C40 38 68 37 97 36",
        "M76 15 C76 30 76 42 75 54 C74 68 66 71 53 62",
        "M32 16 C32 35 32 54 33 70 C34 84 40 90 56 90 C68 90 78 89 88 87",
      ],
    },
    {
      char: "そ", romaji: "so",
      sound: "Scharfes s und offenes o wie in „Schlosser“.",
      hook: "Zickzack wie eine Naht. „Nähen“ heißt auf Englisch sew, und das klingt wie „so“.",
      note: "Manche schreiben das Zeichen mit zwei getrennten Strichen. Beides ist richtig.",
      strokes: ["M29 17 C45 17 60 17 76 16 C60 30 36 44 14 54 C40 50 68 48 95 47 C66 50 47 60 46 74 C46 87 60 92 80 91"],
    },
  ],

  words: [
    {
      jlpt: "N4", jp: "うそ", say: "うそ！", romaji: "uso", core: "Echt jetzt?!",
      literal: "Lüge",
      meant: "Als Ausruf fast immer „Echt jetzt?!“ oder „Nicht dein Ernst!“. Es zeigt Staunen und ist kein Vorwurf.",
      anime: "Ob Liebesgeständnis oder Monster vor der Tür: うそ… kommt zuerst.",
      real: "Unter Freunden völlig normal. Zu Vorgesetzten sagst du lieber 本当ですか.",
    },
    {
      jlpt: "N5", jp: "すき", say: "好き", romaji: "suki", core: "mögen, lieben",
      literal: "gemocht",
      meant: "Von „ich mag Nudeln“ bis „ich liebe dich“. Was davon gemeint ist, zeigt nur die Situation.",
      anime: "好きです ist das klassische Liebesgeständnis, gern nach der Schule auf dem Dach.",
      real: "愛してる sagen Japaner im Alltag kaum. 好き ist schon sehr direkt. Das u hört man fast nicht: „s'ki“.",
    },
    {
      jlpt: "N5", jp: "おそい", say: "遅い！", romaji: "osoi", core: "zu spät, langsam",
      literal: "spät, langsam",
      meant: "Als Ausruf: „Wo bleibst du denn!“ Im Kampf: „Du bist zu langsam!“",
      anime: "Der Gegner ist plötzlich hinter dir und sagt: 遅い.",
      real: "Nur zu Leuten, mit denen du vertraut bist. Sonst klingt es nach Standpauke.",
    },
    {
      jlpt: "N5", jp: "そう", say: "そう", romaji: "sō", core: "so, genau",
      literal: "so",
      meant: "„Genau.“ Mit steigender Stimme „Ach ja?“ und lang gezogen „Hm, verstehe …“. Wie bei こうこう macht う das o nur lang.",
      anime: "Ein kühles そう… ohne alles Weitere heißt oft: Das Gespräch ist beendet.",
      real: "そうですね ist der höfliche Allrounder für „Ja, stimmt“.",
    },
    {
      jlpt: "N5", jp: "すこし", say: "少し", romaji: "sukoshi", core: "ein bisschen",
      literal: "wenig",
      meant: "Eine kleine Menge oder ein Weilchen.",
      anime: "少し黙って heißt „Sei mal kurz still“. Das „kurz“ macht es nur scheinbar freundlich.",
      real: "Fragt dich jemand, ob du Japanisch kannst: 少し. Bescheiden und völlig richtig.",
    },
    {
      jlpt: "N4", jp: "せかい", say: "世界", romaji: "sekai", core: "Welt",
      literal: "Welt",
      meant: "Die ganze Welt, aber auch eine Welt für sich, etwa die Welt des Sports.",
      anime: "異世界, „andere Welt“, ist ein eigenes Genre: Jemand landet plötzlich in einer Fantasiewelt.",
      real: "Begegnet dir auch in Nachrichten und Werbung ständig, meist als Kanji 世界.",
    },
  ],

  minimalPair: {
    heading: "Mögen oder Sitzplatz?",
    intro: "In すき ist das u fast stumm: „s'ki“. In せき hörst du ein klares e.",
    a: { jp: "すき", say: "好き", de: "mögen" },
    b: { jp: "せき", say: "席", de: "Sitzplatz" },
  },

  scene: {
    title: "Viel zu spät",
    place: "Morgens am Bahnsteig. Haru und Ren warten auf Yuki. Der Zug ist gerade ohne sie abgefahren.",
    ask: "Hör nur zu. Achte auf Rens Ausruf in der Mitte: Klingt er wütend, oder ist es etwas anderes?",
    panels: [
      {
        sfx: "ガタンゴトン", sfxDe: "ratter (Zug)", sound: "train",
        lines: [
          {
            who: "ren", jp: "おそい！", say: "遅い！", romaji: "osoi!",
            literal: "Spät!",
            meant: "„Wo bleibt sie denn!“ Wer zu spät ist, muss Ren nicht sagen. Das wissen beide.",
            anime: "Ein einziges Eigenschaftswort als ganzer Satz: Damit klingt eine Figur knapp und ungeduldig.",
            real: "So schimpft man nur unter Freunden oder in der Familie.",
          },
          {
            who: "haru", jp: "まあまあ。", say: "まあまあ。", romaji: "mā mā.",
            literal: "Nun, nun.",
            meant: "„Ach komm, reg dich nicht auf.“ Haru legt ihm damit sozusagen die Hand auf die Schulter.",
            anime: "Dazu gehört fast immer die beschwichtigende Geste mit beiden Händen.",
            real: "Vorsicht: Auf „Wie war's?“ heißt まあまあ „geht so“. Das ist ein anderer Sinn.",
          },
          {
            who: "yuki", jp: "ごめん！{寝坊|ねぼう}した！", say: "ごめん！寝坊した！", romaji: "gomen! nebō shita!",
            literal: "Entschuldigung! Verschlafen-gemacht!",
            meant: "„Sorry! Ich hab verschlafen!“ Ohne „ich“, denn wer sonst?",
            anime: "Mit Toast im Mund zum Bahnhof rennen gehört zu den ältesten Anime-Klischees.",
            real: "ごめん ist für Freunde. Im Job sagst du すみません oder 申し訳ありません.",
          },
        ],
      },
      {
        sfx: "ジャーン", sfxDe: "tadaa!", sound: "tadaa", loud: true,
        lines: [
          {
            who: "yuki", mood: "froh", jp: "ねえ、{見|み}て！{私|わたし}の{漫画|まんが}、{入賞|にゅうしょう}した！", say: "ねえ、見て！私の漫画、入賞した！", romaji: "nē, mite! watashi no manga, nyūshō shita!",
            literal: "Hey, guck! Mein Manga, Preis-gemacht!",
            meant: "„Hey, schaut mal! Mein Manga hat einen Preis gewonnen!“",
            anime: "ねえ holt sich Aufmerksamkeit, aber weich. Rens おい wäre die grobe Variante.",
            real: "Hier sagt Yuki 私 im lockeren Gespräch. Da klingt es tatsächlich eher weiblich.",
          },
          {
            who: "ren", mood: "baff", jp: "うそ！", say: "うそ！", romaji: "uso!",
            literal: "Lüge!",
            meant: "„Echt jetzt?!“ Ren glaubt ihr sofort. Er ist einfach platt.",
            anime: "Untertitel schreiben hier mal „Was?!“, mal „Unmöglich!“. Gesagt wird dasselbe Wort.",
            real: "Wer sich nach einem うそ！ verteidigt, hat es wörtlich genommen. Freu dich lieber mit.",
          },
          {
            who: "haru", jp: "え、すごい！", say: "え、すごい！", romaji: "e, sugoi!",
            literal: "Eh, gewaltig!",
            meant: "„Wow, toll!“ Ehrliche Bewunderung.",
            anime: "すごい beschreibt alles Überwältigende, auch einen furchtbaren Sturm. Hier ist es reines Lob.",
            real: "Das Lob für jede Gelegenheit. Höflich: すごいですね.",
          },
          {
            who: "ren", mood: "baff", jp: "まさか、{俺|おれ}も{出|で}てる？", say: "まさか、俺も出てる？", romaji: "masaka, ore mo deteru?",
            literal: "Nie-im-Leben, ich auch erscheine?",
            meant: "„Sag bloß … komme ich da etwa auch vor?“ まさか verrät: Er ahnt es schon und hofft, dass es nicht stimmt.",
            anime: "まさか… ist der Moment, in dem eine Figur die Wahrheit begreift.",
            real: "出てる ist die verkürzte Form von 出ている. Solche Verkürzungen kommen an Station 11.",
          },
        ],
      },
      {
        sfx: "ニヤリ", sfxDe: "grins", sound: "silence",
        lines: [
          {
            who: "yuki", mood: "froh", jp: "そう。{猫|ねこ}の{役|やく}で。", say: "そう。猫の役で。", romaji: "sō. neko no yaku de.",
            literal: "So. Katze-von Rolle-als.",
            meant: "„Genau. Als Katze.“ Da ist sie wieder, die Katze aus dem alten Schulhaus.",
            anime: "ニヤリ ist kein Geräusch, sondern ein Grinsen. Im Japanischen gibt es auch für Stummes ein Lautwort.",
            real: "Ein einzelnes そう bestätigt, was der andere vermutet hat.",
          },
          {
            who: "ren", jp: "はあ！？", say: "はあ！？", romaji: "hā!?",
            literal: "Haa!?",
            meant: "„Das ist nicht dein Ernst!“ Jetzt ist Ren wirklich empört, zumindest ein bisschen.",
            anime: "はあ？ mit hochgezogener Augenbraue ist eine Kampfansage.",
            real: "Zu Fremden ist es sehr unhöflich. Auch ein deutsches „Hä?“ kann aus Versehen so ankommen.",
          },
          {
            who: "haru", jp: "いいなあ。", say: "いいなあ。", romaji: "ii nā.",
            literal: "Gut, ach.",
            meant: "„Oh, das hätte ich auch gern.“ Haru beneidet Ren um die Katzenrolle.",
            anime: "Das lang gezogene なあ ist ein Seufzer, den man halb zu sich selbst sagt.",
            real: "Erzählt dir jemand vom Urlaub, ist いいなあ die perfekte Antwort. Es ist freundlicher Neid.",
          },
        ],
      },
    ],
    insight: {
      title: "Drei Mal „Was?!“",
      rows: [
        { who: "ren", mood: "baff", jp: "うそ！", say: "うそ！", hears: "Das haut mich um." },
        { who: "ren", mood: "baff", jp: "まさか、{俺|おれ}も…？", say: "まさか、俺も出てる？", hears: "Ich ahne etwas und will es nicht wahrhaben." },
        { who: "ren", jp: "はあ！？", say: "はあ！？", hears: "Das kannst du nicht machen!" },
      ],
      note: "In Untertiteln steht für alle drei gern „Was?!“. Am Wort hörst du, ob jemand staunt, etwas ahnt oder sich ärgert.",
    },
  },

  shadow: [
    {
      who: "ren", jp: "おそい！", say: "遅い！", romaji: "osoi!", de: "Wo bleibt sie denn!",
      listen: "Das s ist scharf wie in „Tasse“. Ein summendes deutsches s fällt hier sofort auf.",
    },
    {
      who: "ren", mood: "baff", jp: "うそ！", say: "うそ！", romaji: "uso!", de: "Echt jetzt?!",
      listen: "Das u ist hoch, das so fällt ab. Die Lippen bleiben beim u entspannt.",
    },
    {
      who: "haru", jp: "え、すごい！", say: "え、すごい！", romaji: "e, sugoi!", de: "Wow, toll!",
      listen: "Die Stimme steigt bis „go“ und fällt danach: su-GO-i.",
    },
    {
      who: "haru", jp: "いいなあ。", say: "いいなあ。", romaji: "ii nā.", de: "Das hätte ich auch gern.",
      listen: "Ein langes i, dann ein langes, weiches a. Wie ein kleiner Seufzer.",
    },
  ],

  quiz: [
    {
      jp: "うそ！", say: "うそ！", who: "ren", mood: "baff",
      q: "Yuki erzählt von ihrem Preis, und Ren ruft das. Was will er sagen?",
      options: ["Dass sie lügt", "Dass er total überrascht ist", "Dass er ihr nicht glaubt"],
      right: 1,
      why: "Als Ausruf drückt うそ Staunen aus. Wörtlich heißt es „Lüge“, aber niemand fühlt sich beschuldigt.",
    },
    {
      jp: "いいなあ。", say: "いいなあ。", who: "haru",
      q: "Eine Freundin zeigt dir Fotos aus Okinawa. Du sagst das. Was hört sie?",
      options: ["Die Fotos sind gut gemacht", "Das interessiert mich nicht", "Da wäre ich auch gern"],
      right: 2,
      why: "いい heißt „gut“, aber mit dem Seufzer なあ wird daraus freundlicher Neid.",
    },
    {
      q: "Deine Chefin kommt zehn Minuten zu spät. Kannst du 遅い！ sagen?",
      options: ["Ja, es stimmt ja", "Nein, das klingt nach Standpauke", "Ja, wenn du です anhängst"],
      right: 1,
      why: "Auch 遅いです bleibt ein Vorwurf. Am besten erwähnst du die Verspätung gar nicht.",
    },
    {
      jp: "{好|す}きです。", say: "好きです。", who: "haru",
      q: "Nach der Schule auf dem Dach, jemand wird rot und sagt nur das. Was ist passiert?",
      options: ["Ein Liebesgeständnis", "Ein Lob für die Aussicht", "Eine höfliche Verabschiedung"],
      right: 0,
      why: "„Ich“ und „dich“ fehlen, und trotzdem ist alles klar. Genau deshalb wirkt der Satz so stark.",
    },
    {
      q: "Worin unterscheidet sich まさか von うそ？",
      options: ["まさか ist höflicher", "うそ sagen nur Kinder", "Bei まさか ahnt man schon etwas"],
      right: 2,
      why: "うそ ist der spontane Schreck. まさか kommt, wenn sich im Kopf gerade ein Verdacht zusammensetzt.",
    },
    {
      hidden: true, jp: "すき", say: "好き",
      q: "Nur hören: Welches Wort ist das?",
      options: ["すき (mögen)", "せき (Sitzplatz)", "すこし (ein bisschen)"],
      right: 0,
      why: "Zwischen s und k ist das u fast stumm. Deshalb klingt es wie „s'ki“.",
    },
  ],

  can: [
    "Du liest 15 Zeichen, von あ bis そ.",
    "Du hörst, ob うそ, まさか oder はあ Staunen, Ahnung oder Ärger ist.",
    "Du weißt, dass いいなあ freundlicher Neid ist und kein Lob.",
  ],
  tonight: "Schau fünf Minuten Anime und warte auf ein うそ！ oder まさか. Was steht dann im Untertitel?",
};

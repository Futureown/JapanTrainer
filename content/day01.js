// Tag 1: あいうえお und drei Arten, "Ich bin's" zu sagen.
//
// Schreibweise für japanischen Text:
//   {俺|おれ}  = Kanji mit Lesehilfe darüber
//   say        = das, was die Stimme vorliest (ohne Lesehilfe)
//   who        = Figur, bestimmt Farbe und Stimmlage

export default {
  id: 1,
  title: "Wer ist da?",
  lead: "Fünf Zeichen lesen und hören, was drei Figuren über sich verraten, wenn sie nur „Ich bin's“ sagen.",
  cover: { text: "だれ？", faces: [["haru"], ["ren"], ["sensei"]] },

  steps: {
    schrift: { what: "あ い う え お lesen und schreiben", min: 6 },
    woerter: { what: "Fünf Wörter aus diesen Zeichen", min: 4 },
    szene: { what: "Drei Leute vor der Tür", min: 5 },
    sprechen: { what: "Aufnehmen und vergleichen", min: 3 },
    quiz: { what: "Sechs Fragen zur Absicht", min: 2 },
  },

  characters: {
    yuki: { name: "Yuki", jp: "ユキ", note: "sitzt abends noch im Clubraum" },
    haru: { name: "Haru", jp: "ハル", note: "Mitschüler, freundlich" },
    ren: { name: "Ren", jp: "レン", note: "Mitschüler, selbstbewusst" },
    sensei: { name: "Lehrer", jp: "{先生|せんせい}", note: "betreut den Club" },
  },

  // Striche sind Mittellinien in einem Feld von 109 x 109.
  kana: [
    {
      char: "あ", romaji: "a",
      sound: "Wie das a in „Mann“: kurz und offen.",
      hook: "A wie Anker: Querstange, Schaft, und ein Seil, das sich unten herumwickelt.",
      strokes: [
        "M19 25 C41 26 62 25 84 21",
        "M43 10 C41 35 40 64 50 87",
        "M67 37 C62 58 45 90 25 90 C8 88 14 60 36 50 C58 40 90 44 92 66 C92 84 76 92 58 94",
      ],
    },
    {
      char: "い", romaji: "i",
      sound: "Wie das i in „Kino“. Die Lippen bleiben entspannt.",
      hook: "Zwei Striche wie die beiden i in いい, das schon ein ganzes Wort ist.",
      strokes: [
        "M18 20 C17 44 20 66 27 80 C34 93 46 88 50 64",
        "M75 26 C86 40 92 58 93 77",
      ],
    },
    {
      char: "う", romaji: "u",
      sound: "Sprich ein deutsches u und entspann dabei die Lippen. Es klingt dadurch heller, ein wenig Richtung ü, aber nie wie i.",
      hook: "Ein U, das auf die Seite gekippt ist und einen kleinen Hut trägt.",
      strokes: [
        "M31 14 C45 18 60 20 76 19",
        "M21 46 C46 40 84 28 85 57 C85 80 64 91 38 93",
      ],
    },
    {
      char: "え", romaji: "e",
      sound: "Wie das e in „Bett“: kurz und offen, nie wie in „See“.",
      hook: "Jemand mit Hut macht einen Ausfallschritt: „E-Eh? Warte!“",
      strokes: [
        "M33 13 C46 17 60 19 74 19",
        "M23 39 C42 39 58 37 74 36 C56 54 36 72 17 91 C32 76 46 64 56 65 C68 66 60 84 68 89 C76 93 88 92 97 87",
      ],
    },
    {
      char: "お", romaji: "o",
      sound: "Wie das o in „Sonne“: kurz und offen.",
      hook: "Golf: Fahne, Grün, und der Ball liegt rechts daneben. „Oh, knapp!“",
      strokes: [
        "M16 32 C32 32 48 31 63 28",
        "M40 11 C39 32 39 54 39 74 C39 88 36 93 29 91 C15 88 10 77 21 66 C34 54 62 48 78 55 C94 63 94 84 76 90 C70 92 64 92 59 89",
        "M75 19 C83 24 90 31 96 38",
      ],
    },
  ],

  words: [
    {
      jlpt: "N5", jp: "いい", say: "いい", romaji: "ii", core: "gut",
      literal: "gut",
      meant: "Je nach Lage „gut“, „okay, mach“ oder „nein danke“. もういい heißt „Schluss jetzt, mir reicht's“.",
      anime: "もういい！ fällt oft mitten im Streit, kurz bevor jemand geht.",
      real: "Bietet dir jemand Tee an und du sagst いいです, versteht man meist „nein danke“. Für „ja, gern“ nimmst du お願いします.",
    },
    {
      jlpt: "N5", jp: "いいえ", say: "いいえ", romaji: "iie", core: "nein",
      literal: "nein",
      meant: "Ein klares, förmliches Nein. Nach einem Dank bedeutet es „nicht der Rede wert“.",
      anime: "Sagen eher höfliche oder ältere Figuren. Freunde untereinander sagen ううん oder いや.",
      real: "Ein direktes いいえ klingt schnell schroff. Meist lehnt man indirekt ab. Das lernst du an Station 12.",
    },
    {
      jlpt: "N5", jp: "いえ", say: "いえ", romaji: "ie", core: "Haus",
      literal: "Haus, Zuhause",
      meant: "Das Gebäude, und je nach Satz auch das Zuhause oder die Familie.",
      anime: "In Geschichten über alte Familien steht 家 oft für das ganze Geschlecht samt Ehre und Pflichten.",
      real: "Achte auf die Länge: いえ ist kurz, いいえ hat ein langes i. Ein i mehr, und aus „Haus“ wird „nein“.",
    },
    {
      jlpt: "N5", jp: "うえ", say: "うえ", romaji: "ue", core: "oben",
      literal: "oben, über",
      meant: "Die Richtung nach oben, aber auch jemand, der im Rang über dir steht.",
      anime: "上だ！ ruft jemand, wenn der Angriff von oben kommt.",
      real: "Auf Schildern und in Aufzügen siehst du dafür das Kanji 上.",
    },
    {
      jlpt: "Umgangssprache", jp: "おい", say: "おい！", romaji: "oi", core: "hey!",
      literal: "hey",
      meant: "„Hey, du!“ Es fordert Aufmerksamkeit ein und klingt fast immer etwas grob.",
      anime: "Hörst du ständig, vor allem von Figuren wie Ren.",
      real: "Nur unter engen Freunden. Fremde sprichst du mit すみません an.",
    },
  ],

  minimalPair: {
    heading: "Haus oder nein?",
    intro: "Der einzige Unterschied ist die Länge. Jedes Zeichen dauert einen Schlag.",
    a: { jp: "いえ", say: "いえ", de: "Haus" },
    b: { jp: "いいえ", say: "いいえ", de: "nein" },
  },

  scene: {
    title: "Drei Mal klopfen",
    hideNames: true, // beim ersten Hören steht vor der Tür nur „?“
    place: "Abends im Clubraum. Yuki ist allein. Es klopft.",
    ask: "Hör nur zu. Du musst nichts verstehen. Frag dich: Wie unterschiedlich klingen die drei, die vor der Tür stehen?",
    panels: [
      {
        sfx: "コンコン", sfxDe: "klopf, klopf", sound: "soft",
        lines: [
          {
            who: "yuki", jp: "だれ？", say: "だれ？", romaji: "dare?",
            literal: "Wer?",
            meant: "„Wer ist da?“, so wie man es fragt, wenn man einen Freund erwartet.",
            anime: "Das nackte だれ？ ist locker, bei Anspannung auch barsch.",
            real: "An der Tür zu Fremden sagt man はい？ oder どちら様ですか.",
          },
          {
            who: "haru", jp: "{僕|ぼく}だよ。ハルだよ。", say: "僕だよ。ハルだよ。", romaji: "boku da yo. haru da yo.",
            literal: "Ich bin-es, weißt du. Haru bin-es, weißt du.",
            meant: "„Ich bin's, Haru.“ Warm und zugewandt. よ reicht Yuki die Information hinüber: damit du es weißt.",
            anime: "僕 macht eine Figur sanft, höflich oder jungenhaft.",
            real: "Vor allem Jungen und Männer sagen 僕. Es passt auch, wenn man nicht ganz förmlich sein muss.",
          },
          {
            who: "yuki", jp: "あ、ハル。いいよ。", say: "あ、ハル。いいよ。", romaji: "a, haru. ii yo.",
            literal: "Ah, Haru. Gut, weißt du.",
            meant: "„Ach, Haru. Klar, komm rein.“ いい ist hier eine Erlaubnis und kein Lob.",
            anime: "いいよ ist die typische Antwort unter Freunden auf „Darf ich?“.",
            real: "Genauso üblich. Aber Vorsicht: Im anderen Ton kann いいよ auch „lass mal“ heißen.",
          },
        ],
      },
      {
        sfx: "ドンドン", sfxDe: "bumm, bumm", sound: "hard", loud: true,
        lines: [
          {
            who: "yuki", jp: "だれ？", say: "だれ？", romaji: "dare?",
            literal: "Wer?",
            meant: "Wieder „Wer ist da?“. Das lautere Klopfen ドンドン hat schon verraten, dass es jemand anderes ist.",
            anime: "コンコン ist höfliches Klopfen, ドンドン hämmert. Solche Lautwörter stehen in jedem Manga.",
            real: "Auch im Alltag beschreibt man Geräusche mit solchen Wörtern.",
          },
          {
            who: "ren", jp: "{俺|おれ}だ。", say: "俺だ。", romaji: "ore da.",
            literal: "Ich bin-es.",
            meant: "„Ich bin's.“ Ohne Namen und ohne よ. Ren geht davon aus, dass man ihn an der Stimme erkennt.",
            anime: "俺 zeigt Selbstbewusstsein, Nähe oder Härte. Viele Hauptfiguren reden so.",
            real: "Unter männlichen Freunden völlig normal. Gegenüber Lehrern, Kunden oder Fremden unpassend.",
          },
          {
            who: "yuki", jp: "「{俺|おれ}」って、だれ？", say: "俺って、だれ？", romaji: "“ore” tte, dare?",
            literal: "„Ich“, so-genannt, wer?",
            meant: "„Und wer bitte ist ‚ich‘?“ Yuki zieht ihn auf. って greift auf, was er gerade gesagt hat.",
            anime: "Das Wort des anderen mit って zurückzuwerfen, ist ein typischer Konter.",
            real: "Unter Freunden witzig. Zu Fremden wäre es patzig.",
          },
          {
            who: "ren", jp: "おい！レンだ！", say: "おい！レンだ！", romaji: "oi! ren da!",
            literal: "Hey! Ren bin-es!",
            meant: "„Hey! Ich bin's, Ren!“ Er ist beleidigt, aber nicht ernsthaft böse.",
            anime: "おい plus knappes だ: Damit ist die Figur in zwei Sekunden gezeichnet.",
            real: "So nur mit Leuten, die dich gut kennen.",
          },
        ],
      },
      {
        sfx: "コンコン", sfxDe: "klopf, klopf", sound: "soft",
        lines: [
          {
            who: "yuki", jp: "もう！だれ？", say: "もう！だれ？", romaji: "mō! dare?",
            literal: "Schon! Wer?",
            meant: "„Mann! Wer denn jetzt?“ もう heißt eigentlich „schon“. Allein ausgerufen ist es pure Genervtheit.",
            anime: "もう！ hörst du in fast jeder Serie.",
            real: "Auch im Alltag häufig, aber nur bei Leuten, die du gut kennst.",
          },
          {
            who: "sensei", jp: "{私|わたし}です。", say: "私です。", romaji: "watashi desu.",
            literal: "Ich bin-es (höflich).",
            meant: "„Ich bin es.“ Höflich und ruhig. Viele halten 私 für ein Frauenwort, aber höflich sagen es alle, auch Männer wie hier.",
            anime: "です hinter der Tür heißt: Da steht jemand, mit dem man nicht herumalbert.",
            real: "私 mit です ist deine sichere Wahl gegenüber allen, die du nicht gut kennst.",
          },
          {
            who: "yuki", jp: "せ、{先生|せんせい}！？", say: "せ、先生！？", romaji: "se, sensei!?",
            literal: "L-, Lehrer!?",
            meant: "Yuki merkt, wen sie da gerade angeraunzt hat. Das gestotterte せ zeigt den Schreck.",
            anime: "Der erste Laut doppelt ist die Standardform für Schreck oder Verlegenheit.",
            real: "先生 ist Anrede und Beruf zugleich. Auch Ärzte und Mangazeichner nennt man so.",
          },
        ],
      },
    ],
    insight: {
      title: "Drei Mal „Ich bin's“",
      rows: [
        { who: "haru", jp: "{僕|ぼく}だよ", say: "僕だよ", hears: "Ich bin dir nah und freundlich." },
        { who: "ren", jp: "{俺|おれ}だ", say: "俺だ", hears: "Du weißt, wer ich bin." },
        { who: "sensei", jp: "{私|わたし}です", say: "私です", hears: "Ich halte höflich Abstand." },
      ],
      note: "Im Deutschen steckt das im Tonfall. Im Japanischen steckt es zusätzlich im Wort für „ich“ und im Satzende.",
    },
  },

  shadow: [
    {
      who: "yuki", jp: "だれ？", say: "だれ？", romaji: "dare?", de: "Wer ist da?",
      listen: "Das r ist ein kurzer Zungenschlag gegen den Gaumen, fast wie ein weiches d. Kein deutsches r aus dem Rachen.",
    },
    {
      who: "ren", jp: "{俺|おれ}だ。", say: "俺だ。", romaji: "ore da.", de: "Ich bin's.",
      listen: "Drei gleich lange Schläge: o, re, da. Am Ende knapp aufhören und nicht ausklingen lassen.",
    },
    {
      who: "haru", jp: "{僕|ぼく}だよ。", say: "僕だよ。", romaji: "boku da yo.", de: "Ich bin's.",
      listen: "Das u in boku ist kurz und ohne runde Lippen. Das yo darf weich nachklingen.",
    },
    {
      who: "sensei", jp: "{私|わたし}です。", say: "私です。", romaji: "watashi desu.", de: "Ich bin es.",
      listen: "Das u in desu hört man kaum. Es klingt fast wie „dess“.",
    },
  ],

  quiz: [
    {
      jp: "{俺|おれ}だ。", say: "俺だ。", who: "ren",
      q: "Jemand meldet sich so am Telefon. Wer spricht am ehesten mit wem?",
      options: ["Ein Angestellter mit einer Kundin", "Ein Mann mit einem guten Freund", "Ein Schüler mit seiner Lehrerin"],
      right: 1,
      why: "俺 und das knappe だ setzen Nähe voraus. Gegenüber Kunden oder Lehrern wären 私 und です angebracht.",
    },
    {
      jp: "{私|わたし}です。", say: "私です。", who: "sensei",
      q: "Du liest nur diesen Satz, ohne Stimme. Was weißt du sicher?",
      options: ["Eine Frau spricht", "Jemand spricht höflich", "Die Person ist älter"],
      right: 1,
      why: "Höflich gesprochen nutzen alle 私. Nur im lockeren Gespräch klingt es eher weiblich. Hier zeigt です, dass es höflich ist.",
    },
    {
      q: "Haru sagt immer 僕. In der entscheidenden Szene sagt er plötzlich 俺. Was will die Serie zeigen?",
      options: ["Er ist höflicher geworden", "Er hat sich versprochen", "Er zeigt eine härtere, entschlossene Seite"],
      right: 2,
      why: "Der Wechsel des „Ich“ ist ein beliebtes Stilmittel. In Untertiteln steht beide Male nur „ich“.",
    },
    {
      jp: "いいです。", say: "いいです。",
      q: "Eine Gastgeberin bietet dir Tee an. Du antwortest so. Was passiert wahrscheinlich?",
      options: ["Du bekommst keinen Tee", "Du bekommst Tee", "Sie freut sich über das Lob"],
      right: 0,
      why: "Auf ein Angebot heißt いいです meist „nein danke“. Für „ja, gern“ sagst du お願いします.",
    },
    {
      jp: "おい！", say: "おい！", who: "ren",
      q: "Du willst in Tokio jemanden nach dem Weg fragen und rufst das. Wie wirkt es?",
      options: ["Freundlich", "Neutral", "Grob"],
      right: 2,
      why: "おい ist nur unter engen Freunden in Ordnung. Fremde sprichst du mit すみません an.",
    },
    {
      hidden: true, jp: "いいえ", say: "いいえ",
      q: "Nur hören: Welches Wort ist das?",
      options: ["いえ (Haus)", "いいえ (nein)", "いい (gut)"],
      right: 1,
      why: "Das i ist lang und danach kommt noch ein e. Jedes Zeichen zählt einen gleich langen Schlag: i-i-e.",
    },
  ],

  can: [
    "Du liest あいうえお ohne Lateinschrift.",
    "Du hörst, was eine Figur mit 私, 僕 oder 俺 über sich verrät.",
    "Du weißt, warum いいです oft „nein danke“ heißt.",
  ],
  tonight: "Schau fünf Minuten Anime und achte nur darauf, welches „Ich“ jede Figur benutzt. Mehr nicht.",
};

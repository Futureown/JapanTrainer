// Tag 2: かきくけこ und was passiert, wenn eine Figur ihr "Ich" wechselt.
// Schreibweise siehe day01.js.

export default {
  id: 2,
  title: "Plötzlich 俺",
  lead: "Fünf neue Zeichen und eine Figur, die in einem einzigen Moment jemand anderes wird.",
  cover: { text: "こい！", faces: [["yuki"], ["haru", "ernst"], ["ren"]] },

  steps: {
    wiederholen: { what: "Zeichen und Wörter der letzten Station", min: 3 },
    schrift: { what: "か き く け こ lesen und schreiben", min: 5 },
    woerter: { what: "Sechs Wörter, zwei davon sind Befehle", min: 4 },
    szene: { what: "Ein Geräusch im alten Schulhaus", min: 4 },
    sprechen: { what: "Aufnehmen und vergleichen", min: 2 },
    quiz: { what: "Sechs Fragen zur Absicht", min: 2 },
  },

  characters: {
    yuki: { name: "Yuki" },
    haru: { name: "Haru" },
    ren: { name: "Ren" },
    neko: { name: "Katze", secret: true }, // beim ersten Hören nicht zeigen
  },

  kana: [
    {
      char: "か", romaji: "ka",
      sound: "Wie ka in „Kanne“, aber mit weniger Luft nach dem k.",
      hook: "Ein Karatekick: Links steht das Bein, rechts fliegt ein Splitter weg.",
      strokes: [
        "M12 37 C26 36 40 34 51 34 C62 34 66 40 66 53 C66 66 64 78 60 85 C56 92 46 92 37 87",
        "M42 12 C38 34 29 64 14 92",
        "M76 25 C85 36 92 50 96 63",
      ],
    },
    {
      char: "き", romaji: "ki",
      sound: "Wie ki in „Kino“, kurz gesprochen.",
      hook: "Ein alter Schlüssel mit zwei Zacken. Auf Englisch: key.",
      note: "Gedruckt hängt der Bogen unten oft am schrägen Strich. Von Hand sind es vier getrennte Striche.",
      strokes: [
        "M18 27 C42 27 64 25 84 19",
        "M18 47 C44 47 68 44 90 38",
        "M48 11 C53 29 63 50 83 69",
        "M29 67 C20 79 29 93 54 93 C65 93 74 92 81 89",
      ],
    },
    {
      char: "く", romaji: "ku",
      sound: "k mit dem entspannten u, das du schon kennst. In schneller Rede hört man das u oft kaum.",
      hook: "Der offene Schnabel eines Kuckucks: „Ku-ckuck!“",
      strokes: ["M73 13 C62 24 46 37 31 47 C27 50 27 53 31 56 C46 67 63 81 76 93"],
    },
    {
      char: "け", romaji: "ke",
      sound: "Wie ke in „Kette“: das e ist kurz und offen.",
      hook: "Links die Tür, rechts ein Kellner, der sein Tablett balanciert.",
      strokes: [
        "M26 14 C20 40 19 66 25 90",
        "M42 37 C61 38 79 37 95 34",
        "M77 13 C78 26 79 40 79 52 C79 74 73 87 53 95",
      ],
    },
    {
      char: "こ", romaji: "ko",
      sound: "Wie ko in „Koffer“: das o ist kurz und offen.",
      hook: "Zwei Koi-Karpfen, die übereinander schwimmen.",
      note: "Gedruckt hat der obere Strich oft einen kleinen Haken. Beim Schreiben darfst du ihn weglassen.",
      strokes: [
        "M26 21 C44 23 62 23 80 21",
        "M31 56 C20 66 19 77 29 83 C42 90 68 89 88 85",
      ],
    },
  ],

  words: [
    {
      jlpt: "N5", jp: "ここ", say: "ここ", romaji: "koko", core: "hier",
      literal: "hier, dieser Ort",
      meant: "Der Ort, an dem ich gerade bin oder auf den ich direkt zeige.",
      anime: "ここは… murmelt, wer in einer fremden Welt aufwacht: „Wo bin ich …?“",
      real: "Zeig auf den Stadtplan, sag ここ, und jeder versteht dich.",
    },
    {
      jlpt: "N5", jp: "こうこう", say: "高校", romaji: "kōkō", core: "Oberschule",
      literal: "Oberschule",
      meant: "Die Schule für etwa 15- bis 18-Jährige. Das う wird hier nicht als u gesprochen: Nach einem o macht es das o nur länger.",
      anime: "Der Schauplatz unzähliger Serien, auch von unserer.",
      real: "Geschrieben siehst du meist die Kanji 高校. Die lernst du später, den Klang kennst du jetzt schon.",
    },
    {
      jlpt: "N5", jp: "こえ", say: "声", romaji: "koe", core: "Stimme",
      literal: "Stimme",
      meant: "Die Stimme von Menschen, aber auch von Tieren. Eine Katze hat im Japanischen ebenfalls eine こえ.",
      anime: "Die Sprecher im Anime heißen 声優. In Japan sind manche von ihnen richtige Stars.",
      real: "Zwei klare Schläge: ko-e. Nicht zu „kö“ verschmelzen.",
    },
    {
      jlpt: "N5", jp: "かお", say: "顔", romaji: "kao", core: "Gesicht",
      literal: "Gesicht",
      meant: "Das Gesicht, oft auch der Gesichtsausdruck.",
      anime: "何その顔！ heißt „Was ist das denn für ein Gesicht!“",
      real: "Wer „ein breites Gesicht hat“, 顔が広い, kennt viele Leute. Mit dem Aussehen hat das nichts zu tun.",
    },
    {
      jlpt: "N5, Befehlsform N4", jp: "こい！", say: "来い！", romaji: "koi!", core: "komm!",
      literal: "komm (Befehl)",
      meant: "„Komm her!“ oder „Na los, komm schon!“ Ein barscher Befehl.",
      anime: "かかってこい！ ruft, wer den Kampf will: „Greif mich doch an!“",
      real: "Zu Menschen sagst du besser 来て. Übrigens klingt 恋 genau gleich und heißt „Liebe“.",
    },
    {
      jlpt: "N5, Befehlsform N4", jp: "いけ！", say: "行け！", romaji: "ike!", core: "los!",
      literal: "geh (Befehl)",
      meant: "„Los!“ Das kann Anfeuern sein oder ein harter Befehl. Das entscheidet die Situation.",
      anime: "Ruft man dem Team zu oder dem Monster, das angreifen soll.",
      real: "Auf der Tribüne beim Sport völlig normal. Direkt zu jemandem gesagt, klingt es grob.",
    },
  ],

  minimalPair: {
    heading: "Hier oder Oberschule?",
    intro: "Wieder zählt nur die Länge. Bei こうこう sind beide o doppelt so lang.",
    a: { jp: "ここ", say: "ここ", de: "hier" },
    b: { jp: "こうこう", say: "高校", de: "Oberschule" },
  },

  scene: {
    title: "Das Geräusch",
    place: "Nach dem Unterricht im alten Schulhaus. Yuki, Haru und Ren sind allein im Flur. Da klappert etwas.",
    ask: "Hör nur zu und achte auf Haru. An welcher Stelle klingt er plötzlich anders?",
    panels: [
      {
        sfx: "ガタッ", sfxDe: "klapper", sound: "clack",
        lines: [
          {
            who: "yuki", jp: "え？{今|いま}の{声|こえ}、{何|なに}？", say: "え？今の声、何？", romaji: "e? ima no koe, nani?",
            literal: "Eh? Jetzt-von Stimme, was?",
            meant: "„Hä? Was war das für eine Stimme?“ Es gibt kein „war“ und kein „das“. 今の heißt „die von eben“.",
            anime: "え？ ist der kürzeste Ausdruck für „Moment, was?“. Du hörst ihn in jeder Folge.",
            real: "Genauso im Alltag. Höflich würdest du 何ですか anhängen.",
          },
          {
            who: "ren", jp: "お{前|まえ}、こわいの？", say: "お前、怖いの？", romaji: "omae, kowai no?",
            literal: "Du, gruselig?",
            meant: "„Na, hast du etwa Angst?“ Ren zieht Haru auf. Das の am Ende fragt nach dem, was dahintersteckt.",
            anime: "お前 kann „Kumpel“ heißen oder eine Kampfansage sein. Der Ton entscheidet.",
            real: "Nur unter engen Freunden, meist unter Männern. Zu allen anderen sagst du den Namen mit さん.",
          },
          {
            who: "haru", jp: "ぼ、{僕|ぼく}？こわくないよ。", say: "ぼ、僕？怖くないよ。", romaji: "bo, boku? kowaku nai yo.",
            literal: "I-, ich? Gruselig-nicht, weißt du.",
            meant: "„I-ich? Ich hab keine Angst.“ Das Stottern verrät das Gegenteil.",
            anime: "Das ist der Haru, den du kennst: 僕, weich und ein bisschen unsicher.",
            real: "こわい heißt „gruselig“ und „ich habe Angst“ zugleich. Mit くない wird es verneint. Mehr dazu an Station 9.",
          },
        ],
      },
      {
        sfx: "ガタガタ", sfxDe: "ratter, ratter", sound: "rattle", loud: true,
        lines: [
          {
            who: "ren", jp: "おい、こっちに{来|く}る！", say: "おい、こっちに来る！", romaji: "oi, kotchi ni kuru!",
            literal: "Hey, hierher kommt!",
            meant: "„Hey, es kommt auf uns zu!“ Wer oder was kommt, sagt Ren nicht. Er weiß es ja selbst nicht.",
            anime: "Solche Sätze ohne „es“ oder „er“ bauen Spannung auf. Im Deutschen geht das kaum.",
            real: "Was klar ist, lässt man im Japanischen weg. Das wirkt natürlich und nicht abgehackt.",
          },
          {
            who: "haru", mood: "ernst", jp: "{俺|おれ}の{後|うし}ろに！", say: "俺の後ろに！", romaji: "ore no ushiro ni!",
            literal: "Meine Rückseite-hin!",
            meant: "„Hinter mich!“ Haru sagt 俺. Im Moment der Gefahr ist die weiche Seite weg.",
            anime: "Der klassische Beschützersatz. Das Verb fehlt, weil keine Zeit dafür ist.",
            real: "Den ganzen Satz brauchst du hoffentlich nie. Kurze Rufe ohne Verb wie こっち！ sind aber normal.",
          },
          {
            who: "haru", mood: "ernst", jp: "{俺|おれ}が{行|い}く。", say: "俺が行く。", romaji: "ore ga iku.",
            literal: "Ich (und kein anderer) gehen.",
            meant: "„Ich gehe.“ Das が zeigt auf ihn: ich, nicht ihr.",
            anime: "Diesen Satz sagen Helden, kurz bevor sie losziehen.",
            real: "Auf die Frage „Wer geht?“ antwortest du genauso mit が. Höflich: 私が行きます.",
          },
        ],
      },
      {
        sfx: "シーン", sfxDe: "Stille", sound: "silence",
        lines: [
          {
            who: "neko", jp: "ニャー。", say: "ニャー。", romaji: "nyā.",
            literal: "Miau.",
            meant: "„Miau.“ Das also war die Stimme.",
            anime: "シーン davor ist das Geräusch von Stille. Im Manga steht es groß im leeren Raum.",
            real: "Japanische Katzen sagen ニャー, Hunde ワンワン.",
          },
          {
            who: "ren", jp: "…{猫|ねこ}？", say: "猫？", romaji: "…neko?",
            literal: "… Katze?",
            meant: "„… Eine Katze?“ Ein einziges Wort genügt. Kein „eine“, kein „ist das“.",
            anime: "Die Pause davor macht den Witz.",
            real: "Ein Wort mit steigender Stimme ist eine vollständige Frage.",
          },
          {
            who: "yuki", jp: "ハル、{今|いま}、「{俺|おれ}」って{言|い}った？", say: "ハル、今、俺って言った？", romaji: "haru, ima, “ore” tte itta?",
            literal: "Haru, jetzt, „ich“ so-genannt gesagt?",
            meant: "„Haru, hast du gerade ‚ore‘ gesagt?“ In Untertiteln geht der Satz verloren, denn da steht beide Male nur „ich“.",
            anime: "Wechselt eine Figur ihr „Ich“, bemerken es die anderen sofort. Es ist, als würde jemand die Maske abnehmen.",
            real: "って kennst du schon: Es greift auf, was jemand gesagt hat.",
          },
          {
            who: "haru", jp: "い、{言|い}ってないよ！{僕|ぼく}だよ、{僕|ぼく}！", say: "い、言ってないよ！僕だよ、僕！", romaji: "i, itte nai yo! boku da yo, boku!",
            literal: "G-, gesagt-nicht, weißt du! Boku ist-es, boku!",
            meant: "„H-hab ich nicht! ‚Boku‘, ich sag ‚boku‘!“ Ihm ist peinlich, dass man seine andere Seite gesehen hat.",
            anime: "Abstreiten und dabei stottern: Damit ist alles zugegeben.",
            real: "Viele Männer benutzen mehrere „Ich“, je nachdem, mit wem sie sprechen. Nur so offen erwischt wird man selten.",
          },
        ],
      },
    ],
    insight: {
      title: "Ein Haru, zwei „Ich“",
      rows: [
        { who: "haru", jp: "ぼ、{僕|ぼく}？", say: "ぼ、僕？怖くないよ。", hears: "Ich bin lieb und will keinen Ärger." },
        { who: "haru", mood: "ernst", jp: "{俺|おれ}が{行|い}く", say: "俺が行く。", hears: "Jetzt übernehme ich." },
        { who: "ren", jp: "お{前|まえ}、こわいの？", say: "お前、怖いの？", hears: "Wir sind uns nah genug, dass ich dich ärgern darf." },
      ],
      note: "Im Deutschen ist „ich“ immer gleich. Im Japanischen ist es eher eine Rolle, die man annimmt. Deshalb kann es wechseln, und deshalb lässt man es oft ganz weg.",
    },
  },

  shadow: [
    {
      who: "yuki", jp: "え？{今|いま}の{声|こえ}、{何|なに}？", say: "え？今の声、何？", romaji: "e? ima no koe, nani?", de: "Hä? Was war das für eine Stimme?",
      listen: "ko-e sind zwei getrennte Schläge. Im Deutschen rutscht man leicht in ein ö.",
    },
    {
      who: "ren", jp: "お{前|まえ}、こわいの？", say: "お前、怖いの？", romaji: "omae, kowai no?", de: "Na, hast du etwa Angst?",
      listen: "Die Stimme steigt erst ganz am Ende, auf dem の. Nicht schon vorher hochgehen.",
    },
    {
      who: "ren", jp: "おい、こっちに{来|く}る！", say: "おい、こっちに来る！", romaji: "oi, kotchi ni kuru!", de: "Hey, es kommt auf uns zu!",
      listen: "Das kleine っ ist ein stummer Schlag: ko, kurze Sperre, chi. Wie in „Betttuch“, wenn du das t kurz festhältst.",
    },
    {
      who: "haru", mood: "ernst", jp: "{俺|おれ}が{行|い}く。", say: "俺が行く。", romaji: "ore ga iku.", de: "Ich gehe.",
      listen: "Ruhig und ohne Betonung auf einer Silbe. Das letzte u ist kurz, die Lippen bleiben entspannt.",
    },
  ],

  quiz: [
    {
      jp: "{俺|おれ}が{行|い}く。", say: "俺が行く。", who: "haru", mood: "ernst",
      q: "Was betont Haru mit diesem Satz?",
      options: ["Dass er geht und niemand sonst", "Dass er jetzt sofort geht", "Dass alle zusammen gehen"],
      right: 0,
      why: "が hebt hervor, wer es tut. Auf Deutsch würdest du „ICH gehe“ sagen und das „ich“ betonen.",
    },
    {
      jp: "お{前|まえ}、こわいの？", say: "お前、怖いの？", who: "ren",
      q: "Ren sagt お前 zu Haru, und Haru nimmt es hin. Was verrät das?",
      options: ["Ren hasst ihn", "Die beiden kennen sich gut", "Ren ist sein Lehrer"],
      right: 1,
      why: "Unter Freunden ist お前 ruppig, aber vertraut. Haru wehrt sich gegen den Vorwurf, nicht gegen das Wort.",
    },
    {
      q: "Du bist neu in einer Firma in Tokio und nennst deinen Chef お前. Was passiert?",
      options: ["Er findet dich sympathisch", "Nichts, es heißt nur „du“", "Alle im Raum erstarren"],
      right: 2,
      why: "Ein neutrales „du“ gibt es im Japanischen nicht. Du nimmst den Namen mit さん oder den Titel, nie お前.",
    },
    {
      jp: "かかってこい！", say: "かかってこい！", who: "ren",
      q: "Ein Kämpfer ruft das seinem Gegner zu. Was will er?",
      options: ["Dass der Gegner angreift", "Dass der Gegner aufgibt", "Dass der Gegner ihm hilft"],
      right: 0,
      why: "こい ist der barsche Befehl „komm“. Zusammen mit かかって heißt es „Komm und greif mich an!“",
    },
    {
      q: "Warum fällt Yuki sofort auf, dass Haru 俺 gesagt hat?",
      options: ["Weil 俺 ein Schimpfwort ist", "Weil sein „Ich“ zu seinem Bild gehört", "Weil 俺 nur Erwachsene sagen"],
      right: 1,
      why: "Wer immer 僕 sagt, zeigt sich als sanft. Der Wechsel wirkt wie ein anderer Mensch. Genau so setzen Autoren ihn ein.",
    },
    {
      hidden: true, jp: "こうこう", say: "高校",
      q: "Nur hören: Welches Wort ist das?",
      options: ["ここ (hier)", "こえ (Stimme)", "こうこう (Oberschule)"],
      right: 2,
      why: "Beide o sind lang. Das う nach dem こ hörst du nicht als u, es verlängert nur.",
    },
  ],

  can: [
    "Du liest zehn Zeichen: あいうえお und かきくけこ.",
    "Du hörst, wann eine Figur ihr „Ich“ wechselt und was das bedeutet.",
    "Du weißt, warum お前 unter Freunden geht und beim Chef nicht.",
  ],
  tonight: "Schau fünf Minuten Anime und warte auf ein お前. Klingt es nach Freundschaft oder nach Streit?",
};

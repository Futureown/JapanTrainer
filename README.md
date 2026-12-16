# JapanTrainer

Japanisch verstehen, wie es gemeint ist. 20 Minuten am Tag, mit Anime als Ziel und eigener Schrift von Anfang an.

**App öffnen:** https://futureown.github.io/JapanTrainer/

Aufgebaut wie eine Bahnlinie: JLPT-Stufen N5 bis N1 sind die Linien, Kapitel die Streckenabschnitte, Lektionen die Stationen. Für jede geschaffte Station gibt es einen Stempel.

Stand: Station 1 bis 3 sind fertig, der Rest von N5 ist geplant.

## Auf dem Mac starten

```bash
python3 -m http.server 8321 --bind 127.0.0.1
```

Dann http://localhost:8321 in Safari öffnen.

Die App besteht nur aus statischen Dateien: kein Build, keine Abhängigkeiten, kein Server. Aufnehmen und Offline-Betrieb brauchen https oder localhost.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `content/curriculum.js` | Fahrplan: Stufen, Kapitel und Stationen |
| `content/day01.js` bis `day03.js` | Alle Texte, Wörter, Szenen und Fragen einer Station |
| `content/readings.js` | Lesungen für japanische Wörter in deutschen Erklärungen |
| `js/app.js` | Navigation |
| `js/views.js` | Strecke, Station, Üben und Fortschritt |
| `js/lesson.js` | Die Abschnitte einer Lektion |
| `js/art.js` | Landschaft, Schild, Ringe und Stempel |
| `js/cards.js` | Karten zum Üben, mit Stärke 1 bis 5, ohne Termine |
| `js/writing.js` | Schreibfeld und Prüfung der Striche |
| `js/speech.js` | Abspielen der Aufnahmen |
| `audio/` | Fertige Aufnahmen, normal und langsam |
| `tools/stimmen.mjs` | Erzeugt die Aufnahmen mit VOICEVOX |
| `tools/klang.mjs` | Verbindet lange Laute wie in いい und misst sie nach |
| `tools/besetzung.mjs` | Welche Stimme welche Figur spricht, und korrigierte Betonungen |
| `js/recorder.js` | Eigene Aufnahme |
| `js/store.js` | Fortschritt, nur auf diesem Gerät |
| `sw.js` | Offline-Betrieb. Neue Dateien hier eintragen |

## Aufnahmen neu erzeugen

Nur nötig, wenn sich gesprochene Texte ändern. Braucht [VOICEVOX Engine](https://github.com/VOICEVOX/voicevox_engine) (hier lokal in `.voicevox/`, nicht Teil des Projekts) und ffmpeg.

```bash
.voicevox/run --host 127.0.0.1 --port 50021
```

In einem zweiten Terminal:

```bash
node tools/stimmen.mjs
```

Mit `--pruefen` zeigt das Werkzeug nur die Betonung jedes Satzes. VOICEVOX liegt dabei manchmal falsch, also neue Wörter immer mit einem Wörterbuch vergleichen und in `tools/besetzung.mjs` korrigieren.

## Stimmen

VOICEVOX:栗田まろん, VOICEVOX:春日部つむぎ, VOICEVOX:白上虎太郎, VOICEVOX:玄野武宏, VOICEVOX:青山龍星

Für die Aufnahmen gelten die Regeln von [VOICEVOX](https://voicevox.hiroshiba.jp/term/) und der jeweiligen Stimme. Sie sind Teil dieser App und nicht als loses Audiomaterial zur Weitergabe gedacht.

## Eine neue Station anlegen

`content/day02.js` als Vorlage kopieren, in `content/curriculum.js` bei `days` und in `sw.js` bei `FILES` eintragen, dort auch die Nummer in `CACHE` erhöhen. Danach die Aufnahmen erzeugen.

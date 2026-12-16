# JapanTrainer

Japanisch verstehen, wie es gemeint ist. 20 Minuten am Tag, mit Anime als Ziel und eigener Schrift von Anfang an.

Stand: Tag 1 ist fertig, Tag 2 bis 14 sind geplant.

## Auf dem Mac starten

```bash
python3 -m http.server 8321 --bind 127.0.0.1
```

Dann http://localhost:8321 in Safari öffnen.

Die App besteht nur aus statischen Dateien: kein Build, keine Abhängigkeiten, kein Server. Aufnehmen und Offline-Betrieb brauchen https oder localhost.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `content/day01.js` | Alle Texte, Wörter, Szenen und Fragen von Tag 1 |
| `content/readings.js` | Lesungen für japanische Wörter in deutschen Erklärungen |
| `js/app.js` | Ansichten und Ablauf |
| `js/writing.js` | Schreibfeld und Prüfung der Striche |
| `js/speech.js` | Vorlesen und Auswahl der Stimmen |
| `js/recorder.js` | Eigene Aufnahme |
| `js/store.js` | Fortschritt, nur auf diesem Gerät |
| `sw.js` | Offline-Betrieb. Neue Dateien hier eintragen |

## Einen neuen Tag anlegen

`content/day01.js` als Vorlage kopieren, in `js/app.js` bei `days` und in `sw.js` bei `FILES` eintragen. Die Startseite zeigt bisher nur Tag 1 und muss dafür noch erweitert werden.

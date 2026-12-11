# Lorebook

Lernen mit **Vorabfragen → Story → Nachfragen → Spaced Repetition**, pro Kapitel und mit einer Probeklausur für den ganzen Kurs.

Lorebook ruft selbst keine KI auf. Du lädst dein PDF bei Claude, ChatGPT oder Gemini hoch, nimmst dazu den fertigen Prompt aus der App und fügst die Antwort (JSON) wieder ein. Die App zeigt die Inhalte an, fragt ab und plant die Wiederholungen.

- **Lokal zuerst, keine Kosten.** Alle Daten liegen in IndexedDB im Browser bzw. in der App. Ohne Account verlassen sie das Gerät nicht.
- **Optionaler Account (Supabase, Frankfurt):** E-Mail + Passwort. Kurse und Fortschritt werden zwischen Geräten synchronisiert. PDFs bleiben immer lokal.
- **Web-App (PWA):** https://lorebook-9yf.pages.dev – installierbar (PC, iPhone), funktioniert offline.
- **Android-App (Capacitor):** https://lorebook-9yf.pages.dev/lorebook.apk – mit täglicher Erinnerung an fällige Karten und Update-Hinweis.
- **Deutsch und Englisch:** Oberfläche, Prompts und Demo-Kapitel. Die Lerninhalte entstehen in der Sprache des PDFs. Impressum/Datenschutz nur deutsch.
- **Story-Stile:** Vorschläge mit Hinweis, wofür sie passen (Start-up für BWL, Gerichtsdrama für Jura …), „Passend zum Stoff“ lässt die KI wählen, eigener Stil möglich.
- **Vorlesen & Spracheingabe:** 🔊 bei Story, Fragen und Erklärungen, 🎤 bei Lückentext und offenen Fragen. Geschwindigkeit, Stimme und automatisches Vorlesen unter „Account & Daten“.
- **Hörmodus & freihändig:** Story als Hörbuch, Wiederholung komplett per Sprache.
- **Schwachstellen:** Abrufwahrscheinlichkeit (FSRS) pro Lernziel auf der Kursseite, gezieltes Training unter 90 %.
- **Probeklausur:** Gemischte Fragen aus allen abgeschlossenen Kapiteln mit Zeitlimit, ohne Auflösung bis zur Abgabe; danach Punkte, geschätzte Note und die Fehler in die nächste Wiederholung.
- **Spickzettel:** Pro Lernziel drei Sätze, die es beantworten, druckbar.
- **Fragen bearbeiten:** Fehlerhafte KI-Fragen direkt in der Wiederholung korrigieren (Text, Optionen, richtige Antworten, Erklärung). Ausgeblendete Fragen lassen sich auf der Kursseite korrigieren und wieder freigeben.
- **Kurse teilen:** Kurs als `.lorebook.json`-Datei weitergeben, mit allen Kapiteln, ohne Fortschritt und PDF.
- **Kursliste:** Kurse mit Stern stehen oben, die Reihenfolge lässt sich am Griff ⠿ per Ziehen festlegen (Maus, Touch und Tastatur). Beides wird mitsynchronisiert.
- **Formeln:** LaTeX zwischen `\( \)` bzw. `\[ \]`, gerendert mit KaTeX (lazy). Der Import repariert vergessene doppelte Backslashes.
- **Wiederholung:** FSRS-6 (ts-fsrs) mit Ziel 93 % Erinnerung und höchstens 90 Tagen Abstand. Hat ein Kurs ein Prüfungsdatum, kommt jede Karte spätestens 2 Tage vorher noch einmal. „Nochmal“ bringt die Karte in derselben Runde nach drei anderen zurück.
- **Korrektheit:** Zu jeder Frage gibt es Zitat und PDF-Seite. Prompt B prüft die erzeugten Inhalte in einem zweiten Chat gegen das PDF.

Live: https://lorebook-9yf.pages.dev · Impressum und Datenschutz unter `#/impressum` und `#/datenschutz`.

## Dokumentation

- **Benutzen**: die Hilfe in der App, „So funktioniert Lorebook“.
- **Entwickeln**: [CONTRIBUTING](CONTRIBUTING.md) für Einrichtung, Befehle und Ablauf.
- **Aufbau, Entscheidungen, Betrieb**: [docs/](docs/README.md), gegliedert nach Lesern; darunter die Architektur nach
  arc42, die ADRs und der [Betrieb](docs/betrieb/README.md) mit der Einrichtung einer eigenen Installation.

## Schnellstart

```bash
npm install
npm run dev     # http://localhost:5173, ohne .env.local ohne Account und Sync
```

## Lizenz

[GNU Affero General Public License v3.0](LICENSE) (oder neuer). Du darfst Lorebook nutzen, verändern und weitergeben. Wer eine veränderte Fassung verbreitet oder als Webdienst anbietet, muss deren Quellcode ebenfalls unter der AGPL offenlegen.

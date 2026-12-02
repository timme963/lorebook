# Lorebook

Lernen mit **Vorabfragen → Story → Nachfragen → Spaced Repetition**, pro Kapitel und mit einer Probeklausur für den ganzen Kurs.

Lorebook ruft selbst keine KI auf. Du lädst dein PDF bei Claude, ChatGPT oder Gemini hoch, nimmst dazu den fertigen Prompt aus der App und fügst die Antwort (JSON) wieder ein. Die App zeigt die Inhalte an, fragt ab und plant die Wiederholungen.

- **Lokal zuerst, keine Kosten.** Alle Daten liegen in IndexedDB im Browser bzw. in der App. Ohne Account verlassen sie das Gerät nicht.
- **Optionaler Account (Supabase, Frankfurt):** E-Mail + Passwort. Kurse und Fortschritt werden zwischen Geräten synchronisiert. PDFs bleiben immer lokal.
- **Web-App (PWA):** https://lorebook-9yf.pages.dev – installierbar (PC, iPhone), funktioniert offline.
- **Android-App (Capacitor):** https://lorebook-9yf.pages.dev/lorebook.apk – mit täglicher Erinnerung an fällige Karten und Update-Hinweis.
- **Deutsch und Englisch:** Oberfläche, Prompts und Demo-Kapitel. Die Lerninhalte entstehen in der Sprache des PDFs. Impressum/Datenschutz nur deutsch.
- **Story-Stile:** Vorschläge mit Hinweis, wofür sie passen (Start-up für BWL, Gerichtsdrama für Jura …), „Passend zum Stoff“ lässt die KI wählen, eigener Stil möglich.
- **Vorlesen & Spracheingabe:** 🔊 bei Story, Fragen und Erklärungen, 🎤 bei Lückentext und offenen Fragen. Geschwindigkeit, Stimme und automatisches Vorlesen unter „Account & Daten“. Browser: Web Speech API, App: Capacitor-Plugins (`src/lib/speech.ts`).
- **Hörmodus & freihändig:** Story als Hörbuch, Wiederholung komplett per Sprache (`src/components/HandsFree.tsx`, Antwort-Erkennung in `src/lib/voiceAnswer.ts`).
- **Schwachstellen:** Abrufwahrscheinlichkeit (FSRS) pro Lernziel auf der Kursseite, gezieltes Training unter 90 % (`src/lib/insights.ts`).
- **Probeklausur:** Gemischte Fragen aus allen abgeschlossenen Kapiteln mit Zeitlimit, ohne Auflösung bis zur Abgabe; danach Punkte, geschätzte Note und die Fehler in die nächste Wiederholung (`src/lib/exam.ts`).
- **Spickzettel:** Pro Lernziel drei Sätze, die es beantworten, druckbar (`src/pages/Sheet.tsx`).
- **Fragen bearbeiten:** Fehlerhafte KI-Fragen direkt in der Wiederholung korrigieren (Text, Optionen, richtige Antworten, Erklärung). Ausgeblendete Fragen lassen sich auf der Kursseite korrigieren und wieder freigeben.
- **Kurse teilen:** Kurs als `.lorebook.json`-Datei weitergeben, mit allen Kapiteln, ohne Fortschritt und PDF (`src/lib/share.ts`).
- **Kursliste:** Kurse mit Stern stehen oben, die Reihenfolge lässt sich am Griff ⠿ per Ziehen festlegen (Maus, Touch und Tastatur). Beides wird mitsynchronisiert.
- **Formeln:** LaTeX zwischen `\( \)` bzw. `\[ \]`, gerendert mit KaTeX (lazy). Der Import repariert vergessene doppelte Backslashes (`src/lib/math.ts`).
- **Wiederholung:** FSRS-6 (ts-fsrs) mit Ziel 93 % Erinnerung und höchstens 90 Tagen Abstand. Hat ein Kurs ein Prüfungsdatum, kommt jede Karte spätestens 2 Tage vorher noch einmal. „Nochmal“ bringt die Karte in derselben Runde nach drei anderen zurück.
- **Korrektheit:** Zu jeder Frage gibt es Zitat und PDF-Seite. Prompt B prüft die erzeugten Inhalte in einem zweiten Chat gegen das PDF.

Live: https://lorebook-9yf.pages.dev · Impressum und Datenschutz unter `#/impressum` und `#/datenschutz`.

## Konfiguration

Was je Installation verschieden ist, kommt beim Bauen aus `VITE_*`-Variablen (Vorlage: `.env.example`, eigene Werte in `.env.local`, das nicht eingecheckt wird):

- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`: Supabase-Projekt für Account und Sync. Ohne sie läuft die App ohne Account, alle Daten bleiben auf dem Gerät.
- `VITE_PUBLIC_URL`: Adresse der Website mit `https://`, für Update-Hinweis und Links der Android-App.
- `VITE_LEGAL_*`: Angaben fürs Impressum. Wer eine Installation betreibt, ist dafür verantwortlich; fehlen Name, Straße, PLZ/Ort oder E-Mail, steht dort „[bitte ergänzen]“, Land und Telefon entfallen einfach.

Die Datenschutzerklärung (`src/pages/Legal.tsx`) beschreibt diese Installation (Cloudflare Pages, Supabase in Frankfurt); wer selbst betreibt, passt sie an. Ohne Supabase-Werte blendet sie Account und Supabase aus.

Alle Werte landen im öffentlichen JavaScript – hier gehören keine Geheimnisse hin. Die CI baut die Android-App mit denselben Werten aus den Repository-Variablen (Settings → Secrets and variables → Actions → Variables). Ein Fork ohne eigene Werte nutzt also weder dieses Supabase-Projekt noch dieses Impressum.

## Entwicklung

```bash
npm install
npm run dev              # http://localhost:5173
npm test                 # Unit-Tests (Import-Validierung, Bewertung, Serie, Probeklausur)
npm run test:e2e         # Browser-Tests (Playwright): Kapitel, Wiederholung, Bearbeiten, Probeklausur, Teilen, Kursliste, Spickzettel
npm run check            # Typen, ESLint, Prettier und Lizenzen – derselbe Befehl wie in der CI
npm run format           # Code formatieren (Prettier)
npm run licenses         # THIRD-PARTY-NOTICES.md neu erzeugen
npm run build
npm run deploy           # Build + neueste APK von GitHub holen + Cloudflare Pages (Projekt "lorebook")
npm run deploy:web-only  # wie deploy, aber mit der zuletzt geladenen APK statt einer neuen (z. B. wenn der Android-Build noch läuft)
```

`npm run deploy` braucht die GitHub CLI (`gh`, angemeldet), weil es die APK aus dem letzten erfolgreichen Build von `main` lädt. Für die Browser-Tests einmalig `npx playwright install chromium`.

**Ablauf:** Änderungen entstehen auf einem Branch (`feature/…`, `fix/…`) mit Commits im Conventional-Commits-Stil und kommen per Pull Request nach `main`. Die CI (`.github/workflows/android.yml`) prüft jeden Pull Request: Secret-Scan (gitleaks), `npm run check`, Unit- und Browser-Tests, Build. Jeder Pull Request hebt die Version in `package.json` einmal an.

## Android-App

- Jeder Push auf `main` baut per GitHub Actions (`.github/workflows/android.yml`) nach allen Prüfungen eine signierte APK als Artefakt `lorebook-apk`. Die versionCode ist die Run-Nummer.
- `npm run deploy` legt sie als `/lorebook.apk` und `/version.json` auf die Website. Die App vergleicht beim Start mit `version.json` und bietet Updates an.
- Lokal: `npm run android:sync`, dann `npm run android:open` (Android Studio).
- **Signierschlüssel:** liegt in `~/.lorebook/` (`release.jks`, `keystore.properties`) und als GitHub-Secrets. Einmalig angelegt mit `bash scripts/setup-signing.sh`. **Nicht löschen** – ohne ihn lassen sich Updates nicht über die installierte App installieren.
- Icons: Quellen in `assets/`, erzeugt mit `npx @capacitor/assets generate --android`. Web-Icons in `public/` (`@vite-pwa/assets-generator`).

## Backend (Supabase)

Projekt `lorebook` (`pvzzxmwtaokcefkuyevn`, Frankfurt). Das Schema steht in `supabase/migrations/`; für eine eigene Installation die Dateien der Reihe nach im SQL-Editor des Supabase-Dashboards ausführen. Änderungen am Schema kommen als neue Datei dazu; angewendete Dateien bleiben unverändert.

- Tabelle `public.records(user_id, tbl, id, data jsonb, deleted, updated_at)` mit RLS (nur eigene Zeilen). Trigger `records_lww`: ältere Stände (`data._ts`) überschreiben keine neueren. Ein Datensatz darf höchstens 1 MB groß sein (`records_data_size`), angemeldete Nutzer haben nur `SELECT`, `INSERT`, `UPDATE` und `DELETE`.
- Speichergrenze: höchstens 20 MiB pro Account. Jeder Datensatz zählt mit der Textlänge von `data` und `id` plus 100 Byte, damit viele winzige Zeilen die Grenze nicht umgehen. Der Trigger `records_usage` führt den Zähler in `public.record_usage` mit, statt bei jedem Schreiben alle Zeilen zu summieren. Schreiben über die Grenze scheitert mit `storage quota exceeded`. Verkleinern geht immer; Löschungen von Datensätzen, die der Server nie hatte, kommen als neue Zeilen an und dürfen die Grenze um bis zu 1 MiB überschreiten, damit ein voller Account immer löschen kann. Auf `record_usage` haben Nutzer keinen Zugriff, sonst könnten sie ihren Zähler zurücksetzen. Die Zeile wird mit dem Account gelöscht. Grenze ändern: neue Migration mit `create or replace function public.records_track_usage()` und geänderter Konstante `quota`, dazu die Angabe in der Hilfe (`src/pages/Help.tsx`) anpassen.
- Funktion `delete_own_account()`: löscht den eigenen Account samt Daten („Account löschen“ in der App).
- Sync (`src/lib/sync.ts`): lokale Änderungen bekommen `_ts`, werden hochgeladen (Löschungen zuerst und getrennt, damit sie auch bei vollem Speicher Platz schaffen; ist er voll, versucht der automatische Sync neue Daten erst nach einer Löschung wieder, „Jetzt synchronisieren“ sofort); Abholen per `updated_at`; Löschungen als Tombstones. XP und Lerntage pro Gerät, damit nichts verloren geht.
- Auth-Einstellungen im Dashboard: Site URL `https://lorebook-9yf.pages.dev`, E-Mail-Bestätigung an. Der eingebaute Mailversand von Supabase schickt nur an Mitglieder der eigenen Supabase-Organisation; damit sich andere registrieren können, braucht es eigenen Mailversand (Authentication → Emails → SMTP). Dessen Anbieter gehört dann als weiterer Auftragsverarbeiter in Abschnitt 6 der Datenschutzerklärung (`src/pages/Legal.tsx`). „Allow new users to sign up“ abschalten, wenn niemand sonst sich registrieren soll.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `src/lib/schema.ts` | Datenformat (zod) – muss zu den Prompts passen |
| `src/lib/prompts.ts` | Prompt Gliederung, Prompt A (Erzeugen), Prompt B (Prüfen) |
| `src/lib/importer.ts` | JSON aus Chat-Antwort holen, validieren, Korrekturanweisung erzeugen |
| `src/lib/srs.ts` | FSRS-Wiederholung (ts-fsrs), Prüfungstermin, Umrechnung des gespeicherten Kartenformats |
| `src/lib/courses.ts` | Import, Antwortprüfung, Fragen bearbeiten, Kursliste |
| `src/lib/exam.ts` | Probeklausur: Fragenauswahl, Zeitlimit, Notenschätzung |
| `src/lib/sheet.ts` | Spickzettel: Nachhol-Prompt und Übernahme der Zusammenfassungen |
| `src/lib/share.ts` | Kurs als Datei teilen und importieren |
| `src/lib/db.ts` | IndexedDB (Dexie), Sync-Hooks |
| `src/lib/sync.ts`, `supabase.ts` | Account und Synchronisierung |
| `src/lib/platform.ts` | Web oder Android-App, öffentliche URL |
| `src/lib/reminders.ts` | Tägliche Erinnerung (nur App, lokale Benachrichtigungen) |
| `src/lib/i18n.ts` | Deutsch/Englisch: `tr('Deutsch', 'English')`, Umschalter oben (pro Gerät gespeichert) |
| `src/lib/demo.ts` | Demo-Kapitel (deutsch und englisch) |
| `src/pages/*`, `src/components/*` | Oberfläche |
| `e2e/*` | Browser-Tests (Playwright) |
| `scripts/licenses.mjs` | Erzeugt und prüft `THIRD-PARTY-NOTICES.md` |

Ändert sich das Format, müssen `FORMAT_VERSION`, Schema und Prompts gemeinsam angepasst werden.

## Format (Kurzfassung)

```jsonc
{
  "lorebook": 1,
  "course": { "title": "…", "source": "…" },
  "chapter": {
    "number": 1, "title": "…", "pages": [3, 17],
    "objectives": [{ "id": "o1", "text": "…", "summary": "3 Sätze für den Spickzettel", "source": { "page": 5, "quote": "…" } }],
    "pretest":  [/* Fragen */],
    "story": { "title": "…", "setting": "…", "scenes": [{ "objective": "o1", "title": "…", "text": "…", "concept": "…" }], "ending": "…" },
    "posttest": [/* Fragen */],
    "review":   [/* Fragen */]
  },
  "verified": false,
  "verificationNotes": []
}
```

Fragetypen: `mc` (`options`, `correct` als Zahl = Einfachauswahl oder Liste wie `[0, 2]` = Mehrfachauswahl, „mehrere Antworten möglich“), `cloze` (`___` im `prompt`, `answers`), `open` (`modelAnswer`, `rubric`). Jede Frage hat `id`, `objective`, `level` (`remember|understand|apply|transfer`), `explanation` und `source`.

Geteilte Kurse (`.lorebook.json`) enthalten `{ "lorebookCourse": 1, "course": {…}, "chapters": [/* Kapitel im Format oben */] }`.

## Lizenz

[GNU Affero General Public License v3.0](LICENSE) (oder neuer). Du darfst Lorebook nutzen, verändern und weitergeben. Wer eine veränderte Fassung verbreitet oder als Webdienst anbietet, muss deren Quellcode ebenfalls unter der AGPL offenlegen.

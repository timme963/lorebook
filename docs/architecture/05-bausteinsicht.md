# 5 Bausteinsicht

Für Entwickler: woraus Lorebook besteht, wo welche Daten liegen und welche Grenzen gelten.

## Überblick

```mermaid
C4Container
  title Lorebook – Container
  Person(learner, "Lernende")
  System_Boundary(device, "Gerät der Lernenden") {
    Container(web, "Web-App", "React, TypeScript, Vite; PWA mit Service Worker", "Oberfläche und gesamte Fachlogik")
    Container(android, "Android-App", "Capacitor", "derselbe Build in einer WebView, dazu Benachrichtigungen und native Sprache")
    ContainerDb(idb, "IndexedDB", "Dexie", "Kurse, Kapitel, Karten, Fortschritt, PDFs; primärer Speicher")
  }
  System_Boundary(supa, "Supabase (Frankfurt)") {
    Container(auth, "Auth", "Supabase Auth", "Accounts mit E-Mail und Passwort")
    ContainerDb(pg, "Postgres", "PostgREST, RLS, Trigger", "records, record_usage")
  }
  Container_Ext(pages, "Cloudflare Pages", "statisches Hosting", "Website, lorebook.apk, version.json")

  Rel(learner, web, "nutzt")
  Rel(learner, android, "nutzt")
  Rel(web, idb, "liest und schreibt")
  Rel(android, idb, "liest und schreibt")
  Rel(web, auth, "meldet an", "HTTPS")
  Rel(web, pg, "synchronisiert", "HTTPS/JSON")
  Rel(android, pg, "synchronisiert", "HTTPS/JSON")
  Rel(web, pages, "wird geladen von", "HTTPS")
  Rel(android, pages, "prüft version.json", "HTTPS")
```

Die gesamte Fachlogik läuft im Client. Supabase speichert nur eine Kopie und setzt drei Regeln durch: nur eigene
Zeilen, neuerer Stand gewinnt, Speichergrenze pro Account.

## Repository

| Pfad                            | Inhalt                                                                                                                 |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `src/lib/`                      | Fachlogik und Datenzugriff ohne Oberfläche, gruppiert unten                                                            |
| `src/pages/`, `src/components/` | Oberfläche (React); eine Seite pro Route                                                                               |
| `e2e/`                          | Browser-Tests (Playwright)                                                                                             |
| `supabase/migrations/`          | Datenbankschema als angewendete Migrationen, in Reihenfolge                                                            |
| `android/`                      | von Capacitor erzeugtes Android-Projekt; `app/build.gradle` liest Versionsnummer und Signierschlüssel aus der Umgebung |
| `scripts/`                      | Deploy-Hilfen, Lizenzliste, Link-Check, einmalige Einrichtung des Signierschlüssels                                    |
| `assets/`, `public/`            | Quellbilder für Icons bzw. statische Dateien der Website                                                               |

## Bausteine in `src/lib/`

| Gruppe | Module                                                                      | Aufgabe                                                                                                     |
| ------ | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Format | `schema`, `importer`, `prompts`, `math`                                     | Kapitelformat (zod), Einlesen und Reparieren von Chat-Antworten, Prompt-Texte, Formeln                      |
| Lernen | `courses`, `srs`, `exam`, `insights`, `sheet`, `progress`                   | Import ins Modell, Antwortprüfung, FSRS-Planung, Probeklausur, Schwachstellen, Spickzettel, XP und Lerntage |
| Daten  | `db`, `backup`, `share`, `sync`, `supabase`                                 | IndexedDB mit Änderungszeitstempeln, Sicherungsdatei, Kurs teilen, Synchronisierung                         |
| Gerät  | `platform`, `config`, `reminders`, `speech`, `voiceAnswer`, `theme`, `i18n` | Web oder App, Build-Konfiguration, Erinnerungen, Vorlesen und Spracheingabe, Hell/Dunkel, Sprache           |
| Inhalt | `demo`                                                                      | Demo-Kapitel auf Deutsch und Englisch, folgt der gewählten Sprache                                          |

Abhängigkeiten zeigen nur nach unten: Seiten nutzen `lib`, `lib` nutzt keine Seiten. Innerhalb von `lib` ist `db` die
Basis, auf der alles mit Daten aufsetzt; `sync` kennt die Fachmodule nicht, sondern nur Tabellen und Zeilen.

## Datenmodell auf dem Gerät

IndexedDB über Dexie, Datenbank `lorebook`. Die Typen stehen in [`db.ts`](../../src/lib/db.ts).

| Tabelle      | Inhalt                                                                                               | Schlüssel                     | Synchronisiert |
| ------------ | ---------------------------------------------------------------------------------------------------- | ----------------------------- | -------------- |
| `courses`    | Titel, Quelle, Prüfungstermin, Stern, Position in der Liste                                          | Slug des Titels               | ja             |
| `chapters`   | importierter Inhalt (Lernziele, Fragen, Story) und Fortschritt (Phase, Antworten, Punkte)            | `<kurs>:<kapitelnummer>`      | ja             |
| `cards`      | eine Karte pro Frage mit FSRS-Zustand und Fälligkeit                                                 | `<kapitel>:<frage-id>`        | ja             |
| `meta`       | XP und Lerntage pro Gerät, Ergebnisse der Probeklausur                                               | frei, z. B. `xp:<gerät>`      | ja             |
| `reviews`    | Protokoll jeder Bewertung                                                                            | fortlaufend                   | nein           |
| `pdfs`       | das hinterlegte PDF eines Kurses                                                                     | Kurs                          | nein, nie      |
| `local`      | Geräte-ID, Sync-Zustand, Erinnerungszeit                                                             | frei, z. B. `sync:pushCursor` | nein           |
| `tombstones` | Löschvermerke; bleiben, bis die Zeile neuer vom Server zurückkommt oder lokale Daten gelöscht werden | `<tabelle>:<id>`              | als Löschung   |

- **Sprechende Schlüssel statt Zufalls-IDs**: Importiert man dasselbe Kapitel auf zwei Geräten, entsteht dieselbe
  Zeile, und der Sync führt sie zusammen, statt zwei Kopien anzulegen. Ein erneuter Import desselben Kapitels ersetzt
  es entsprechend ([Import](06-laufzeitsicht.md#kapitel-importieren)).
- **Inhalt und Fortschritt in einer Zeile**: Ein Kapitel ist für den Sync ein Datensatz. Das hält den Abgleich
  einfach, lädt aber bei jeder Antwort das ganze Kapitel hoch ([Kapitel 11](11-risiken-und-technische-schulden.md#ganze-zeilen-im-sync)).
- **Kartenzustand im älteren Feldformat**: Gespeichert wird der FSRS-Zustand mit den Feldnamen von ts-fsrs 5, damit
  Geräte mit älterer App-Version synchronisierte Karten weiter lesen können. `srs.ts` rechnet an seiner Grenze in das
  Format des aktuellen Schedulers um.
- **Einstellungen ohne Wert für andere Geräte** (Sprache, Hell/Dunkel, Stimmen) liegen im `localStorage`, nicht in
  IndexedDB.

## Datenmodell in der Cloud

Eine generische Tabelle für alle synchronisierten Zeilen
([ADR 0004](../adr/0004-sync-ueber-generische-tabelle-mit-lww.md)); das Schema steht in
[`supabase/migrations/`](../../supabase/migrations/).

| Objekt                          | Zweck                                                                                                                                          |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `public.records`                | `(user_id, tbl, id)` als Schlüssel, `data` (jsonb, die lokale Zeile samt `_ts`), `deleted`, `updated_at` (vom Server gesetzt)                  |
| Trigger `records_lww`           | verwirft Updates mit älterem `_ts` und solche ohne Änderung, setzt `updated_at`                                                                |
| Trigger `records_usage`         | führt den Speicherverbrauch pro Account in `public.record_usage` und lehnt Schreiben über der Grenze ab                                        |
| `records_data_size`             | Größenlimit pro Datensatz ([Grenzen](#grenzen))                                                                                                |
| Funktion `delete_own_account()` | löscht den eigenen Account samt aller Zeilen                                                                                                   |
| RLS                             | `records`: lesen und schreiben nur mit eigener `user_id`; `record_usage`: kein Zugriff für Nutzer, sonst könnten sie ihren Zähler zurücksetzen |

## Frontend

- **Routing über den Hash** (`#/course/…`, [`router.ts`](../../src/router.ts)): Cloudflare Pages und die Android-App
  liefern immer dieselbe `index.html`, ohne Umleitungsregeln. Alte Links wie `#/boss/<kurs>` bleiben gültig und führen
  zur Probeklausur.
- **Daten in die Oberfläche** über `useLiveQuery` von Dexie: Eine Seite beobachtet ihre Abfrage und rendert neu, wenn
  sich die Daten ändern, auch wenn die Änderung vom Sync kommt.
- **Zustand ohne Bibliothek**: Sync-Status, Sprache und Spracheinstellungen sind kleine Stores mit
  `useSyncExternalStore`.
- **Ein Stylesheet** (`styles.css`) mit Farbtokens für Hell und Dunkel; Formeln rendert KaTeX, nachgeladen erst, wenn
  ein Kapitel Formeln enthält.

## Grenzen

| Grenze                               | Wert                        | Wo                       |
| ------------------------------------ | --------------------------- | ------------------------ |
| Größe eines Datensatzes in der Cloud | 1 MiB                       | Constraint auf `records` |
| Speicher pro Account                 | 20 MiB, beim Löschen +1 MiB | Trigger `records_usage`  |
| Zeilen pro Upload-Anfrage            | 200                         | `sync.ts`                |
| Zeilen pro Download-Seite            | 500                         | `sync.ts`                |
| angezeigte Formatfehler beim Import  | 25                          | `importer.ts`            |

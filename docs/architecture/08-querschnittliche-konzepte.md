# 8 Querschnittliche Konzepte

Für Entwickler: Regeln und Mechanismen, die quer durch alle Bausteine gelten.

## Anmeldung und Rollen

- **Account** mit E-Mail und Passwort über Supabase Auth, nur nötig für den Sync. Nach der Registrierung muss die
  Adresse per Link bestätigt werden. Der Link führt auf `#/account` der Website; die App entfernt die angehängten
  Tokens aus der Adresse und meldet nicht automatisch an. Angemeldet wird immer mit dem Passwort, auch in der
  Android-App, in der ein Link aus der Mail ohnehin im Browser aufgeht.
- **Sitzung**: Supabase speichert sie im Gerät und erneuert sie selbst; Abmelden beendet nur die Sitzung, die
  Lerndaten bleiben.
- **Eine Rolle**: Jeder Account sieht und ändert nur seine eigenen Zeilen. Durchgesetzt wird das in der Datenbank per
  Row Level Security, denn der Publishable Key steht öffentlich im JavaScript ([Supabase](schnittstellen/supabase.md#zugriff-und-schlüssel)).
- **Keine Admin-Funktionen in der App.** Betreiber arbeiten im Supabase-Dashboard ([Betrieb](../betrieb/README.md)).

## Datenschutz

Rechtlich maßgeblich ist die Datenschutzerklärung der App (`#/datenschutz`, Quelle
[`Legal.tsx`](../../src/pages/Legal.tsx)). Sie muss angepasst werden, wenn eine Verarbeitung dazukommt, etwa ein
eigener Mailanbieter. Technisch gilt:

- **Ohne Account** verlassen Lerndaten das Gerät nicht. Es gibt kein Tracking, keine Analyse und keine Fehlerberichte
  an einen Server.
- **PDFs** bleiben immer lokal, auch mit Account. Zum Lernen auf einem anderen Gerät reichen die importierten
  Inhalte; das PDF braucht nur, wer dort Zitate im Original nachschlagen will.
- **KI-Chats** nutzen Lernende in ihrem eigenen Konto; Lorebook ist daran technisch nicht beteiligt
  ([ADR 0001](../adr/0001-keine-ki-aufrufe-in-der-app.md)).

### Aufbewahrung und Löschung

| Daten                                              | Ort                      | Aufbewahrung                                                                 | Löschung                                                                                                     |
| -------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Kurse, Kapitel, Karten, Fortschritt, PDFs          | Gerät (IndexedDB)        | bis Lernende sie löschen                                                     | Kurs löschen, „Alle Daten auf diesem Gerät löschen“, Browserdaten löschen                                    |
| Löschvermerke auf dem Gerät (Schlüssel und `_ts`)  | Gerät (`tombstones`)     | bis die Zeile neuer vom Server zurückkommt oder lokale Daten gelöscht werden | „Alle Daten auf diesem Gerät löschen“, „Lokale Daten löschen und diesen Account laden“, Browserdaten löschen |
| Sicherung vor dem ersten Sync                      | Gerät (`local`)          | wie oben                                                                     | wie oben                                                                                                     |
| Kopie der Lerndaten                                | Supabase, `records`      | solange der Account besteht                                                  | einzelne Zeilen per Sync; alles sofort mit „Account löschen“                                                 |
| Löschvermerke (`deleted`, nur Schlüssel und `_ts`) | Supabase, `records`      | solange der Account besteht                                                  | mit dem Account                                                                                              |
| Speicherverbrauch                                  | Supabase, `record_usage` | solange der Account besteht                                                  | mit dem Account (Fremdschlüssel mit `on delete cascade`)                                                     |
| E-Mail, Passwort-Hash, Zeitpunkte                  | Supabase Auth            | solange der Account besteht                                                  | „Account löschen“                                                                                            |
| Anmeldeprotokolle (IP-Adresse, Browserkennung)     | Supabase                 | kurz; die Dauer legt Supabase fest                                           | automatisch                                                                                                  |
| Verbindungsdaten beim Laden der Website            | Cloudflare               | legt Cloudflare fest                                                         | automatisch                                                                                                  |

Begründung der Fristen: Die Cloud-Kopie existiert nur, damit der Account auf mehreren Geräten lernen kann; sie wird
also genau so lange gebraucht, wie der Account besteht. Löschvermerke müssen so lange bleiben, damit ein Gerät, das
lange offline war, eine Löschung noch mitbekommt. Eine automatische Löschung inaktiver Accounts gibt es nicht
([Kapitel 11](11-risiken-und-technische-schulden.md#inaktive-accounts)).

**Betroffenenrechte**: Auskunft und Datenübertragbarkeit über die Sicherungsdatei, die alle Lerndaten enthält;
Löschung über „Account löschen“; Berichtigung durch Bearbeiten in der App. Anfragen per E-Mail bearbeiten Betreiber im
Supabase-Dashboard ([Betrieb](../betrieb/README.md#laufender-betrieb)).

## Konfiguration

Was je Installation verschieden ist, kommt beim Bauen aus `VITE_*`-Variablen; die Liste mit Erklärung steht in
[`.env.example`](../../.env.example), gelesen und geprüft wird sie an einer Stelle in
[`config.ts`](../../src/lib/config.ts).

- **Zur Build-Zeit**, weil die Website nur aus statischen Dateien besteht und keinen Server hat, der Werte zur Laufzeit
  einsetzen könnte. Die Android-App bekommt die Werte über denselben Build.
- **Öffentlich**: Alle Werte landen im JavaScript. Geheimnisse haben dort nichts zu suchen; die Sicherheit der Daten
  hängt an Row Level Security, nicht am Key.
- **Ein Fork ohne Werte** baut eine App ohne Account, ohne Update-Hinweis und mit „[bitte ergänzen]“ im Impressum,
  statt fremdes Backend und fremdes Impressum zu übernehmen. Eine gesetzte, aber ungültige Adresse wird mit Warnung in
  der Konsole ignoriert, statt die App beim Laden abstürzen zu lassen.
- **Datenschutzerklärung** passt sich an: Ohne Supabase-Werte entfallen Account und Supabase darin.

## Mehrsprachigkeit

- Oberfläche, Prompts, Fehlermeldungen des Imports und Demo-Kapitel gibt es auf Deutsch und Englisch, übersetzt
  direkt im Code mit `tr('Deutsch', 'English')` ([ADR 0007](../adr/0007-texte-inline-uebersetzt.md)), Mehrzahl über
  `plural(n, …)`. Texte außerhalb von Komponenten müssen beim Gebrauch ausgewertet werden, deshalb sind Listen wie
  `STORY_STYLES()` oder `LEVEL_LABEL()` Funktionen statt Konstanten; ein Sprachwechsel rendert die ganze App neu.
- Die Sprache gilt pro Gerät (`localStorage`) und wird nicht synchronisiert; Standard ist die Sprache des Browsers.
- Lerninhalte entstehen in der Sprache des PDFs, unabhängig von der Oberfläche.
- Impressum und Datenschutzerklärung gibt es nur auf Deutsch; die englische Oberfläche weist darauf hin.

## Vorlesen und Spracheingabe

- **Im Browser** über die Web Speech API, **in der App** über Capacitor-Plugins für Sprachausgabe und -erkennung von
  Android ([`speech.ts`](../../src/lib/speech.ts)).
- **Sprache pro Text**: Weil Lerninhalte in einer anderen Sprache sein können als die Oberfläche, erkennt die App die
  Sprache jedes vorgelesenen Texts an häufigen Wörtern.
- **Lange Texte** werden in Abschnitten vorgelesen, weil Chrome lange Äußerungen nach etwa 15 Sekunden abbricht.
- **Antworten per Sprache** ([`voiceAnswer.ts`](../../src/lib/voiceAnswer.ts)) verstehen Buchstaben, Ordnungszahlen
  und den Inhalt einer Option, dazu „weiß nicht“, „stopp“ und die Bewertungen der Wiederholung.
- **Datenschutz**: Online-Stimmen und die Spracherkennung schicken Text bzw. Aufnahme an den Anbieter des Browsers oder
  von Android; Lorebook speichert nur den erkannten Text als Antwort.

## Offline und lokaler Speicher

- Der Service Worker hält alle App-Dateien vor; nach dem ersten Laden startet die Web-App ohne Netz.
- Beim Start bittet die App den Browser per `navigator.storage.persist()`, die Daten nicht zu verdrängen. Garantiert
  ist das nicht ([Kapitel 11](11-risiken-und-technische-schulden.md#browser-kann-lokale-daten-löschen)); die
  Sicherungsdatei und der Sync sind die Absicherung.

## Fehler und Logging

- **Erwartbare Fehler** zeigt die Oberfläche als Text in der gewählten Sprache: Importfehler mit Pfad im JSON,
  Anmeldefehler nach Code bzw. Meldung von Supabase übersetzt, Sync-Fehler im Status.
- **Hintergrundaufgaben** (Erinnerungen, Nachplanen beim Start, Demo-Kapitel) fangen ihre Fehler und schreiben sie mit dem
  Präfix `[lorebook]` in die Konsole. `console.log` ist im ausgelieferten Code nicht erlaubt (ESLint).
- **Kein Logging an einen Server**: Fehler auf Geräten erfahren Betreiber nur, wenn Lernende sie melden. Auf
  Serverseite gibt es nur die Protokolle von Supabase ([Betrieb](../betrieb/README.md#logs)).

## Zeit

- `_ts` kommt von der Uhr des Geräts und entscheidet Konflikte; `updated_at` setzt der Server und steuert nur das
  Abholen. So hängt die Vollständigkeit des Abholens nicht an den Uhren der Geräte.
- Lerntage und Prüfungstermine sind Kalendertage in der lokalen Zeitzone (`YYYY-MM-DD`); ein Prüfungstermin gilt ab
  0 Uhr Ortszeit.
- Fälligkeiten von Karten sind Millisekunden seit 1970 und damit unabhängig von Zeitzonen.

## Tests

| Ebene                | Werkzeug                    | Was                                                                                                      |
| -------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------- |
| Fachlogik            | Vitest, `src/lib/*.test.ts` | Import und Reparatur, Antwortprüfung, Serie und Level, Probeklausur, Prompts, Formeln, Sprachantworten   |
| Oberfläche mit Daten | Playwright, `e2e/`          | Demo-Kapitel durchspielen, Wiederholung, Fragen bearbeiten, Probeklausur, Teilen, Kursliste, Spickzettel |
| Datenbank            | von Hand                    | jede Schemaänderung in einer zurückgerollten Transaktion gegen das echte Schema                          |

Beide automatischen Ebenen laufen ohne Supabase. Der Sync gegen einen echten Server ist nicht automatisch getestet
([Kapitel 11](11-risiken-und-technische-schulden.md#sync-ohne-automatischen-test)).

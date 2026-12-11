# 3 Kontextabgrenzung

Für Entwickler: mit wem Lorebook Daten austauscht und auf welchem Weg. Die Eigenheiten je Partner stehen auf den
Schnittstellen-Seiten.

## Überblick

```mermaid
C4Context
  title Lorebook im Kontext
  Person(learner, "Lernende", "lernen mit dem eigenen Kurs-PDF")
  System(lorebook, "Lorebook", "Web-App (PWA) und Android-App; Daten lokal im Gerät")
  System_Ext(chat, "KI-Chat", "Claude, ChatGPT, Gemini … im Konto der Lernenden")
  System_Ext(supabase, "Supabase", "Anmeldung und Datenbank, Frankfurt")
  System_Ext(pages, "Cloudflare Pages", "liefert Website, APK und version.json aus")
  System_Ext(speech, "Sprachdienste", "Vorlesen und Spracheingabe von Browser bzw. Android")

  Rel(learner, chat, "lädt PDF und Prompt hoch, kopiert die Antwort")
  Rel(learner, lorebook, "kopiert Prompts, fügt Antworten ein, lernt")
  Rel(lorebook, supabase, "Anmeldung, Synchronisierung", "HTTPS")
  Rel(lorebook, pages, "lädt App bzw. prüft auf Updates", "HTTPS")
  Rel(lorebook, speech, "Text bzw. Aufnahme", "Browser-/Android-API")
```

Lorebook selbst hat keinen Server. Alles, was die App tut, läuft auf dem Gerät; die Pfeile oben sind die einzigen
Stellen, an denen Daten es verlassen.

## Partner

| Partner                  | Was fließt                                                                                   | Weg                                                   | Details                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------- |
| Lernende                 | Kursmaterial (PDF, bleibt lokal), Antworten, Bewertungen                                     | Oberfläche                                            | Hilfe in der App                                                      |
| KI-Chat                  | Prompt und PDF hin, Kapitel als JSON zurück                                                  | Zwischenablage: Lernende kopieren in beide Richtungen | [KI-Chats](schnittstellen/ki-chats.md)                                |
| Supabase                 | E-Mail und Passwort; Kopie von Kursen, Kapiteln, Karten und Fortschritt                      | HTTPS (Auth-API, PostgREST)                           | [Supabase](schnittstellen/supabase.md)                                |
| Cloudflare Pages         | die App selbst; in der Android-App nur `version.json` und die APK                            | HTTPS                                                 | [Verteilungssicht](07-verteilungssicht.md)                            |
| Sprachdienste            | Text zum Vorlesen, Aufnahme zur Erkennung; bei Online-Stimmen bzw. Erkennung an den Anbieter | Web Speech API bzw. Capacitor-Plugins                 | [Sprache](08-querschnittliche-konzepte.md#vorlesen-und-spracheingabe) |
| GitHub (nur Entwicklung) | Quellcode, CI, gebaute APK                                                                   | `git`, `gh`                                           | [Verteilungssicht](07-verteilungssicht.md#pipeline)                   |

**KI-Chats** sind eine Schnittstelle ohne Technik: Lorebook schickt nichts an einen Anbieter, sondern formuliert
Prompts so, dass jedes gängige Modell ein Kapitel im erwarteten Format liefert, und repariert beim Einfügen die
typischen Fehler der Modelle. Welche das sind und wie die App sie abfängt, steht in
[schnittstellen/ki-chats.md](schnittstellen/ki-chats.md).

**Supabase** liefert Anmeldung und eine Postgres-Tabelle, die über die REST-Schnittstelle direkt aus der App
beschrieben wird. Die Regeln, die sonst ein eigener Server durchsetzen würde (nur eigene Daten, neuerer Stand gewinnt,
Speichergrenze), liegen als Row Level Security und Trigger in der Datenbank. Eigenheiten wie der eingeschränkte
Mailversand stehen in [schnittstellen/supabase.md](schnittstellen/supabase.md).

**Cloudflare Pages** liefert nur statische Dateien aus. Die Android-App fragt dort `version.json` ab, um auf Updates
hinzuweisen, und lädt die neue APK von dort.

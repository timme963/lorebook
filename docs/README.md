# Lorebook – Dokumentation

Lorebook ist eine Lern-App für Studierende: Aus dem eigenen Kurs-PDF entstehen in einem KI-Chat Vorabfragen, eine
Story und Wiederholungskarten, die Lorebook abfragt und nach einem Gedächtnismodell wieder vorlegt. Wo du anfängst,
hängt davon ab, was du vorhast:

| Ich will …                                                        | Lies                                                                                                                                            |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Lorebook benutzen: Kapitel anlegen, lernen, wiederholen           | die Hilfe in der App, „So funktioniert Lorebook“ ([online](https://lorebook-9yf.pages.dev/#/help)); Quelle: [`Help.tsx`](../src/pages/Help.tsx) |
| Lorebook betreiben: ausliefern, Supabase pflegen, Störungen lösen | [Betrieb](betrieb/README.md)                                                                                                                    |
| an Lorebook entwickeln                                            | [CONTRIBUTING](../CONTRIBUTING.md) für Abläufe, dann Architektur Kapitel 1, 4 und 6                                                             |
| wissen, warum etwas grundsätzlich so entschieden ist              | [ADRs](architecture/09-architekturentscheidungen.md)                                                                                            |

Die Bedienung steht nur in der App: Dort lesen Lernende sie, offline, auf Deutsch und Englisch und immer passend zur
installierten Version. Eine zweite Fassung unter `docs/` liefe ihr hinterher.

## Architektur

Gegliedert nach [arc42](https://arc42.org), beschreibt Lorebook so, wie es jetzt ist, und wird mit dem Code
aktualisiert. Nur Kapitel mit Inhalt stehen hier.

| Kapitel                                                                                  | Inhalt                                                               |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [1 Einführung und Ziele](architecture/01-einfuehrung-und-ziele.md)                       | Aufgabe, Qualitätsziele, Beteiligte                                  |
| [2 Randbedingungen](architecture/02-randbedingungen.md)                                  | kostenlose Tarife, Plattformen, ein Entwickler                       |
| [3 Kontextabgrenzung](architecture/03-kontextabgrenzung.md)                              | Lernende, KI-Chats, Supabase, Cloudflare, Sprachdienste              |
| [4 Lösungsstrategie](architecture/04-loesungsstrategie.md)                               | Grundansätze und welchem Qualitätsziel sie dienen                    |
| [5 Bausteinsicht](architecture/05-bausteinsicht.md)                                      | Repository, Datenmodell lokal und in der Cloud, Aufbau des Frontends |
| [6 Laufzeitsicht](architecture/06-laufzeitsicht.md)                                      | Import, Lernen, Wiederholung, Probeklausur, Synchronisierung         |
| [7 Verteilungssicht](architecture/07-verteilungssicht.md)                                | Website, Android-App, Pipeline, Versionen                            |
| [8 Querschnittliche Konzepte](architecture/08-querschnittliche-konzepte.md)              | Anmeldung, Datenschutz, Konfiguration, Sprachen, Fehler, Tests       |
| [9 Architekturentscheidungen](architecture/09-architekturentscheidungen.md)              | Index der ADRs                                                       |
| [10 Qualitätsanforderungen](architecture/10-qualitaetsanforderungen.md)                  | prüfbare Szenarien                                                   |
| [11 Risiken und technische Schulden](architecture/11-risiken-und-technische-schulden.md) | bekannte Grenzen und offene Punkte                                   |
| [12 Glossar](architecture/12-glossar.md)                                                 | Begriffe der App und ihre Namen im Code                              |

Zum Nachschlagen: die Eigenheiten der [KI-Chats](architecture/schnittstellen/ki-chats.md) und von
[Supabase](architecture/schnittstellen/supabase.md). Die C4-Schaubilder stehen als Mermaid direkt in den Kapiteln
[3](architecture/03-kontextabgrenzung.md#überblick) und [5](architecture/05-bausteinsicht.md#überblick), weil GitHub
sie dort rendert.

## Prüfen und als PDF

| Befehl                 | Was                                                                                                                                                                                                         | Wo                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `npm run format:check` | Format der Doku (Prettier), zusammen mit dem Code                                                                                                                                                           | Teil von `npm run check`, blockiert                     |
| `npm run docs:links`   | alle relativen Links in README, CONTRIBUTING und `docs/` samt Überschriften-Ankern, dazu Verweise aus dem Code auf `docs/…`                                                                                 | Teil von `npm run check`, blockiert                     |
| `npm run docs:pdf`     | erzeugt `docs/lorebook-dokumentation.pdf` aus allen Dokumenten unter `docs/` samt [Third-Party-Notices](../THIRD-PARTY-NOTICES.md); rendert jedes Diagramm, bricht bei einem kaputten Link oder Diagramm ab | CI-Job `e2e`, blockiert; das PDF wird nicht eingecheckt |
| `npm run docs:impact`  | nennt die Dokumente, die eine Änderung betreffen kann, nach [`impact-map.json`](impact-map.json)                                                                                                            | CI-Job `docs-impact` in Pull Requests, nur Hinweis      |

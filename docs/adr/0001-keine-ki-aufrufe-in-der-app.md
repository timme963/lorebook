# 0001 – Lorebook ruft keine KI auf

Status: Accepted · 2026-11-15

## Kontext

Die Lerninhalte (Lernziele, Fragen, Story) müssen aus dem PDF der Lernenden entstehen, und dafür braucht es ein
Sprachmodell. Aufrufe über eine API kosten pro Anfrage und brauchen einen Schlüssel. Viele Studierende haben ein
Chat-Abo oder einen kostenlosen Chat-Zugang, aber keinen API-Zugang. Lorebook soll weder Lernende noch Betreiber etwas
kosten, und Kursmaterial soll nicht über Server des Betreibers laufen.

## Betrachtete Optionen

| Option                                         | Vorteile                                                                                                                      | Nachteile                                                                                           |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Prompts für den eigenen Chat der Lernenden** | keine laufenden Kosten und keine Schlüssel; kein Backend für die Erzeugung; das PDF geht nur an den selbst gewählten Anbieter | mehr Handarbeit; Qualität hängt am gewählten Modell; der Import muss Modellfehler reparieren        |
| KI-API über einen eigenen Server               | ein Klick statt Kopieren; einheitliches Modell und Format                                                                     | Kosten wachsen mit jeder Nutzung; Server und Schlüssel nötig; PDFs laufen über eigene Infrastruktur |
| API-Schlüssel der Lernenden in der App         | keine Kosten für den Betreiber; kein Kopieren                                                                                 | die meisten haben keinen API-Zugang; ein Schlüssel im Browser ist schlecht geschützt                |
| Lokales Modell im Browser                      | Daten bleiben auf dem Gerät; keine Kosten                                                                                     | zu schwach für lange PDFs; großer Download                                                          |

## Entscheidung

Prompts für den eigenen Chat. Nur diese Option kostet niemanden etwas und braucht weder Server noch Schlüssel; die
Handarbeit gleicht ein Import aus, der die typischen Fehler der Modelle selbst repariert.

## Konsequenzen

- Prompts, Schema und Formatversion müssen zusammenpassen
  ([KI-Chats](../architecture/schnittstellen/ki-chats.md#format)).
- Die Qualität sichern Zitat und Seite pro Frage, Prompt B in einem zweiten Chat und das Bearbeiten in der App.
- Abgeschnittene Antworten setzen Lernende im Chat fort.
- Neu bewerten, wenn Lernende günstig an API-Zugänge kommen oder Browser leistungsfähige Modelle mitbringen.

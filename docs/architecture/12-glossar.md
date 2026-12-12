# 12 Glossar

Für alle, die Begriffe aus App und Code zuordnen wollen: was ein Begriff bedeutet und wie er im Code heißt.

| Begriff                 | Bedeutung                                                                                                | Im Code                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Kurs                    | ein Fach bzw. PDF mit seinen Kapiteln, optional mit Prüfungstermin                                       | `CourseRow`, Tabelle `courses`               |
| Kapitel                 | eine Lerneinheit aus einem Seitenbereich des PDFs, im Ganzen von der KI erzeugt                          | `ChapterRow`, `ChapterContent`               |
| Lernziel                | was man nach dem Kapitel können soll; jede Frage und jede Story-Szene gehört zu einem                    | `objective`                                  |
| Vorabfragen             | Fragen vor der Story                                                                                     | `pretest`                                    |
| Story                   | der Stoff als Geschichte, eine Szene pro Lernziel                                                        | `story`, `scenes`                            |
| Nachfragen              | Fragen nach der Story                                                                                    | `posttest`                                   |
| Wiederholungsfragen     | zusätzliche Fragen nur für die Wiederholung                                                              | `review`                                     |
| Karte                   | eine Frage in der Wiederholung mit ihrem Planungszustand                                                 | `CardRow`, Tabelle `cards`                   |
| Ebene                   | Anspruch einer Frage: erinnern, verstehen, anwenden, übertragen                                          | `level`                                      |
| FSRS                    | Gedächtnismodell, das den nächsten Termin einer Karte plant (Bibliothek ts-fsrs)                         | `srs.ts`                                     |
| Abrufwahrscheinlichkeit | geschätzte Chance, eine Karte jetzt zu wissen; Grundlage der Schwachstellen                              | `retrievability`                             |
| Probeklausur            | gemischte Prüfung über alle abgeschlossenen Kapitel mit Zeitlimit                                        | `exam`; ältere Daten und Links nutzen `boss` |
| Spickzettel             | pro Lernziel drei Sätze, druckbar                                                                        | `summary`, `Sheet`                           |
| Prompt A, Prompt B      | Prompt zum Erzeugen bzw. Prüfen eines Kapitels                                                           | `generatePrompt`, `verifyPrompt`             |
| Gliederung              | optionaler Prompt, der das PDF in Kapitel mit Seitenbereichen aufteilt                                   | `outlinePrompt`                              |
| geprüft                 | Kapitel ist mit Prompt B gegen das PDF geprüft                                                           | `verified`                                   |
| XP, Level, Serie        | Belohnung für Lernen; Serie = Lerntage in Folge, ein freier Tag erlaubt                                  | `progress.ts`                                |
| `_ts`                   | Änderungszeitstempel einer Zeile in Millisekunden; der höhere gewinnt beim Sync                          | `db.ts`                                      |
| Löschvermerk            | Eintrag, der eine Löschung an andere Geräte weitergibt                                                   | Tombstone, Tabelle `tombstones`              |
| Installation            | eine betriebene Instanz von Lorebook mit eigener Website, eigenem Supabase-Projekt und eigenem Impressum | `VITE_*`-Werte                               |

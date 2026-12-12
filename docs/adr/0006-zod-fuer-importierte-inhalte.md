# 0006 – zod prüft importierte Inhalte und liefert die Typen

Status: Accepted · 2026-11-15

## Kontext

Kapitel kommen als JSON aus einem Sprachmodell und sind damit nicht vertrauenswürdig: Felder fehlen, Typen stimmen
nicht, Verweise zeigen ins Leere. Die Struktur ist tief verschachtelt und hat drei Fragetypen mit eigenen Feldern.
Fehler müssen so genau benannt werden, dass das Modell sie per Korrektur-Prompt beheben kann, auf Deutsch oder
Englisch. Dieselbe Struktur braucht der übrige Code als TypeScript-Typen.

## Betrachtete Optionen

| Option                                                                         | Vorteile                                                                                                                                                          | Nachteile                                                                                       |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **zod-Schema als einzige Definition** ([`schema.ts`](../../src/lib/schema.ts)) | Prüfung und Typ aus einer Quelle; Fehlerpfade wie `chapter.posttest[3].correct` gehen direkt in den Korrektur-Prompt; Regeln über mehrere Felder stehen am Schema | Laufzeit-Abhängigkeit im Bundle; die Sprache der Meldungen muss vor jedem Import gesetzt werden |
| Handgeschriebene Type Guards                                                   | keine Abhängigkeit                                                                                                                                                | doppelte Definition neben den Typen; schlechtere Meldungen                                      |
| JSON Schema mit ajv                                                            | Standardformat, auch für andere Werkzeuge lesbar                                                                                                                  | Typen müssen getrennt erzeugt werden; Meldungen eignen sich schlecht für Lernende               |
| Nur ein Typ-Cast                                                               | kein Code                                                                                                                                                         | Fehler zeigen sich erst später als Absturz in der Oberfläche                                    |

## Entscheidung

zod. Die Daten sind nicht vertrauenswürdig und tief verschachtelt; nur mit dem Schema bekommen Typ, Prüfung und
verständliche Meldung dieselbe Quelle. Geprüft wird an der Grenze: beim Import von Kapiteln, geteilten Kursen und
Zusammenfassungen.

## Konsequenzen

- Schema, Prompts und `FORMAT_VERSION` ändern sich nur gemeinsam.
- Die Fehlermeldungen folgen der Sprache der Oberfläche, auch nach einem Wechsel zur Laufzeit.
- Neu bewerten, wenn das Format so klein würde, dass sich eine Bibliothek nicht mehr lohnt.

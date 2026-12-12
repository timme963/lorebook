# 0007 – Texte direkt im Code übersetzt

Status: Accepted · 2026-11-15

## Kontext

Lorebook gibt es auf Deutsch und Englisch. Neben kurzen Texten der Oberfläche gibt es lange: Prompts, Hilfe,
Demo-Kapitel, Datenschutzhinweise. Beide Sprachen schreibt derselbe Entwickler, Übersetzer gibt es nicht.

## Betrachtete Optionen

| Option                                                                                      | Vorteile                                                                                                                            | Nachteile                                                                                                                                                    |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`tr('Deutsch', 'English')` an der Stelle des Texts** ([`i18n.ts`](../../src/lib/i18n.ts)) | der Text steht neben dem Code, der ihn zeigt; der Compiler erzwingt beide Sprachen; keine Schlüssel und keine Bibliothek zu pflegen | eine dritte Sprache heißt jeden Aufruf anfassen; Übersetzen braucht Zugang zum Code; Texte außerhalb von Komponenten müssen beim Gebrauch ausgewertet werden |
| Schlüsseldateien mit einer i18n-Bibliothek (i18next, react-intl)                            | beliebig viele Sprachen; Übersetzen ohne Code                                                                                       | Schlüssel und Dateien pflegen; fehlende Übersetzungen fallen erst zur Laufzeit auf; Aufwand ohne Nutzen bei zwei Sprachen                                    |

## Entscheidung

`tr` direkt im Code, lange Texte als eigene Funktion oder Komponente je Sprache. Bei
zwei Sprachen und einem Autor bleibt so jeder Text dort, wo er gebraucht wird, und keiner kann fehlen.

## Konsequenzen

- Texte außerhalb von Komponenten werden erst beim Gebrauch ausgewertet
  ([Mehrsprachigkeit](../architecture/08-querschnittliche-konzepte.md#mehrsprachigkeit)).
- Beide Sprachen liegen im Bundle.
- Neu bewerten bei einer dritten Sprache: Dann lohnt sich der Umbau auf Schlüsseldateien.

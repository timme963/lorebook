# 0007 – Texte direkt im Code übersetzt

Status: Accepted · 2026-11-15

## Kontext

Lorebook gibt es auf Deutsch und Englisch. Neben kurzen Texten der Oberfläche gibt es lange: Prompts, Hilfe,
Demo-Kapitel, Datenschutzhinweise. Beide Sprachen schreibt derselbe Entwickler, Übersetzer gibt es nicht.

## Entscheidung

- Kurze Texte stehen dort, wo sie gebraucht werden, als `tr('Deutsch', 'English')`, Mehrzahl über
  `plural(n, …)` ([`i18n.ts`](../../src/lib/i18n.ts)).
- Lange Texte sind je Sprache eine eigene Funktion oder Komponente (Prompts, Hilfe, Demo-Kapitel).
- Die gewählte Sprache gilt pro Gerät; ein Wechsel rendert die ganze App neu.

## Begründung

- Der Text steht neben dem Code, der ihn zeigt; man liest beide Sprachen auf einen Blick.
- Der Compiler erzwingt beide Sprachen, weil `tr` beide Argumente verlangt; fehlende oder verwaiste Schlüssel gibt es
  nicht.
- Kein Benennen von Schlüsseln, keine Bibliothek.

## Verworfene Alternativen

- Schlüsseldateien mit einer i18n-Bibliothek (i18next, react-intl): Schlüssel und Dateien pflegen, fehlende
  Übersetzungen fallen erst zur Laufzeit auf, Aufwand ohne Nutzen bei zwei Sprachen.

## Konsequenzen

- Texte außerhalb von Komponenten müssen beim Gebrauch ausgewertet werden, nicht beim Laden des Moduls; deshalb sind
  Listen wie `STORY_STYLES()` oder `LEVEL_LABEL()` Funktionen statt Konstanten.
- Wer übersetzen will, braucht Zugang zum Code.
- Beide Sprachen liegen im Bundle.
- Neu bewerten bei einer dritten Sprache: Dann lohnt sich der Umbau auf Schlüsseldateien.

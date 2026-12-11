# 0006 – zod prüft importierte Inhalte und liefert die Typen

Status: Accepted

## Kontext

Kapitel kommen als JSON aus einem Sprachmodell und sind damit nicht vertrauenswürdig: Felder fehlen, Typen stimmen
nicht, Verweise zeigen ins Leere. Die Struktur ist tief verschachtelt und hat drei Fragetypen mit eigenen Feldern.
Fehler müssen so genau benannt werden, dass das Modell sie per Korrektur-Prompt beheben kann, auf Deutsch oder
Englisch. Dieselbe Struktur braucht der übrige Code als TypeScript-Typen.

## Entscheidung

- Das Format ist einmal als zod-Schema definiert ([`schema.ts`](../../src/lib/schema.ts)).
- Das Schema prüft an der Grenze, beim Import von Kapiteln, geteilten Kursen und Zusammenfassungen.
- Die TypeScript-Typen entstehen daraus per `z.infer`.
- Fehlermeldungen kommen aus den Sprachpaketen von zod und eigenen Texten in der Sprache der Oberfläche.

## Begründung

- Eine Quelle für Prüfung und Typ, die nicht auseinanderlaufen können.
- Fehlerpfade wie `chapter.posttest[3].correct` gehen unverändert in den Korrektur-Prompt.
- Regeln über mehrere Felder (zeigt `correct` auf eine vorhandene Option?) stehen direkt am Schema.

## Verworfene Alternativen

- Handgeschriebene Type Guards: doppelte Definition neben den Typen, schlechtere Meldungen.
- JSON Schema mit ajv: Typen müssten getrennt erzeugt werden, die Meldungen eignen sich schlechter für Lernende.
- Nur ein Typ-Cast: Fehler zeigten sich erst später als Absturz in der Oberfläche.

## Konsequenzen

- zod ist eine Laufzeit-Abhängigkeit im Bundle.
- Schema, Prompts und `FORMAT_VERSION` ändern sich nur gemeinsam.
- Weil die Sprache zur Laufzeit wechseln kann, setzt jeder Import vorher die Sprache von zod (`applyZodLocale`).
- Neu bewerten, wenn das Format so klein würde, dass eine Bibliothek sich nicht mehr lohnt.

# Schnittstelle KI-Chats

Es gibt keine technische Verbindung: Lernende kopieren einen Prompt aus Lorebook und ihr PDF in einen KI-Chat
(Claude, ChatGPT, Gemini o. ä.) und die Antwort zurück ([ADR 0001](../../adr/0001-keine-ki-aufrufe-in-der-app.md)).
Der Vertrag besteht aus den Prompts ([`prompts.ts`](../../../src/lib/prompts.ts)) und dem Format, das
[`schema.ts`](../../../src/lib/schema.ts) prüft. Hier steht, was die Modelle anders liefern als verlangt, und was
Lorebook daraus macht. Grenzen der Chats selbst stehen in [Kapitel 2](../02-randbedingungen.md#kosten-und-tarife).

## Format

Ein Kapitel ist ein JSON-Objekt; maßgeblich ist das Schema, hier die Kurzfassung:

```jsonc
{
  "lorebook": 1,
  "course": { "title": "…", "source": "…" },
  "chapter": {
    "number": 1, "title": "…", "pages": [3, 17],
    "objectives": [{ "id": "o1", "text": "…", "summary": "3 Sätze für den Spickzettel", "source": { "page": 5, "quote": "…" } }],
    "pretest":  [/* Fragen */],
    "story": { "title": "…", "setting": "…", "scenes": [{ "objective": "o1", "title": "…", "text": "…", "concept": "…" }], "ending": "…" },
    "posttest": [/* Fragen */],
    "review":   [/* Fragen */]
  },
  "verified": false,
  "verificationNotes": []
}
```

Fragetypen: `mc` (`options`, `correct` als Zahl = Einfachauswahl oder Liste wie `[0, 2]` = Mehrfachauswahl), `cloze`
(`___` im `prompt`, `answers`), `open` (`modelAnswer`, `rubric`). Jede Frage hat `id`, `objective`, `level`
(`remember|understand|apply|transfer`), `explanation` und `source`.

Geteilte Kurse (`.lorebook.json`) enthalten `{ "lorebookCourse": 1, "course": {…}, "chapters": [/* Kapitel */] }`.

**Versionierung**: `lorebook` trägt die Formatversion (`FORMAT_VERSION`). Ändert sich das Format, ändern sich Schema,
Prompts und Version gemeinsam, sonst erzeugen die Prompts Kapitel, die der Import ablehnt.

## Text um das JSON

Modelle schreiben gern einen Satz davor oder danach und setzen das JSON in einen Codeblock. Der Import nimmt den Inhalt
des ersten Codeblocks, sonst alles von der ersten `{` bis zur letzten `}`.

## Typografische Anführungszeichen

Manche Chats ersetzen `"` durch `„“` oder `“”`, auch außerhalb von Zeichenketten. Der Import tauscht sie nur dort zurück,
wo sie wie JSON-Syntax stehen (nach `{`, `,`, `:`, `[` oder vor `:`, `,`, `}`, `]`), damit Anführungszeichen im Text
erhalten bleiben, und meldet die Korrektur als Warnung.

## Einfache Backslashes in Formeln

Formeln stehen als LaTeX in den Texten, und JSON verlangt dort doppelte Backslashes. Modelle schreiben oft einfache.
Zwei Folgen:

- `\(` oder `\alpha` sind ungültige Escapes, das JSON lässt sich nicht lesen. Der Import verdoppelt solche Backslashes
  vor dem Parsen.
- `\frac`, `\nu`, `\theta` beginnen mit gültigen Escapes (`\f`, `\n`, `\t`) und werden still zu Steuerzeichen. Nach dem
  Parsen stellt [`math.ts`](../../../src/lib/math.ts) sie innerhalb von Formeln wieder her.

Der Import versucht das JSON zuerst unverändert, dann mit korrigierten Backslashes, mit korrigierten
Anführungszeichen und mit beidem, und meldet jede Korrektur als Warnung.

## Abgeschnittene Antworten

Ein Kapitel kann länger sein als die maximale Antwortlänge des Chats. Dann endet das JSON mitten im Text, und der
Import meldet „Kein gültiges JSON“ mit dem Hinweis, im Chat „weiter“ zu schreiben und beide Teile zusammen einzufügen.
Prompt A bereitet das vor: Er beschränkt die Antwort auf ein Kapitel und verlangt, nach „weiter“ genau an der
Abbruchstelle fortzusetzen.

## Formatfehler

Passt das JSON nicht zum Schema oder verweist eine Frage auf ein unbekanntes Lernziel, zeigt der Import die Fehler mit
Pfad (`chapter.posttest[3].correct: …`) und erzeugt einen Korrektur-Prompt. Dieser verlangt, nur die genannten Fehler
zu beheben und das vollständige JSON erneut auszugeben. Die Fehlertexte kommen aus zod in der Sprache der Oberfläche.

## Erfundene Inhalte

Modelle erfinden Fakten, Seitenzahlen und Zitate. Lorebook begegnet dem auf drei Wegen:

- Jedes Lernziel und jede Frage nennt PDF-Seite und wörtliches Zitat; die App zeigt beides an, mit hinterlegtem PDF
  auch die Seite selbst. Liegt eine Seite außerhalb des Kapitels, warnt der Import.
- Prompt B prüft das Kapitel in einem neuen Chat erneut gegen das PDF, ohne den Verlauf der Erzeugung, und gibt es
  korrigiert mit `verified: true` und Anmerkungen zurück. Ungeprüfte Kapitel bekommen beim Import eine Warnung.
- Was trotzdem falsch ist, korrigieren Lernende direkt in der App.

## Zu leichte Fragen

Prompt A verlangt mindestens 30 % Anwendungs- und Transferfragen und beschreibt, was eine Transferfrage ausmacht; der
Import warnt, wenn ein Kapitel darunter bleibt. Prompt B prüft zusätzlich, ob die Musterantwort einer Transferfrage
zwingend aus dem Konzept folgt.

## Sprache

Prompts gibt es in der Sprache der Oberfläche. Die Inhalte entstehen in der Sprache des PDFs; Prompt A verlangt das
ausdrücklich.

## Nachträgliche Zusammenfassungen

Kapitel aus der Zeit vor dem Spickzettel haben keine `summary` pro Lernziel. Dafür erzeugt
[`sheet.ts`](../../../src/lib/sheet.ts) einen kleinen Prompt mit den Lernzielen, dessen Antwort
`{ "summaries": [{ "id": "o1", "summary": "…" }] }` die App den Lernzielen zuordnet.

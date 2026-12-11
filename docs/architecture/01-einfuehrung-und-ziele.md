# 1 Einführung und Ziele

Für alle, die Lorebook kennenlernen: was es leistet, woran es sich messen lässt und für wen es gebaut ist.

## Aufgabe

Lorebook hilft Studierenden, ein Kurs-PDF so zu lernen, dass es bis zur Prüfung hängen bleibt. Pro Kapitel läuft
derselbe Ablauf:

1. **Vorabfragen** zu Stoff, den man noch nicht kennt. Wer vorher rät, merkt sich die Antwort danach besser.
2. **Story**: Der Stoff des Kapitels als zusammenhängende Geschichte in einem frei wählbaren Stil, eine Szene pro
   Lernziel.
3. **Nachfragen**: dieselben Lernziele noch einmal, jetzt mit dem Wissen aus der Story.
4. **Wiederholung**: Alle Fragen des Kapitels werden Karten, die nach dem Gedächtnismodell FSRS kurz vor dem Vergessen
   wiederkommen, spätestens zwei Tage vor dem Prüfungstermin des Kurses.

Dazu kommen eine Probeklausur über alle abgeschlossenen Kapitel, ein Spickzettel mit drei Sätzen pro Lernziel und eine
Ansicht der Schwachstellen. Die Begründung des Ablaufs für Lernende steht in der Hilfe der App („Warum so?“).

Die Inhalte erzeugt nicht Lorebook selbst. Lernende laden ihr PDF mit einem Prompt aus der App in ihren eigenen
KI-Chat und fügen die Antwort wieder ein ([ADR 0001](../adr/0001-keine-ki-aufrufe-in-der-app.md)). Jede Frage nennt
Zitat und PDF-Seite, und ein zweiter Prompt lässt die Inhalte in einem neuen Chat gegen das PDF prüfen.

## Qualitätsziele

In dieser Reihenfolge; prüfbare Szenarien dazu stehen in [Kapitel 10](10-qualitaetsanforderungen.md).

| Ziel             | Bedeutung                                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| Datensparsamkeit | Ohne Account verlässt nichts das Gerät, PDFs nie. Mit Account liegt nur eine Kopie der Lerndaten in der EU.           |
| Keine Kosten     | Weder Lernende noch Betreiber zahlen: keine KI-Aufrufe, keine eigenen Server, nur kostenlose Tarife.                  |
| Offline nutzbar  | Lernen und Wiederholen funktionieren ohne Netz; die Synchronisierung holt nach, sobald wieder Netz da ist.            |
| Korrekte Inhalte | Was die KI erzeugt, ist an Quelle und Seite gebunden, wird beim Import geprüft und lässt sich in der App korrigieren. |
| Forkbar          | Ein Fork baut ohne eigene Konfiguration eine funktionierende App, ohne fremdes Backend oder fremdes Impressum.        |

## Beteiligte

| Wer                   | Erwartung                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------ |
| Lernende              | lernen mit ihrem eigenen Material, auf Handy und PC, ohne Kosten und ohne dass ihre Daten ausgewertet werden |
| Betreiber             | Lorebook mit wenig Aufwand ausliefern und betreuen; eine Installation, ein Entwickler                        |
| Forks und Mitwirkende | den Code verstehen, eine eigene Installation aufsetzen und Änderungen per Pull Request einbringen            |

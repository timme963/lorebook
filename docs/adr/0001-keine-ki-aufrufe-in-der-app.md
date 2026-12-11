# 0001 – Lorebook ruft keine KI auf

Status: Accepted · 2026-11-15

## Kontext

Die Lerninhalte (Lernziele, Fragen, Story) müssen aus dem PDF der Lernenden entstehen, und dafür braucht es ein
Sprachmodell. Aufrufe über eine API kosten pro Anfrage und brauchen einen Schlüssel. Viele Studierende haben ein
Chat-Abo oder einen kostenlosen Chat-Zugang, aber keinen API-Zugang. Lorebook soll weder Lernende noch Betreiber etwas
kosten, und Kursmaterial soll nicht über Server des Betreibers laufen.

## Entscheidung

- Lorebook ruft kein Sprachmodell auf, weder vom Client noch von einem Server.
- Die App liefert fertige Prompts: Gliederung, Prompt A zum Erzeugen eines Kapitels, Prompt B zum Prüfen, dazu
  Korrektur- und Zusammenfassungs-Prompts.
- Lernende nutzen sie mit ihrem PDF im Chat ihrer Wahl und fügen die Antwort als JSON ein; die App prüft und repariert
  sie.

## Begründung

- Keine laufenden Kosten und keine Schlüssel, die verwaltet oder geschützt werden müssen.
- Kein Backend für die Erzeugung; die App bleibt eine statische Website.
- Das PDF geht nur an den Anbieter, den die Lernenden selbst gewählt haben, zu dessen Bedingungen.
- Lernende nutzen das stärkste Modell, das ihnen zur Verfügung steht; bessere Modelle wirken sofort, ohne Änderung an
  Lorebook.

## Verworfene Alternativen

- Server ruft eine KI-API auf: Kosten wachsen mit jeder Nutzung, Server und Schlüssel nötig, PDFs liefen über eigene
  Infrastruktur.
- Eigener API-Schlüssel der Lernenden in der App: Die meisten haben keinen, und ein Schlüssel im Browser ist schlecht
  geschützt.
- Lokales Modell im Browser: zu schwach für lange PDFs und ein großer Download.

## Konsequenzen

- Mehr Handarbeit: Prompt kopieren, PDF hochladen, Antwort zurückkopieren, für geprüfte Inhalte ein zweiter Chat.
- Der Import muss die typischen Fehler der Modelle abfangen ([KI-Chats](../architecture/schnittstellen/ki-chats.md)),
  und Prompts, Schema und Formatversion müssen zusammenpassen.
- Die Qualität hängt am gewählten Modell. Zitat und Seite pro Frage, Prompt B und das Bearbeiten in der App gleichen
  das aus.
- Neu bewerten, wenn Lernende günstig an API-Zugänge kommen oder Browser leistungsfähige Modelle mitbringen.

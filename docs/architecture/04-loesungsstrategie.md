# 4 Lösungsstrategie

Für Entwickler, die verstehen wollen, warum Lorebook so gebaut ist: die Grundansätze und welchem
[Qualitätsziel](01-einfuehrung-und-ziele.md#qualitätsziele) sie dienen. Die Begründungen stehen in den ADRs.

| Ansatz                                                                                                        | dient                             | Entscheidung                                                     |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------- |
| Kein Sprachmodell in der App; fertige Prompts für den eigenen Chat und ein Import, der Modellfehler repariert | Keine Kosten, Datensparsamkeit    | [ADR 0001](../adr/0001-keine-ki-aufrufe-in-der-app.md)           |
| IndexedDB ist der primäre Speicher, der Account nur ein optionaler Abgleich                                   | Offline nutzbar, Datensparsamkeit | [ADR 0002](../adr/0002-lokal-zuerst.md)                          |
| Kein eigener Server: Zugriff, Konflikte und Speichergrenze setzt die Datenbank selbst durch                   | Keine Kosten                      | [ADR 0003](../adr/0003-supabase-als-backend.md)                  |
| Eine generische Sync-Tabelle, der neuere Stand gewinnt pro Zeile                                              | Offline nutzbar                   | [ADR 0004](../adr/0004-sync-ueber-generische-tabelle-mit-lww.md) |
| Eine Codebasis für Web und Android, verteilt über die eigene Website                                          | Keine Kosten                      | [ADR 0005](../adr/0005-web-app-mit-capacitor-und-apk.md)         |
| Jede Frage trägt Zitat und PDF-Seite; ein zweiter Prompt prüft, Lernende korrigieren in der App               | Korrekte Inhalte                  | [KI-Chats](schnittstellen/ki-chats.md#erfundene-inhalte)         |
| Ein Schema prüft jeden Import und liefert die Typen                                                           | Korrekte Inhalte                  | [ADR 0006](../adr/0006-zod-fuer-importierte-inhalte.md)          |
| Konfiguration zur Build-Zeit; ohne Werte läuft die App ohne Account und fremdes Impressum                     | Forkbar                           | [Konfiguration](08-querschnittliche-konzepte.md#konfiguration)   |
| Statische Website mit Service Worker, keine Server-Logik                                                      | Offline nutzbar, Keine Kosten     | [Verteilungssicht](07-verteilungssicht.md#topologie)             |

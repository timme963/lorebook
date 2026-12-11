# 9 Architekturentscheidungen

Für alle, die eine Entscheidung hinterfragen: grundsätzliche, schwer umkehrbare Entscheidungen stehen als ADR unter [`docs/adr/`](../adr/). Ändert sich eine
Entscheidung, entsteht ein neuer ADR, der den alten ablöst.

| ADR                                                          | Entscheidung                                                   | Status   | Datum      |
| ------------------------------------------------------------ | -------------------------------------------------------------- | -------- | ---------- |
| [0001](../adr/0001-keine-ki-aufrufe-in-der-app.md)           | Lorebook ruft keine KI auf; Lernende nutzen ihren eigenen Chat | Accepted | 2026-11-15 |
| [0002](../adr/0002-lokal-zuerst.md)                          | Daten lokal im Gerät, Account nur optional für den Sync        | Accepted | 2026-11-15 |
| [0003](../adr/0003-supabase-als-backend.md)                  | Supabase statt eines eigenen Servers                           | Accepted | 2026-11-15 |
| [0004](../adr/0004-sync-ueber-generische-tabelle-mit-lww.md) | Sync über eine generische Tabelle, neuerer Stand gewinnt       | Accepted | 2026-11-15 |
| [0005](../adr/0005-web-app-mit-capacitor-und-apk.md)         | eine Web-App, für Android in Capacitor, APK über die Website   | Accepted | 2026-11-15 |
| [0006](../adr/0006-zod-fuer-importierte-inhalte.md)          | zod prüft importierte Inhalte und liefert die Typen            | Accepted | 2026-11-15 |
| [0007](../adr/0007-texte-inline-uebersetzt.md)               | Texte direkt im Code übersetzt statt über Schlüsseldateien     | Accepted | 2026-11-15 |

# 0003 – Supabase statt eines eigenen Servers

Status: Accepted · 2026-11-15

## Kontext

Der optionale Sync ([ADR 0002](0002-lokal-zuerst.md)) braucht Accounts und einen Speicher, auf den nur der jeweilige
Account zugreifen darf. Ein Entwickler betreut Lorebook in seiner Freizeit; ein eigener Server müsste trotzdem
gehostet, aktualisiert und überwacht werden. Die Daten sollen in der EU liegen, und der Betrieb soll nichts kosten.

## Betrachtete Optionen

| Option                                                  | Vorteile                                                                                                                                                   | Nachteile                                                                                                    |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Supabase (Auth und Postgres, direkt aus dem Client)** | kein eigener Server; Row Level Security setzt den Zugriff in der Datenbank durch, auch bei öffentlichem Key; kostenloser Tarif mit Rechenzentrum in der EU | die Sicherheit hängt vollständig an RLS und Rechten; Serverlogik nur als SQL; Grenzen des kostenlosen Tarifs |
| Eigener API-Server                                      | volle Kontrolle über Logik und Fehlerbehandlung; Geheimnisse bleiben auf dem Server                                                                        | Hosting, Updates und Überwachung; laufende Kosten; Bereitschaft für ein Freizeitprojekt                      |
| Firebase                                                | ausgereiftes SDK mit Offline-Cache; großzügiger kostenloser Tarif                                                                                          | eigene Regelsprache und Dokumentendatenbank statt SQL; stärkere Bindung an einen Anbieter                    |
| Selbst gehostetes Backend wie PocketBase                | keine Bindung an einen Anbieter; günstig                                                                                                                   | braucht wieder einen eigenen Server; Betrieb und Backups selbst                                              |

## Entscheidung

Supabase. Es ist die einzige Option ohne eigenen Server, die Zugriffsregeln in SQL ausdrückt; das Schema bleibt
gewöhnliches Postgres, steht als Migrationen im Repository und ließe sich mitnehmen.

## Konsequenzen

- Jede Schemaänderung prüft RLS und Rechte mit
  ([Supabase](../architecture/schnittstellen/supabase.md#zugriff-und-schlüssel)).
- Regeln wie „neuerer Stand gewinnt“ und die Speichergrenze sind Trigger in der Datenbank.
- Es gelten die Grenzen des kostenlosen Tarifs, darunter Pausieren und eingeschränkter Mailversand
  ([Kapitel 2](../architecture/02-randbedingungen.md#kosten-und-tarife)).
- Neu bewerten, wenn die Nutzerzahl den kostenlosen Tarif sprengt oder Serverlogik nötig wird, die sich nicht in SQL
  fassen lässt.

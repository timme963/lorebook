# 0003 – Supabase statt eines eigenen Servers

Status: Accepted · 2026-11-15

## Kontext

Der optionale Sync ([ADR 0002](0002-lokal-zuerst.md)) braucht Accounts und einen Speicher, auf den nur der jeweilige
Account zugreifen darf. Ein Entwickler betreut Lorebook in seiner Freizeit; ein eigener Server müsste trotzdem
gehostet, aktualisiert und überwacht werden. Die Daten sollen in der EU liegen, und der Betrieb soll nichts kosten.

## Entscheidung

- Supabase stellt Anmeldung (Supabase Auth) und Datenbank (Postgres über PostgREST); der Client spricht beide direkt
  an.
- Regeln, die sonst ein Server durchsetzen würde, liegen in der Datenbank: Row Level Security für den Zugriff, Trigger
  für Konflikte und Speichergrenze, eine Funktion zum Löschen des eigenen Accounts.
- Das Projekt liegt in Frankfurt im kostenlosen Tarif; das Schema steht als Migrationen im Repository.

## Begründung

- Kein eigener Server, also nichts zu hosten oder zu patchen.
- Postgres mit RLS lässt die Datenbank selbst durchsetzen, dass jeder nur seine Zeilen sieht, auch bei öffentlichem
  Key.
- Kostenloser Tarif, Rechenzentrum in der EU, Auftragsverarbeitungsvertrag verfügbar.
- Das Schema ist gewöhnliches SQL und ließe sich auf ein anderes Postgres mitnehmen.

## Verworfene Alternativen

- Eigener API-Server: Hosting, Updates und Überwachung für ein Freizeitprojekt.
- Firebase: eigene Regelsprache und Dokumentendatenbank statt SQL, stärkere Bindung an einen Anbieter.
- Selbst gehostetes Backend wie PocketBase: braucht wieder einen eigenen Server.

## Konsequenzen

- Die Sicherheit hängt vollständig an RLS und Rechten; jede Schemaänderung muss sie mitprüfen
  ([Supabase](../architecture/schnittstellen/supabase.md#zugriff-und-schlüssel)).
- Serverlogik gibt es nur als SQL-Trigger und -Funktionen.
- Die Grenzen des kostenlosen Tarifs gelten: Pausieren, 500 MB, keine Backups, eingeschränkter Mailversand
  ([Kapitel 2](../architecture/02-randbedingungen.md#kosten-und-tarife)).
- Neu bewerten, wenn die Nutzerzahl den kostenlosen Tarif sprengt oder Serverlogik nötig wird, die sich nicht in SQL
  fassen lässt.

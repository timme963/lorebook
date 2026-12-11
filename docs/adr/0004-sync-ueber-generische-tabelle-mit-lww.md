# 0004 – Sync über eine generische Tabelle, neuerer Stand gewinnt

Status: Accepted · 2026-11-15

## Kontext

Synchronisiert werden vier lokale Tabellen (Kurse, Kapitel, Karten, `meta`), deren Aufbau sich mit App-Versionen
ändert. Ein Account gehört einer Person, die meist zwei oder drei Geräte nutzt; dass zwei Geräte gleichzeitig dieselbe
Zeile ändern, ist selten. Geräte sind oft offline und gleichen später ab.

## Entscheidung

- Eine Tabelle `records(user_id, tbl, id, data jsonb, deleted, updated_at)` für alle synchronisierten Zeilen; `data`
  ist die lokale Zeile als JSON.
- Jede lokale Änderung bekommt einen Zeitstempel `_ts`; der höhere gewinnt, auf dem Gerät beim Abholen und auf dem
  Server per Trigger.
- Löschungen sind Zeilen mit `deleted = true`.
- Abgeholt wird nach `updated_at`, das der Server setzt.

## Begründung

- Das lokale Schema kann sich ändern, ohne dass der Server eine Migration braucht.
- Ein Satz RLS-Richtlinien für alles; der Sync-Code kennt nur Tabellen und Zeilen, nicht die Fachmodule.
- Neuerer Stand gewinnt pro Zeile: einfach, vorhersehbar und für eine Person mit wenigen Geräten ausreichend.
- Weil der Server die Regel selbst durchsetzt, kann ein Gerät mit veralteten Daten keine neueren überschreiben.

## Verworfene Alternativen

- Eine Servertabelle je lokaler Tabelle: jede lokale Änderung bräuchte eine Migration auf beiden Seiten und eigenen
  Sync-Code.
- CRDTs oder Zusammenführen einzelner Felder: Aufwand und größere Datenmengen ohne Nutzen für einen einzelnen Nutzer.
- Zusammenführen in einer Serverfunktion: Fachlogik in SQL, die zur Client-Logik passen müsste.

## Konsequenzen

- Es werden ganze Zeilen übertragen
  ([Kapitel 11](../architecture/11-risiken-und-technische-schulden.md#ganze-zeilen-im-sync)).
- Zähler, die mehrere Geräte erhöhen, brauchen eine Zeile pro Gerät
  ([Konflikte](../architecture/06-laufzeitsicht.md#konflikte)).
- Die Uhren der Geräte entscheiden Konflikte
  ([Kapitel 11](../architecture/11-risiken-und-technische-schulden.md#uhren-der-geräte-entscheiden-konflikte)).
- Die Datenbank kann den Inhalt nicht sinnvoll abfragen; Grenzen gelten pro Zeile und pro Account
  ([Kapitel 5](../architecture/05-bausteinsicht.md#grenzen)).
- Neu bewerten, wenn Accounts geteilt werden sollen, also mehrere Personen dieselben Daten ändern.

# 0004 – Sync über eine generische Tabelle, neuerer Stand gewinnt

Status: Accepted · 2026-11-15

## Kontext

Synchronisiert werden vier lokale Tabellen (Kurse, Kapitel, Karten, `meta`), deren Aufbau sich mit App-Versionen
ändert. Ein Account gehört einer Person, die meist zwei oder drei Geräte nutzt; dass zwei Geräte gleichzeitig dieselbe
Zeile ändern, ist selten. Geräte sind oft offline und gleichen später ab.

## Betrachtete Optionen

| Option                                                                           | Vorteile                                                                                                                                                                                | Nachteile                                                                                                          |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Eine Tabelle `records` für alle Zeilen, der höhere Zeitstempel `_ts` gewinnt** | das lokale Schema ändert sich ohne Server-Migration; ein Satz RLS-Richtlinien, Sync-Code unabhängig von den Fachmodulen; der Server verhindert, dass ältere Stände neuere überschreiben | es werden ganze Zeilen übertragen; Geräteuhren entscheiden Konflikte; die Datenbank kann den Inhalt nicht abfragen |
| Eine Servertabelle je lokaler Tabelle                                            | Inhalte in der Datenbank abfragbar; Constraints je Feld                                                                                                                                 | jede lokale Änderung braucht Migrationen auf beiden Seiten; eigener Sync-Code je Tabelle                           |
| CRDTs oder Zusammenführen einzelner Felder                                       | keine verlorenen gleichzeitigen Änderungen                                                                                                                                              | viel Aufwand und größere Datenmengen; kein Nutzen für eine einzelne Person                                         |
| Zusammenführen in einer Serverfunktion                                           | eine Stelle für die Konfliktregel                                                                                                                                                       | Fachlogik in SQL, die zur Logik im Client passen muss                                                              |

## Entscheidung

Die generische Tabelle. Weil gleichzeitige Änderungen derselben Zeile selten sind, reicht die einfachste Regel, und
das lokale Schema bleibt frei. Löschungen sind Zeilen mit `deleted = true`, abgeholt wird nach `updated_at` des
Servers.

## Konsequenzen

- Ganze Zeilen im Sync ([Kapitel 11](../architecture/11-risiken-und-technische-schulden.md#ganze-zeilen-im-sync)).
- Zähler, die mehrere Geräte erhöhen, brauchen eine Zeile pro Gerät
  ([Konflikte](../architecture/06-laufzeitsicht.md#konflikte)).
- Grenzen gelten pro Zeile und pro Account ([Kapitel 5](../architecture/05-bausteinsicht.md#grenzen)).
- Neu bewerten, wenn Accounts geteilt werden sollen, also mehrere Personen dieselben Daten ändern.

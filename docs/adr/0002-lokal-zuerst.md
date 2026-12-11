# 0002 – Lokal zuerst, Account optional

Status: Accepted · 2026-11-15

## Kontext

Lernende nutzen Lorebook auf Handy und PC, oft unterwegs ohne verlässliches Netz. Lerndaten sagen viel über eine
Person: was sie studiert, wie gut sie es kann, wann sie lernt. Ein Pflicht-Account wäre eine Hürde und würde alle Daten
auf einem Server sammeln, der betrieben und bezahlt werden muss.

## Entscheidung

- IndexedDB im Gerät ist der primäre Speicher. Die App funktioniert vollständig ohne Account und ohne Netz.
- Ein Account ist optional und dient nur dazu, Daten zwischen eigenen Geräten abzugleichen. Der Abgleich läuft im
  Hintergrund; die Oberfläche wartet nie auf den Server.
- PDFs bleiben immer auf dem Gerät.

## Begründung

- Kein Account nötig, um anzufangen; ohne Account verlässt nichts das Gerät.
- Lernen und Wiederholen funktionieren offline, die Oberfläche reagiert ohne Netzlatenz.
- Der Server speichert nur, was Nutzer mit Account abgleichen wollen; das hält ihn im kostenlosen Tarif.

## Verworfene Alternativen

- Server zuerst, Account Pflicht: nur online nutzbar, alle Daten zentral, Kosten pro Nutzer.
- Nur lokal, Austausch per Datei: Daten zwischen Handy und PC von Hand zu übertragen, ist fehleranfällig und wird
  vergessen.

## Konsequenzen

- Der Abgleich liegt im Client: Änderungszeitstempel, Löschvermerke, Konflikte
  ([Laufzeitsicht](../architecture/06-laufzeitsicht.md#synchronisierung), [ADR 0004](0004-sync-ueber-generische-tabelle-mit-lww.md)).
- Der Browser kann lokale Daten löschen; ohne Account schützen nur Sicherungsdatei und Installation als App
  ([Kapitel 11](../architecture/11-risiken-und-technische-schulden.md#browser-kann-lokale-daten-löschen)).
- Änderungen am lokalen Schema brauchen eine Dexie-Version mit Upgrade, und synchronisierte Daten müssen für ältere
  App-Versionen lesbar bleiben.

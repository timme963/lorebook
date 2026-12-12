# 0002 – Lokal zuerst, Account optional

Status: Accepted · 2026-11-15

## Kontext

Lernende nutzen Lorebook auf Handy und PC, oft unterwegs ohne verlässliches Netz. Lerndaten sagen viel über eine
Person: was sie studiert, wie gut sie es kann, wann sie lernt. Ein Pflicht-Account wäre eine Hürde und würde alle Daten
auf einem Server sammeln, der betrieben und bezahlt werden muss.

## Betrachtete Optionen

| Option                                         | Vorteile                                                                                                                            | Nachteile                                                                                                                                                                   |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lokal zuerst, Account nur für den Abgleich** | ohne Account nutzbar, dann bleiben die Lerndaten auf dem Gerät; offline vollständig nutzbar; Oberfläche ohne Wartezeit auf das Netz | Abgleich mit Zeitstempeln, Löschvermerken und Konflikten im Client; der Browser kann lokale Daten löschen; das lokale Schema muss ältere synchronisierte Daten lesen können |
| Server zuerst, Account Pflicht                 | ein Stand für alle Geräte; einfache Datenhaltung                                                                                    | nur online nutzbar; alle Daten zentral; Kosten pro Nutzer                                                                                                                   |
| Nur lokal, Austausch per Datei                 | kein Server; größtmögliche Datensparsamkeit                                                                                         | Übertragen zwischen Handy und PC von Hand; wird vergessen, Stände laufen auseinander                                                                                        |

## Entscheidung

Lokal zuerst mit optionalem Account. Nur diese Option verbindet Datensparsamkeit mit Offline-Nutzung; den Abgleich
zwischen Geräten bekommt, wer ihn will.

## Konsequenzen

- Der Abgleich liegt im Client ([Synchronisierung](../architecture/06-laufzeitsicht.md#synchronisierung),
  [ADR 0004](0004-sync-ueber-generische-tabelle-mit-lww.md)).
- Ohne Account schützen nur Sicherungsdatei und Installation als App vor dem Löschen durch den Browser
  ([Kapitel 11](../architecture/11-risiken-und-technische-schulden.md#browser-kann-lokale-daten-löschen)).
- Änderungen am lokalen Schema brauchen eine Dexie-Version mit Upgrade.
- Neu bewerten, wenn mehrere Personen gemeinsam an Kursen arbeiten sollen.

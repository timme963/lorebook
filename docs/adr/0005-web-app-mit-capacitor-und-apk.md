# 0005 – Eine Web-App, für Android in Capacitor, APK über die Website

Status: Accepted · 2026-11-15

## Kontext

Lernende nutzen PC, Android-Handys und iPhones. Ein Entwickler betreut alles. Auf dem Handy soll eine tägliche
Erinnerung an fällige Karten kommen, ohne dass dafür ein Server Push-Nachrichten verschickt. Der Play Store verlangt
ein Entwicklerkonto, prüft jede Version und bringt laufende Pflichten mit sich.

## Betrachtete Optionen

| Option                                                                                               | Vorteile                                                                                                                         | Nachteile                                                                                                                        |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Web-App (React, TypeScript, Vite) als PWA, für Android in Capacitor, APK über die eigene Website** | eine Codebasis für alle Plattformen; lokale Erinnerungen ohne Push-Server; ein Update ist ohne Store-Prüfung in Minuten verteilt | Android muss Apps aus dem Browser zulassen; Updates installieren Lernende von Hand; der Signierschlüssel darf nie verloren gehen |
| Native Android-App                                                                                   | beste Einbindung ins System                                                                                                      | zweite Codebasis neben der Web-App                                                                                               |
| Dieselbe App über den Play Store                                                                     | Installation und Updates wie gewohnt                                                                                             | Entwicklerkonto, Prüfung jeder Version, laufende Richtlinienpflichten                                                            |
| Nur PWA, auch auf Android                                                                            | keine APK, kein Schlüssel                                                                                                        | keine verlässliche tägliche Erinnerung ohne Push-Server                                                                          |
| React Native oder Flutter                                                                            | native Oberfläche auf Android und iOS                                                                                            | eigene Oberfläche neben der Web-App                                                                                              |

## Entscheidung

Web-App mit Capacitor und APK über die eigene Website. Sie hält eine Codebasis und bringt trotzdem die tägliche
Erinnerung; ein Store lohnt sich bei wenigen Nutzern nicht. Auf dem iPhone bleibt es bei der PWA.

## Konsequenzen

- Der Signierschlüssel liegt auf dem Entwicklerrechner und als GitHub-Secret, weil die CI die APK baut; der Zugang zu
  Cloudflare bleibt auf dem Entwicklerrechner, weil dort ausgeliefert wird
  ([Betrieb](../betrieb/README.md#einrichtung-einer-installation)).
- Die App weist selbst auf Updates hin; ihre Build-Nummer ist die Laufnummer der CI
  ([Versionen](../architecture/07-verteilungssicht.md#versionen)).
- Neu bewerten, wenn die Nutzerzahl einen Store rechtfertigt oder eine iOS-App nötig wird.

# 2 Randbedingungen

## Kosten und Tarife

Lorebook läuft vollständig in kostenlosen Tarifen. Daraus folgen Grenzen, die die Architektur berücksichtigt:

| Dienst            | Grenze im kostenlosen Tarif                                                                 | Folge für Lorebook                                                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase (Free)   | 500 MB Datenbank, danach nur noch lesend                                                    | höchstens 20 MiB pro Account ([Speicher voll](06-laufzeitsicht.md#speicher-voll)), höchstens 1 MB pro Datensatz                                                     |
| Supabase (Free)   | pausiert Projekte nach einer Woche mit wenig Aktivität                                     | Sync und Anmeldung fallen dann aus, die App selbst nicht ([Betrieb](../betrieb/README.md#störungen))                                                               |
| Supabase (Free)   | eingebauter Mailversand nur an Mitglieder der eigenen Organisation, wenige Mails pro Stunde | Fremde können sich erst mit eigenem SMTP registrieren ([Supabase](schnittstellen/supabase.md#e-mail-versand))                                                      |
| Supabase (Free)   | keine automatischen Datenbank-Backups                                                       | die Daten jedes Accounts liegen ohnehin auf den Geräten; die Sicherungsdatei der App ist das Backup                                                                 |
| Cloudflare Pages  | statische Dateien, keine Server-Logik                                                       | die Website besteht nur aus dem Build; die APK und `version.json` liegen als Dateien daneben                                                                       |
| GitHub Actions    | Artefakte werden nach der eingestellten Frist gelöscht (hier 30 Tage)                       | `npm run deploy` findet ohne Build der letzten 30 Tage keine APK ([Betrieb](../betrieb/README.md#störungen))                                                        |
| KI-Chats          | Antwortlänge pro Nachricht begrenzt, je nach Anbieter und Tarif                             | ein Prompt erzeugt genau ein Kapitel; abgeschnittene Antworten setzt man im Chat fort ([KI-Chats](schnittstellen/ki-chats.md#abgeschnittene-antworten))             |

## Plattformen

- **Browser**: aktuelle Chrome-, Edge-, Firefox- und Safari-Versionen, installierbar als PWA. Die App nutzt IndexedDB,
  Service Worker und die Web Speech API, wo vorhanden.
- **Android**: dieselbe Web-App in Capacitor, mit lokalen Benachrichtigungen und der Sprachausgabe und -erkennung von
  Android. Verteilt als APK über die eigene Website ([ADR 0005](../adr/0005-web-app-mit-capacitor-und-apk.md)).
- **iPhone**: nur als PWA aus Safari. Eine native iOS-App würde ein kostenpflichtiges Apple-Entwicklerkonto
  voraussetzen.

## Organisation

Ein Entwickler betreut Code, Installation und Betrieb in seiner Freizeit. Betriebsaufgaben müssen deshalb selten,
kurz und ohne Bereitschaft auskommen: kein eigener Server, kein Monitoring, Auslieferung mit einem Befehl. Der Code ist
öffentlich unter der AGPL; jede Installation ist für ihr eigenes Impressum und ihre Datenschutzerklärung
verantwortlich ([Konfiguration](08-querschnittliche-konzepte.md#konfiguration)).

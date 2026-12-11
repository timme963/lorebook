# 0005 – Eine Web-App, für Android in Capacitor, APK über die Website

Status: Accepted · 2026-11-15

## Kontext

Lernende nutzen PC, Android-Handys und iPhones. Ein Entwickler betreut alles. Auf dem Handy soll eine tägliche
Erinnerung an fällige Karten kommen, ohne dass dafür ein Server Push-Nachrichten verschickt. Der Play Store verlangt
ein Entwicklerkonto, prüft jede Version und bringt laufende Pflichten mit sich.

## Entscheidung

- Eine Web-App (React, TypeScript, Vite), installierbar als PWA auf PC und iPhone.
- Für Android derselbe Build in Capacitor, ergänzt um Plugins für lokale Benachrichtigungen, Sprachausgabe und
  -erkennung, Teilen und Dateien.
- Die CI baut und signiert die APK; `npm run deploy` legt sie mit `version.json` auf die Website, und die App weist
  selbst auf Updates hin. Kein Play Store, keine native iOS-App.

## Begründung

- Eine Codebasis für alle Plattformen.
- Lokale Benachrichtigungen zu einer festen Uhrzeit braucht es nativ; das Web kann sie ohne Push-Server nicht
  zuverlässig planen.
- Die Website als Quelle braucht kein Store-Konto und keine Prüfung, ein Update ist in Minuten verteilt.

## Verworfene Alternativen

- Native Android-App: zweite Codebasis.
- Play Store: Entwicklerkonto, Prüfung und Richtlinienpflichten ohne Nutzen bei wenigen Nutzern.
- Nur PWA auch auf Android: keine verlässliche tägliche Erinnerung.
- React Native oder Flutter: eigene Oberfläche neben der Web-App.

## Konsequenzen

- Die Installation verlangt, dass Android Apps aus dem Browser zulässt; Updates installieren Lernende von Hand über
  den Hinweis in der App.
- Der Signierschlüssel darf nie verloren gehen, sonst lässt sich keine neue Version über die installierte
  installieren. Er liegt auf dem Entwicklerrechner und als GitHub-Secret, weil die CI die APK baut
  ([Betrieb](../betrieb/README.md#einrichtung-einer-installation)). Der Zugang zu
  Cloudflare bleibt dagegen auf dem Entwicklerrechner, weil das Ausliefern dort stattfindet.
- Die Build-Nummer der App ist die Laufnummer der CI ([Versionen](../architecture/07-verteilungssicht.md#versionen)).
- Neu bewerten, wenn die Nutzerzahl einen Store rechtfertigt oder eine iOS-App nötig wird.

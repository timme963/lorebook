# 11 Risiken und technische Schulden

Für Entwickler und Betreiber: bekannte Grenzen, die Lorebook derzeit hinnimmt, mit ihrer Auswirkung und dem, was
dagegen hilft.

## Neuimport setzt unfertige Kapitel zurück

Wer ein Kapitel erneut importiert, das noch nicht abgeschlossen ist, verliert dessen Fortschritt (Phase und Antworten)
ohne Rückfrage ([Import](06-laufzeitsicht.md#kapitel-importieren)). Abgeschlossene Kapitel behalten ihn. Abhilfe wäre
eine Warnung vor dem Speichern.

## Ganze Zeilen im Sync

Jede Antwort ändert die Kapitelzeile, und der Sync lädt dann das ganze Kapitel samt Inhalt hoch, oft einige zehn
Kilobyte. Die Entprellung von 3 Sekunden fasst schnelle Antworten zusammen; der Server verwirft unveränderte Zeilen.
Bei schlechter Verbindung oder nahe der Speichergrenze fällt das trotzdem ins Gewicht. Abhilfe wäre, Fortschritt und
Inhalt in getrennten Zeilen zu speichern, was eine Migration der lokalen Daten auf allen Geräten bedeutet.

## Uhren der Geräte entscheiden Konflikte

`_ts` stammt von der Uhr des Geräts. Geht eine Uhr deutlich vor, gewinnen dessen Änderungen gegen spätere eines anderen
Geräts, bis dessen Zeitstempel aufholen. Weil eine Person selten auf zwei Geräten gleichzeitig dasselbe ändert und
Geräteuhren in der Regel automatisch gestellt sind, ist das hingenommen.

## Browser kann lokale Daten löschen

IndexedDB gehört dem Browser. Safari löscht den Speicher von Websites, die sieben Tage nicht genutzt wurden; für die
zum Home-Bildschirm hinzugefügte App gilt das nicht. Auch andere Browser können bei Speichermangel räumen, wenn
`navigator.storage.persist()` abgelehnt wurde. Ohne Account und ohne Sicherungsdatei sind die Daten dann weg. Davor
schützen die Installation als App, ein Account oder regelmäßige Sicherungsdateien; die Hilfe der App nennt dieses
Risiko bisher nicht.

## Registrierung für Fremde

Der eingebaute Mailversand von Supabase stellt nur an Mitglieder der eigenen Organisation zu
([Supabase](schnittstellen/supabase.md#e-mail-versand)). Ohne eigenen Mailversand können sich deshalb nur
Mitglieder der Organisation registrieren. Abhilfe: eigener SMTP-Anbieter und dessen Aufnahme in die
Datenschutzerklärung ([Betrieb](../betrieb/README.md#eigener-mailversand)).

## Supabase im kostenlosen Tarif

Das Projekt pausiert nach einer Woche mit wenig Aktivität, und Supabase legt keine Backups an
([Kapitel 2](02-randbedingungen.md#kosten-und-tarife)). Während der Pause scheitern Anmeldung und Sync, die App
läuft lokal weiter. Datenverlust droht nicht, solange die Geräte ihre Daten haben. Supabase warnt etwa eine Woche
vorher per Mail; das Fortsetzen steht im [Betrieb](../betrieb/README.md#störungen).

## Inaktive Accounts

Accounts und ihre Cloud-Daten bleiben, bis Lernende sie löschen. Eine automatische Löschung nach langer Inaktivität
gibt es nicht. Bei wenigen Accounts ist das vertretbar; mit wachsender Zahl braucht es eine Frist und einen Job, der
vorher per Mail warnt.

## Löschvermerke enthalten Kursnamen

Ein Löschvermerk besteht aus Tabelle, Schlüssel und `_ts`. Die Schlüssel von Kursen, Kapiteln und Karten beginnen
mit dem Slug des Kurstitels. Nach dem Löschen eines Kurses bleibt sein Name in dieser Form gespeichert: in der Cloud,
bis der Account gelöscht wird, auf dem Gerät, bis die Zeile neuer vom Server zurückkommt oder lokale Daten
gelöscht werden. Nach dem Hochladen allein werden lokale Löschvermerke nicht entfernt.

## Sync ohne automatischen Test

Unit- und Browser-Tests laufen ohne Supabase. Den Sync prüfen nur die Trigger-Tests in zurückgerollten Transaktionen
beim Ändern des Schemas und der Alltag. Ein Fehler im Zusammenspiel von Client und Server fällt deshalb erst bei der
Nutzung auf. Abhilfe wäre ein Browser-Test gegen ein lokales Supabase (`supabase start`).

## Entwicklung gegen die Produktion

Es gibt nur ein Supabase-Projekt. Wer lokal mit `.env.local` und Account entwickelt, schreibt in die echte Datenbank
([Verteilungssicht](07-verteilungssicht.md#umgebungen)). Abhilfe wäre ein zweites, kostenloses Projekt für die
Entwicklung.

## APK nur 30 Tage abrufbar

GitHub löscht das Artefakt `lorebook-apk` nach 30 Tagen. `npm run deploy` holt immer die APK des letzten erfolgreichen
Laufs auf `main` und scheitert, wenn dessen Artefakt abgelaufen ist; Abhilfe im
[Betrieb](../betrieb/README.md#störungen).

## Daten ohne Verwendung

- Das Bewertungsprotokoll (`reviews`) wird bei jeder Bewertung geschrieben und in die Sicherung übernommen, aber
  nirgends ausgewertet und nicht synchronisiert. Es wächst unbegrenzt.
- Die Sicherung vor dem ersten Sync (`backup:pre-sync`) hat keine Oberfläche zum Zurückspielen; erreichbar ist sie nur
  über die Entwicklerwerkzeuge des Browsers.

## Kompatibilität mit älteren Ständen

Gespeicherte und synchronisierte Daten älterer App-Versionen müssen lesbar bleiben, weil Geräte nicht gleichzeitig
aktualisiert werden. Daraus ergeben sich Altlasten: der Routen-Alias `#/boss/<kurs>`, das Ergebnis der Probeklausur
unter `boss:<kurs>`, Kartenzustände im Feldformat von ts-fsrs 5 und die einmalige Umstellung von XP und Serie auf Werte
pro Gerät. Sie können erst entfallen, wenn kein Gerät mehr ältere Daten liefert, was sich ohne Telemetrie nicht
feststellen lässt.

## Keine Fehlerberichte

Lorebook schickt bewusst keine Fehler oder Nutzungsdaten an einen Server. Probleme auf Geräten bleiben unbemerkt, bis
jemand sie meldet.

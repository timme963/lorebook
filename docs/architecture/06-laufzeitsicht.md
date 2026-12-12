# 6 Laufzeitsicht

Für Entwickler: wie die Kernabläufe starten, welche Entscheidungen sie treffen und was bei Fehlern passiert. Alle
Abläufe laufen im Client. Server-Jobs gibt es nicht; was zeitgesteuert passiert, steht unter
[Zeitgesteuerte Abläufe](#zeitgesteuerte-abläufe).

## Kapitel importieren

**Auslöser**: Lernende fügen auf der Import-Seite die Antwort des KI-Chats ein.

1. **Prompts**: Die App erzeugt bis zu drei Prompts ([`prompts.ts`](../../src/lib/prompts.ts)): optional eine
   Gliederung des PDFs in Kapitel mit Seitenbereichen, dann Prompt A für ein Kapitel (Kurs, Nummer, Titel, Story-Stil)
   und Prompt B, der das erzeugte JSON in einem neuen Chat gegen das PDF prüft und korrigiert zurückgibt.
2. **Erkennen**: Enthält der Text `"lorebookCourse"`, ist es ein [geteilter Kurs](#kurs-teilen), sonst ein Kapitel.
3. **Einlesen** ([`importer.ts`](../../src/lib/importer.ts)): JSON aus der Antwort lösen und die typischen Fehler der
   Modelle reparieren ([KI-Chats](schnittstellen/ki-chats.md)), dann gegen das Schema prüfen.
4. **Querprüfungen**, die das Schema allein nicht leisten:
   - Fehler: doppelte Lernziel- oder Frage-IDs, Fragen und Szenen mit unbekanntem Lernziel.
   - Warnungen: Quellseite außerhalb der Kapitelseiten, Lernziel ohne Story-Szene, weniger als 30 % Anwendungs- und
     Transferfragen, Kapitel noch nicht mit Prompt B geprüft.
5. **Bei Fehlern** zeigt die App höchstens 25 davon und einen Korrektur-Prompt mit genau dieser Liste, den man in
   denselben Chat zurückkopiert. Das Modell korrigiert dann nur das Format, statt das Kapitel neu zu schreiben.
6. **Speichern** ([`courses.ts`](../../src/lib/courses.ts), eine Transaktion): Ist auf der Import-Seite ein Kurs
   gewählt, kommt das Kapitel dorthin; sonst wird der Kurs über den Slug seines Titels gefunden oder angelegt. Das
   Kapitel wird unter `<kurs>:<nummer>` gespeichert.

**Erneuter Import desselben Kapitels**: Ist das Kapitel abgeschlossen, bleiben Fortschritt und Karten erhalten; Karten
von Fragen, die es nicht mehr gibt, werden gelöscht, neue Fragen bekommen Karten. Ist es noch nicht abgeschlossen,
beginnt es von vorn. Die App warnt davor nicht ([Kapitel 11](11-risiken-und-technische-schulden.md#neuimport-setzt-unfertige-kapitel-zurück)).

## Kapitel lernen

Ein Kapitel durchläuft die Phasen `new` → `pretest` → `story` → `posttest` → `done`; Phase, Szene und Antworten liegen
in der Kapitelzeile, sodass ein angefangenes Kapitel auf einem anderen Gerät an derselben Stelle weitergeht.

- Multiple Choice und Lückentext prüft die App selbst. Lückentexte tolerieren Groß- und Kleinschreibung, Umlaute und
  einen Tippfehler pro sechs Zeichen; Antworten mit Ziffern müssen exakt stimmen, damit 130000 nicht als 120000
  durchgeht. Offene Fragen bewerten Lernende anhand von Musterlösung und Bewertungskriterien selbst.
- **Abschluss** (`completeChapter`): Phase `done`, aus allen Fragen des Kapitels werden Karten, beim ersten Abschluss
  gibt es 50 XP. Die Antworten der Nachfragen bestimmen den ersten Termin: richtig beantwortete Karten kommen
  frühestens morgen, falsche sofort in die Wiederholung.

## Wiederholung

**Auslöser**: Lernende öffnen die Wiederholung für alle Kurse, einen Kurs oder dessen Schwachstellen.

1. **Auswahl**: die bis zu 50 am längsten fälligen, nicht gesperrten Karten. Das Schwachstellen-Training nimmt
   stattdessen die höchstens 20 unsichersten Karten aus Lernzielen mit unter 90 % geschätzter Abrufwahrscheinlichkeit
   ([`insights.ts`](../../src/lib/insights.ts)). Beide Runden werden gemischt, damit sich Kapitel abwechseln statt in
   Blöcken zu kommen.
2. **Bewerten** ([`srs.ts`](../../src/lib/srs.ts)): FSRS-6 plant den nächsten Termin mit Ziel 93 % Erinnerung und
   höchstens 90 Tagen Abstand. Hat der Kurs einen Prüfungstermin, wird der Termin auf spätestens zwei Tage davor
   vorgezogen, bei zu knappem Termin auf einen Tag davor. Karte, Protokoll, XP und Lerntag werden in einer Transaktion
   gespeichert.
3. **Gleiche Runde**: Ist eine Karte nach der Bewertung in weniger als einer Stunde wieder fällig, kommt sie in
   derselben Runde nach drei anderen noch einmal. Das gilt immer für „Nochmal“ und bei neuen oder noch lernenden Karten
   oft auch für „Schwer“ und „Gut“, weil FSRS dort in Minuten statt Tagen plant.

**Nachplanen beim Start** (`retuneSchedules`): Bei jedem App-Start und nach einer Änderung des Prüfungstermins werden
Termine, die unter früheren, längeren Einstellungen oder ohne Prüfungstermin geplant wurden, nach vorn gezogen. Das
verschiebt nur nach vorn und lässt Abweichungen unter einer Stunde stehen, damit die Zufallsstreuung von FSRS nicht bei
jedem Start neue Änderungen und damit Uploads erzeugt.

**Fehlerhafte Fragen** lassen sich während der Wiederholung korrigieren oder melden; eine gemeldete Karte ist gesperrt,
bis sie auf der Kursseite korrigiert und freigegeben wird.

## Probeklausur

1. **Fragen** ([`exam.ts`](../../src/lib/exam.ts)): 10, 20 oder 30 aus den Nach- und Wiederholungsfragen aller
   abgeschlossenen Kapitel, mindestens 60 % Anwendung und Transfer, soweit vorhanden, gemischt; Vorabfragen kommen nicht vor.
2. **Zeitlimit**: 1,5 Minuten pro Multiple-Choice- oder Lückentextfrage, 4 Minuten pro offener Frage. Bis zur Abgabe
   gibt es keine Auflösung.
3. **Auswertung**: Die App bewertet, was sie prüfen kann; offene Fragen bewerten Lernende danach selbst. Aus dem Anteil
   ergibt sich eine Note nach der üblichen deutschen Skala, bestanden ab 50 %.
4. **Abschluss** in einer Transaktion: Ergebnis, XP und das Vorziehen jeder nicht voll richtigen Frage in die nächste
   Wiederholung. Bricht etwas ab, bleibt kein halber Versuch zurück.

## Kurs teilen

**Exportieren** ([`share.ts`](../../src/lib/share.ts)): eine Datei `<kurs>.lorebook.json` mit allen Kapiteln in ihrer
aktuellen, auch korrigierten Fassung, ohne Fortschritt und ohne PDF. Auf Handys und in der App öffnet sich das
Teilen-Menü, sonst ein Download.

**Importieren** legt immer einen neuen Kurs an (`statistik`, `statistik-2`, …), alle Kapitel in einer Transaktion.
Einen vorhandenen Kurs mit gleichem Titel fasst der Import nicht an: Ihn zu ersetzen, würde Fortschritt und eigene
Korrekturen der Empfänger überschreiben.

## Sicherung

Die Sicherungsdatei ([`backup.ts`](../../src/lib/backup.ts)) enthält Kurse, Kapitel, Karten, Bewertungsprotokoll und
`meta`, nicht aber PDFs und Gerätedaten. Beim Einspielen werden synchronisierte Tabellen Zeile für Zeile ersetzt statt
geleert: So entstehen für Zeilen, die nicht in der Sicherung stehen, Löschvermerke, und die Cloud übernimmt den Stand
der Sicherung, statt die gelöschten Zeilen beim nächsten Abholen zurückzubringen.

## Synchronisierung

Lokal bleibt IndexedDB der primäre Speicher ([ADR 0002](../adr/0002-lokal-zuerst.md)); der Sync gleicht Zeilen mit der
Tabelle `records` ab ([ADR 0004](../adr/0004-sync-ueber-generische-tabelle-mit-lww.md)). Code:
[`sync.ts`](../../src/lib/sync.ts), Zeitstempel in [`db.ts`](../../src/lib/db.ts).

### Änderungszeitstempel

Jede lokale Änderung an `courses`, `chapters`, `cards` und `meta` bekommt per Dexie-Hook einen Zeitstempel `_ts` in
Millisekunden, mindestens eins mehr als der bisherige Wert der Zeile. So steigt `_ts` einer Zeile auch dann, wenn die
Uhr des Geräts zurückgeht. Eine Löschung legt einen Löschvermerk (Tombstone) mit eigenem `_ts` an, aber nur, wenn die
Transaktion die Tabelle `tombstones` einschließt; sonst warnt die Konsole, und die Löschung erreicht andere Geräte nie.
Jede Löschfunktion öffnet ihre Transaktion deshalb mit `db.tombstones`. Transaktionen, die Serverdaten einspielen, sind
als `__remote` markiert und stempeln nicht, sonst würde jede abgeholte Zeile sofort wieder hochgeladen.

### Auslöser

| Auslöser                                  | Verzögerung                                             |
| ----------------------------------------- | ------------------------------------------------------- |
| Anmeldung oder App-Start mit Sitzung      | sofort, mit erneutem Upload-Versuch bei vollem Speicher |
| lokale Änderung                           | 3 s, entprellt                                          |
| wieder online, App wieder im Vordergrund  | 0,5 s                                                   |
| alle 5 Minuten, solange die App offen ist | sofort                                                  |
| „Jetzt synchronisieren“                   | sofort, mit erneutem Upload-Versuch bei vollem Speicher |

Es läuft immer nur ein Durchgang. Kommt währenddessen ein weiterer Auslöser, folgt genau ein weiterer Durchgang.

### Ablauf eines Durchgangs

1. **Voraussetzungen**: ohne Sitzung Status `off`, ohne Netz `offline`. Gehören die lokalen Daten zu einem anderen
   Account (`sync:user`), stoppt der Sync mit `conflict`, bis Lernende entscheiden: lokale Daten löschen und den
   Account laden oder abmelden. Vermischt wird nie.
2. **Erster Sync auf diesem Gerät**: Vorher legt die App eine Sicherung aller lokalen Daten in `local` ab
   (`backup:pre-sync`).
3. **Abholen**: alle Zeilen mit `updated_at` nach dem letzten gesehenen Wert minus 2 Minuten, in Seiten zu 500,
   sortiert nach `updated_at`, `tbl`, `id`. Pro Seite gilt in einer Transaktion: Ist der lokale Stand (Zeile oder
   Löschvermerk) neuer, bleibt er; sonst wird die Zeile übernommen oder gelöscht.
4. **Hochladen**: alle Löschvermerke und Zeilen mit `_ts` nach dem letzten Upload. Wurde eine Zeile gelöscht und neu
   angelegt, geht nur der neuere Eintrag mit ([Supabase](schnittstellen/supabase.md#upsert-berührt-jede-zeile-nur-einmal)).
   Löschungen gehen zuerst und getrennt hoch, damit sie auch bei vollem Speicher Platz schaffen; danach die übrigen
   Zeilen in Anfragen zu 200.
5. **Fortschritt merken**: Der Upload-Cursor wird auf den Beginn des Hochladens minus 1 ms gesetzt. Was während des
   Uploads geändert wurde, hat einen späteren `_ts` und geht beim nächsten Mal mit.

Die 2 Minuten Überlappung beim Abholen sind nötig, weil `updated_at` beim Schreiben gesetzt wird, die Zeile aber erst
beim Commit sichtbar wird. Eine Transaktion, die länger läuft, kann so eine Zeile mit älterem `updated_at` sichtbar
machen, als das Gerät schon gesehen hat. Doppelt abgeholte Zeilen schaden nicht, weil das Einspielen idempotent ist.

### Konflikte

Der höhere `_ts` gewinnt, auf dem Gerät beim Abholen und auf dem Server per Trigger `records_lww`. Ein älterer Stand
wird dort ohne Fehlermeldung verworfen; das Gerät bekommt den neueren beim nächsten Abholen. Weil ganze Zeilen
gewinnen, würden Zähler, die zwei Geräte gleichzeitig erhöhen, Erhöhungen verlieren. XP und Lerntage liegen deshalb pro
Gerät in eigenen Zeilen (`xp:<gerät>`, `days:<gerät>`) und werden für die Anzeige summiert.

### Speicher voll

Lehnt der Server neue Daten ab, weil der Account die Grenze erreicht hat
([Speichergrenze](schnittstellen/supabase.md#speichergrenze)), wechselt der Status auf `full`. Automatische
Durchgänge laden danach weiter Löschungen hoch, versuchen neue Daten aber erst wieder, wenn seit der Ablehnung etwas
gelöscht wurde; sonst schickte jede Änderung den ganzen Rückstand erneut. Anmeldung, App-Start und „Jetzt synchronisieren“ versuchen es sofort.
Neue Daten bleiben solange nur auf dem Gerät.

### Status

| Status     | Bedeutung                                         | Was passiert bzw. was zu tun ist                                           |
| ---------- | ------------------------------------------------- | -------------------------------------------------------------------------- |
| `off`      | nicht angemeldet oder kein Supabase konfiguriert  | alles bleibt lokal                                                         |
| `idle`     | letzter Durchgang erfolgreich                     | nichts                                                                     |
| `syncing`  | Durchgang läuft                                   | nichts                                                                     |
| `offline`  | kein Netz                                         | startet von selbst, sobald das Gerät wieder online ist                     |
| `error`    | Anfrage gescheitert, Meldung in der Account-Seite | nächster Auslöser versucht es erneut; Cursor bleiben, nichts geht verloren |
| `conflict` | lokale Daten gehören zu einem anderen Account     | Entscheidung der Lernenden auf der Account-Seite                           |
| `full`     | Cloud-Speicher des Accounts voll                  | Kurse löschen, die man nicht mehr braucht; danach läuft der Sync weiter    |

### Account löschen

`delete_own_account()` löscht in der Datenbank alle Zeilen und den Account; der Zähler in `record_usage` verschwindet
mit dem Account. Auf dem Gerät bleiben die Lerndaten, nur die Sync-Zustände werden entfernt, sodass ein späterer neuer
Account mit einem vollständigen Upload beginnt.

## Update der Android-App

Beim Start und bei jeder Rückkehr in die App vergleicht sie ihre Build-Nummer mit `version.json` der Website
([`UpdateBanner.tsx`](../../src/components/UpdateBanner.tsx)). Ist die Nummer dort höher, bietet ein Hinweis den
Download an; der Link öffnet den System-Browser, der die APK an das Installationsprogramm übergibt. Ohne Netz bleibt
der Hinweis einfach aus.

## Zeitgesteuerte Abläufe

Es gibt keine Server-Jobs. Auf dem Gerät laufen:

- **Sync alle 5 Minuten**, solange die App geöffnet ist.
- **Tägliche Erinnerung** (nur Android, [`reminders.ts`](../../src/lib/reminders.ts)): Die App plant lokale
  Benachrichtigungen für die nächsten 14 Tage zur gewählten Uhrzeit, jeweils mit der Zahl der bis dahin fälligen
  Karten; Tage ohne fällige Karten fallen aus. Neu geplant wird beim Start, bei Rückkehr in die App und nach jeder
  Änderung an den Daten. Wer die App 14 Tage nicht öffnet, bekommt danach keine Erinnerung mehr.

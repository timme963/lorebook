# Schnittstelle Supabase

Für Entwickler und Betreiber. Lorebook nutzt Supabase Auth und eine Postgres-Tabelle über PostgREST, beides mit `@supabase/supabase-js` direkt aus
dem Client ([`supabase.ts`](../../../src/lib/supabase.ts), [`sync.ts`](../../../src/lib/sync.ts)). URL und Publishable
Key kommen aus `VITE_SUPABASE_URL` und `VITE_SUPABASE_PUBLISHABLE_KEY`; ohne sie gibt es keinen Account. Das Schema
steht in [`supabase/migrations/`](../../../supabase/migrations/). Hier steht, was Supabase anders macht als erwartet,
und was Lorebook daraus ableitet. Grenzen, die Lorebook hinnimmt:
[Kapitel 11](../11-risiken-und-technische-schulden.md#supabase-im-kostenlosen-tarif).

## Zugriff und Schlüssel

Der Publishable Key steht im ausgelieferten JavaScript und ist damit öffentlich; er erlaubt nur, was die Datenbank für
die Rollen `anon` und `authenticated` freigibt. Deshalb:

- `records` hat Row Level Security mit je einer Richtlinie für Lesen, Anlegen, Ändern und Löschen, jeweils nur bei
  `user_id = auth.uid()`. `user_id` setzt die Datenbank per Default, der Client schickt sie trotzdem mit.
- `anon` hat auf `records` keine Rechte, `authenticated` `SELECT`, `INSERT`, `UPDATE` und `DELETE`, dazu `MAINTAIN`
  aus der Grundvergabe von Supabase (Postgres 17); über die REST-Schnittstelle lässt es sich nicht nutzen.
- `record_usage` hat RLS ohne Richtlinie und keine Rechte für Nutzer; nur der Trigger schreibt dort. Der Security
  Advisor meldet dafür „RLS enabled, no policy“; das ist beabsichtigt.
- Funktionen mit `security definer` setzen `search_path = ''` und sind nur für die Rollen ausführbar, die sie brauchen.

## E-Mail-Versand

Der eingebaute Mailversand von Supabase stellt nur an Mitglieder des Teams der eigenen Supabase-Organisation zu und nur
wenige Mails pro Stunde. Für alle anderen scheitert die Registrierung mit dem Fehlercode
`email_address_not_authorized`; die App zeigt dann „Neue Registrierungen sind hier gerade nicht möglich“ statt der
englischen Servermeldung. Damit sich Fremde registrieren können, braucht es einen eigenen SMTP-Anbieter
([Betrieb](../../betrieb/README.md#eigener-mailversand)).

Der Bestätigungslink führt auf `<website>/#/account`. Die Android-App hat keine eigene Web-Adresse und gibt dafür
`VITE_PUBLIC_URL` an. Adressen, die nicht der Site URL des Projekts entsprechen, müssen unter Authentication → URL
Configuration als Redirect-URL erlaubt sein, sonst leitet Supabase auf die Site URL um.

## Upsert berührt jede Zeile nur einmal

PostgREST setzt ein Upsert in `INSERT … ON CONFLICT DO UPDATE` um. Enthält eine Anfrage denselben Schlüssel zweimal,
scheitert die ganze Anfrage mit „ON CONFLICT DO UPDATE command cannot affect row a second time“. Das passiert, wenn eine
Zeile seit dem letzten Upload gelöscht und neu angelegt wurde: Dann gibt es Löschvermerk und Zeile. Der Upload führt
beide vorher über den Schlüssel zusammen und schickt nur den Eintrag mit dem höheren `_ts`.

## Verworfene Updates ohne Fehler

Der Trigger `records_lww` gibt für ein Update mit älterem `_ts` oder ohne Änderung `NULL` zurück. Postgres lässt die
Zeile dann unverändert, und PostgREST meldet trotzdem Erfolg. Der Client erfährt also nicht, dass sein Stand verworfen
wurde, und muss es auch nicht: Der neuere Stand kommt beim nächsten Abholen zu ihm. Weil auch unveränderte Zeilen
verworfen werden, ändert ein erneuter Upload derselben Daten weder `updated_at` noch den Speicherzähler.

## Speichergrenze

Der Trigger `records_usage` führt pro Account einen Zähler in `record_usage`, statt bei jedem Schreiben alle Zeilen zu
summieren.

- **Gezählt** wird pro Zeile die Länge von `data` (als Text) und `id` in Byte plus 100 Byte, damit viele winzige Zeilen die Grenze
  nicht umgehen.
- **Grenze** 20 MiB. Schreiben, das den Zähler erhöht und darüber führt, scheitert mit `storage quota exceeded`;
  Verkleinern geht immer.
- **Löschungen** von Zeilen, die der Server nie hatte, kommen als neue Zeilen an und dürfen die Grenze um bis zu 1 MiB
  überschreiten, damit ein voller Account immer löschen kann.
- **Beim Löschen eines Accounts** aktualisiert der Trigger den Zähler nur noch, falls er existiert, denn die
  Zählerzeile kann durch die Kaskade schon weg sein.

Die Meldung kommt über PostgREST als `error.message` an, und `sync.ts` vergleicht den Text exakt
(`STORAGE_FULL_MESSAGE`). Wer den Text in einer Migration ändert, muss ihn dort mitändern. Grenze ändern:
[Betrieb](../../betrieb/README.md#laufender-betrieb).

## Abholen nach `updated_at`

`updated_at` setzt der Trigger beim Schreiben auf `now()`, also auf den Beginn der Transaktion; sichtbar wird die Zeile
erst beim Commit. Das Abholen überlappt deshalb um 2 Minuten
([Laufzeitsicht](../06-laufzeitsicht.md#ablauf-eines-durchgangs)). PostgREST begrenzt außerdem die Zeilen pro Antwort;
gelesen wird in Seiten zu 500 mit fester Sortierung nach `updated_at`, `tbl`, `id`, damit Zeilen mit gleichem
`updated_at` nicht zwischen zwei Seiten verloren gehen. Ein Index auf `(user_id, updated_at)` trägt diese Abfrage.

## Account löschen

Die Auth-API erlaubt das Löschen eines Accounts nur mit dem Service-Key, der nie in einen Client gehört. Die Funktion
`delete_own_account()` läuft deshalb als `security definer`, prüft `auth.uid()` und löscht erst die Zeilen in
`records`, dann den Eintrag in `auth.users`. Ausführen dürfen sie nur angemeldete Nutzer, und zwar nur für sich selbst.

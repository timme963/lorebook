# Betrieb

Für alle, die eine Lorebook-Installation betreuen, hier https://lorebook-9yf.pages.dev. Den Aufbau beschreibt die
[Verteilungssicht](../architecture/07-verteilungssicht.md), die Abläufe im Code die
[Laufzeitsicht](../architecture/06-laufzeitsicht.md).

## Einrichtung einer Installation

Einmalig, für diese Installation erledigt; für einen Fork in dieser Reihenfolge:

1. **Supabase**: Projekt in einer EU-Region anlegen und die Dateien aus
   [`supabase/migrations/`](../../supabase/migrations/) einspielen: mit der Supabase CLI (`supabase init`,
   `supabase link`, `supabase db push`), dann führt Supabase sie in seiner Migrationsliste wie in
   [CONTRIBUTING](../../CONTRIBUTING.md#datenbank-ändern); oder der Reihe nach im SQL-Editor, dann bleibt die Liste
   leer. Unter Authentication:
   E-Mail-Anmeldung mit Bestätigung, Site URL = Adresse der Website, weitere Adressen (etwa `http://localhost:5173`
   für die Entwicklung) als Redirect-URLs. Damit sich Fremde registrieren können:
   [eigener Mailversand](#eigener-mailversand).
2. **Cloudflare Pages**: `npx wrangler login`, dann ein Pages-Projekt anlegen
   (`npx wrangler pages project create <name>`). Der Projektname steht in den Skripten `deploy` und `deploy:web-only`
   in `package.json`; ein Fork ändert ihn dort.
3. **Konfiguration**: `.env.example` nach `.env.local` kopieren und ausfüllen; dieselben Werte als
   Repository-Variablen in GitHub (Settings → Secrets and variables → Actions → Variables), damit die CI die APK mit
   ihnen baut ([Konfiguration](../architecture/08-querschnittliche-konzepte.md#konfiguration)).
4. **Signierschlüssel**: einmal `bash scripts/setup-signing.sh` (braucht `gh` und `keytool`). Das Skript legt den
   Schlüssel unter `~/.lorebook/` an und speichert ihn als GitHub-Secrets. Den Ordner zusätzlich außerhalb des Rechners
   sichern: Ohne diesen Schlüssel lassen sich Updates nicht mehr über die installierte App installieren.
5. **Rechtliches**: Impressum kommt aus `VITE_LEGAL_*`; die Datenschutzerklärung in
   [`Legal.tsx`](../../src/pages/Legal.tsx) beschreibt diese Installation und muss für eine andere angepasst werden.

## Ausliefern

Nach jedem Merge auf `main`, der die App ändert:

1. Den Lauf des Workflows auf `main` abwarten, bis er grün ist (`gh run list -b main -L 1`).
2. `npm run deploy`. Das braucht `.env.local`, ein angemeldetes `gh` und `wrangler`. Der Befehl baut die Website, holt
   die APK des letzten erfolgreichen Laufs auf `main` und lädt beides zu Cloudflare.
3. Prüfen, dass die Zeile `APK from build <id> (versionCode N)` den Lauf des Merge-Commits nennt, und
   `curl https://lorebook-9yf.pages.dev/version.json` dieselbe Nummer zeigt.
4. Release-Tag setzen ([CONTRIBUTING](../../CONTRIBUTING.md#release)).

`npm run deploy:web-only` liefert die Website mit der zuletzt geladenen APK aus, etwa wenn der Android-Build noch
läuft. Änderungen nur an Markdown müssen nicht ausgeliefert werden
([Pipeline](../architecture/07-verteilungssicht.md#pipeline)).

## Laufender Betrieb

| Aufgabe                     | Weg                                                                                                                                                                                                                                                                                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Website zurückrollen        | Cloudflare-Dashboard → Workers & Pages → Projekt → Deployments → früheres Deployment → „Rollback“. APK und `version.json` gehen mit zurück; installierte Apps mit höherer Build-Nummer bleiben, wie sie sind, weil Android kein Downgrade per Update erlaubt.                                                                                     |
| Schema ändern               | neue Migration, Ablauf in [CONTRIBUTING](../../CONTRIBUTING.md#datenbank-ändern)                                                                                                                                                                                                                                                                  |
| Speichergrenze ändern       | neue Migration mit `create or replace function public.records_track_usage()` und geänderter Konstante `quota`; dazu die Angabe in der Hilfe (`src/pages/Help.tsx`) anpassen                                                                                                                                                                       |
| Speicherverbrauch ansehen   | SQL-Editor: `select u.email, r.bytes from public.record_usage r join auth.users u on u.id = r.user_id order by r.bytes desc;` Gesamtgröße: Reports → Database                                                                                                                                                                                     |
| Account auf Anfrage löschen | Authentication → Users → Benutzer löschen. `records` und `record_usage` folgen per `on delete cascade`.                                                                                                                                                                                                                                           |
| Auskunft auf Anfrage        | Lernende können alles selbst als Sicherungsdatei exportieren. Sonst im SQL-Editor: `select email, created_at, last_sign_in_at, email_confirmed_at from auth.users where id = '<id>';` und `select tbl, id, data, deleted, updated_at from public.records where user_id = '<id>';`, dazu die Auth-Logs (Logs → Auth), solange Supabase sie vorhält |
| Sicherheitshinweise         | Supabase → Advisors (Security, Performance); GitHub → Security → Dependabot. „RLS enabled, no policy“ auf `record_usage` ist beabsichtigt.                                                                                                                                                                                                        |
| Pausieren verhindern        | Auf die Warnmail von Supabase hin das Projekt im Dashboard öffnen; regelmäßige Nutzung der App genügt ebenfalls.                                                                                                                                                                                                                                  |

## Eigener Mailversand

Ohne eigenen SMTP-Anbieter bekommen nur Mitglieder der Supabase-Organisation Bestätigungsmails
([Supabase](../architecture/schnittstellen/supabase.md#e-mail-versand)).

1. Anbieter mit Rechenzentrum in der EU wählen und dessen Auftragsverarbeitungsvertrag abschließen.
2. Supabase → Authentication → Emails → SMTP Settings: Host, Port, Benutzer, Passwort, Absender. Link-Tracking beim
   Anbieter ausschalten, es verfälscht die Bestätigungslinks.
3. Unter Authentication → Rate Limits die Zahl der Mails pro Stunde passend setzen.
4. Den Anbieter in Abschnitt 6 der Datenschutzerklärung als Auftragsverarbeiter aufnehmen
   ([`Legal.tsx`](../../src/pages/Legal.tsx)) und ausliefern.
5. Mit einer Adresse außerhalb der Organisation registrieren und den Link testen.

## Logs

- **Supabase**: Dashboard → Logs, getrennt nach Auth (Registrierung, Anmeldung, Mailversand), API (Anfragen an
  PostgREST mit Status) und Postgres (Fehler aus Triggern, etwa `storage quota exceeded`).
- **GitHub Actions**: Log jedes Laufs; scheitern Browser-Tests, liegen Playwright-Traces 7 Tage als Artefakt
  `playwright-traces` am Lauf.
- **Cloudflare Pages**: Protokoll jedes Deployments im Dashboard.
- **Geräte**: Sync-Fehler zeigt die Account-Seite mit der Meldung des Servers; andere Fehler im Hintergrund stehen in
  der Browser-Konsole und beginnen mit `[lorebook]`. Fehler von Lernenden erreichen den
  Betrieb nur, wenn sie sie melden.

## Störungen

| Symptom                                                                                  | Ursache und Abhilfe                                                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registrierung meldet „Neue Registrierungen sind hier gerade nicht möglich“               | Eingebauter Mailversand von Supabase stellt nur an die eigene Organisation zu: [eigener Mailversand](#eigener-mailversand).                                                                                                                 |
| Registrierung meldet, die Bestätigungsmail habe nicht verschickt werden können           | Rate Limit für Mails erreicht oder SMTP-Zugang falsch. Auth-Logs prüfen, Rate Limit bzw. SMTP-Einstellungen anpassen.                                                                                                                       |
| Anmeldung und Sync scheitern für alle, die App läuft lokal weiter                        | Supabase-Projekt pausiert (vorher kam eine Mail) oder Störung bei Supabase (status.supabase.com). Pausiert: Dashboard → Projekt → „Resume project“, möglich bis 90 Tage nach der Pause.                                                     |
| Sync scheitert für alle mit „cannot execute INSERT in a read-only transaction“           | Datenbank über 500 MB, Supabase schaltet auf nur lesen. Größte Accounts per SQL ansehen (siehe oben), Grenze pro Account senken oder Tarif wechseln.                                                                                        |
| Lernende sehen „Cloud-Speicher voll“                                                     | Account hat 20 MiB erreicht ([Speicher voll](../architecture/06-laufzeitsicht.md#speicher-voll)). Nicht mehr gebrauchte Kurse löschen; reicht das nicht, Grenze erhöhen.                                                                    |
| `npm run deploy` meldet „No successful Android build found.“ oder der Download scheitert | Kein erfolgreicher Lauf auf `main`, oder dessen Artefakt ist älter als 30 Tage. `gh workflow run android.yml --ref main`, Lauf abwarten, erneut ausliefern.                                                                                 |
| Nach dem Ausliefern bietet die App kein Update an                                        | Das Deploy hat eine ältere APK geholt, weil der Lauf des Merge-Commits noch nicht fertig oder noch nicht gelistet war. Zeile `APK from build …` und `version.json` prüfen, nach Ende des Laufs erneut `npm run deploy`.                     |
| Android meldet beim Update „App nicht installiert“                                       | Die neue APK ist mit einem anderen oder keinem Schlüssel signiert. Im Lauf nach der Warnung „No signing key configured“ suchen, Secrets prüfen, Schlüssel aus `~/.lorebook/` bzw. der Sicherung wiederherstellen. Nie einen neuen erzeugen. |
| Die Website zeigt nach dem Ausliefern noch die alte Version                              | Der Service Worker übernimmt die neue Version erst nach dem Laden. Seite neu laden; hilft das nicht, alle Tabs der Seite schließen.                                                                                                         |

## Datenkorrektur

Lerndaten korrigieren Lernende in der App. Von Hand im SQL-Editor nur im Ausnahmefall, immer in einer Transaktion, die
erst nach Prüfung des Ergebnisses committet wird. Der SQL-Editor arbeitet als `postgres` und umgeht damit RLS.

- **`records.data` ändern**: `_ts` in `data` beibehalten oder erhöhen. Ein Gerät mit höherem `_ts` überschreibt die
  Korrektur sonst beim nächsten Upload; `updated_at` setzt der Trigger, sodass die Geräte die Änderung abholen.
- **Speicherzähler neu berechnen**, falls er nicht mehr zu den Zeilen passt:

  ```sql
  begin;
  -- blocks concurrent writes, which would otherwise change the counter while it is recomputed
  lock table public.records in share row exclusive mode;
  update public.record_usage set bytes = 0;
  insert into public.record_usage (user_id, bytes)
  select user_id, sum(octet_length(data::text) + octet_length(id) + 100) from public.records group by user_id
  on conflict (user_id) do update set bytes = excluded.bytes;
  commit;
  ```

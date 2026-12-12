# 7 Verteilungssicht

Für Entwickler und Betreiber: wo Lorebook läuft, wie eine Änderung auf die Geräte kommt und welche Versionsnummern
es gibt. Die Container und ihre Verbindungen zeigt das Schaubild in der [Bausteinsicht](05-bausteinsicht.md#überblick).

## Umgebungen

| Umgebung   | Web-App                                                               | Supabase                                                      |
| ---------- | --------------------------------------------------------------------- | ------------------------------------------------------------- |
| Produktion | https://lorebook-9yf.pages.dev (Cloudflare Pages, Projekt `lorebook`) | Projekt `lorebook`, Frankfurt                                 |
| Lokal      | `npm run dev` auf http://localhost:5173                               | mit `.env.local` dasselbe Projekt wie Produktion, sonst keins |
| CI         | Build und Tests auf GitHub Actions                                    | Browser-Tests ohne; Build mit den Werten der Produktion       |

Es gibt kein zweites Supabase-Projekt. Lokale Entwicklung mit Account spricht deshalb mit der Produktion; die
Browser-Tests laufen ohne Supabase-Werte und damit ohne Account und Sync. Schemaänderungen werden vor dem Anwenden in
einer Transaktion geprüft, die am Ende zurückgerollt wird ([CONTRIBUTING](../../CONTRIBUTING.md#datenbank-ändern)).

## Topologie

| Baustein  | Liegt                                    | Inhalt                                                                                                                                                           |
| --------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Website   | Cloudflare Pages                         | der Vite-Build aus `dist/`, daneben `lorebook.apk` und `version.json`. Der Service Worker speichert die App-Dateien für offline, nie die APK und `version.json`. |
| Android   | Gerät der Lernenden, installiert per APK | derselbe Build in Capacitor (App-ID `app.lorebook`), ohne Service Worker, weil alle Dateien in der APK liegen                                                    |
| Datenbank | Supabase, `eu-central-1`                 | Auth und Postgres; die App spricht beide direkt über HTTPS an                                                                                                    |

## Pipeline

```mermaid
flowchart LR
  pr["Pull Request"] --> secrets["secrets: gitleaks"]
  pr --> e2e["e2e: Playwright, Doku-PDF"]
  secrets --> apk
  e2e --> apk["apk: check, Unit-Tests, Build"]
  apk -->|außer Pull Requests| sign["cap sync, signieren, assembleRelease"]
  sign --> artifact[("Artefakt lorebook-apk, 30 Tage")]
  dev["npm run deploy (lokal)"] --> build["Build mit .env.local"]
  artifact --> fetch["fetch-apk: letzter erfolgreicher main-Lauf"]
  build --> wrangler["wrangler pages deploy"]
  fetch --> wrangler
  wrangler --> pages[("Cloudflare Pages")]
```

- **Workflow** [`.github/workflows/android.yml`](../../.github/workflows/android.yml): Pull Requests durchlaufen
  Secret-Scan, Browser-Tests samt PDF der Doku und den Job `apk` mit `npm run check`, Unit-Tests und Build; dort endet
  der Lauf. Dazu kommt der Job `docs-impact`, der nur Hinweise gibt
  ([Doku prüfen](../README.md#prüfen-und-als-pdf)). Läufe außerhalb von Pull Requests (Push auf `main`, manueller Start) bauen zusätzlich die signierte APK. Pushes, die
  nur Markdown ändern, lösen auf `main` keinen Lauf aus.
- **Geschützter `main`**: Änderungen nur per Pull Request mit grünen Checks `secrets`, `e2e` und `apk`, auch für
  Admins; kein Force-Push.
- **Ausliefern** ist ein eigener Schritt nach dem Merge und läuft vom Entwicklerrechner
  ([Betrieb](../betrieb/README.md#ausliefern)). Die CI braucht dadurch keinen Zugang zu Cloudflare.
- **Signierschlüssel**: liegt als GitHub-Secret für die CI und lokal unter `~/.lorebook/`
  ([ADR 0005](../adr/0005-web-app-mit-capacitor-und-apk.md)). Ein Fork ohne Schlüssel bekommt eine Warnung und eine
  unsignierte APK.

## Versionen

| Nummer                      | Herkunft                                   | Zweck                                                           |
| --------------------------- | ------------------------------------------ | --------------------------------------------------------------- |
| `version` in `package.json` | SemVer, einmal pro Pull Request angehoben  | Stand des Repos; Release-Tag `vX.Y.Z` auf dem Merge-Commit      |
| Android `versionCode`       | Laufnummer des GitHub-Workflows            | steigt mit jedem Build; das Update der App vergleicht nur diese |
| Android `versionName`       | `1.0.<laufnummer>`                         | Anzeige in den Android-Einstellungen                            |
| `version.json`              | von `fetch-apk` aus der Laufnummer erzeugt | sagt der installierten App, welche Build-Nummer aktuell ist     |

Die Web-App aktualisiert sich selbst: Der Service Worker (`registerType: 'autoUpdate'`) erkennt beim Öffnen eine neue
Version, lädt sie im Hintergrund und übernimmt sie ohne Rückfrage.

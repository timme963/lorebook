# Mitwirken

Für alle, die an Lorebook entwickeln: einrichten, ändern, testen und eine Änderung bis zum Release bringen. Wie die
App aufgebaut ist, steht in der [Dokumentation](docs/README.md), Kapitel 1, 4 und 6 zuerst.

## Einrichten

- Node.js 24 (wie in der CI) und npm, dann `npm install`. Dabei aktiviert `prepare` den Git-Hook in `.githooks/`, der
  gestagte Änderungen mit gitleaks auf Geheimnisse prüft, sofern gitleaks installiert ist; die CI prüft in jedem Fall.
- Für die Browser-Tests einmalig `npx playwright install chromium`.
- Für Account und Sync beim Entwickeln eine `.env.local` nach [`.env.example`](.env.example). Ohne sie läuft die App
  ohne Account. Mit ihr spricht sie mit dem produktiven Supabase-Projekt, ein zweites gibt es nicht.
- Für die Android-App JDK 21 und Android Studio.

## Befehle

```bash
npm run dev              # http://localhost:5173
npm test                 # Unit-Tests (Vitest)
npm run test:e2e         # Browser-Tests (Playwright)
npm run check            # Typen, ESLint, Prettier (auch Doku), Lizenzen, Doku-Links – derselbe Befehl wie in der CI
npm run format           # Code formatieren (Prettier)
npm run licenses         # THIRD-PARTY-NOTICES.md neu erzeugen
npm run docs:links       # Links und Anker der Doku prüfen
npm run docs:impact      # welche Doku eine Änderung betreffen kann
npm run docs:pdf         # Doku als PDF in docs/, rendert dabei jedes Diagramm
npm run build
npm run android:sync     # Build in das Android-Projekt übernehmen
npm run android:open     # Android Studio öffnen
npm run deploy           # ausliefern, siehe docs/betrieb
```

Icons: Quellen in `assets/`, erzeugt mit `npx @capacitor/assets generate --android`; Web-Icons in `public/` mit
`@vite-pwa/assets-generator`.

## Ablauf

1. Branch vom aktuellen `main` mit Typ-Präfix: `feature/…`, `fix/…`, `docs/…`, `chore/…`.
2. Commits im Stil von Conventional Commits auf Englisch (`fix(sync): …`); die Nachricht erklärt das Warum.
3. Jeder Pull Request hebt die Version genau einmal an: `npm version X.Y.Z --no-git-tag-version` (SemVer: Feature
   Minor, Fix Patch).
4. Pull Request gegen `main`; gemergt wird, wenn die Pflicht-Checks grün sind
   ([Pipeline](docs/architecture/07-verteilungssicht.md#pipeline)).
5. Nach dem Merge ausliefern ([Betrieb](docs/betrieb/README.md#ausliefern)) und den Release-Tag setzen.

## Release

Der Merge-Commit bekommt einen annotierten Tag mit der Version aus `package.json`:

```bash
git tag -a vX.Y.Z <merge-commit> -m "vX.Y.Z" -m "Neu: …" -m "Behoben: …" -m "Betrieb: Migrationen, Einstellungen …"
git push origin vX.Y.Z
```

Die Tag-Nachrichten sind die Versionshistorie (`git tag -n99`); ein `CHANGELOG.md` gibt es nicht.

## Datenbank ändern

1. Neue Datei in [`supabase/migrations/`](supabase/migrations/); angewendete Dateien bleiben unverändert.
2. Vorher gegen das echte Schema testen, in einer Transaktion, die am Ende zurückgerollt wird, etwa ein `do`-Block, der
   seine Ergebnisse per `raise exception` ausgibt. Mitprüfen: RLS, Rechte von `anon` und `authenticated`, Trigger
   `records_lww` und `records_usage`.
3. So anwenden, dass Supabase die Migration in seiner Liste führt (Supabase CLI oder MCP-Werkzeug `apply_migration`).
   Die Datei heißt `<version>_<name>.sql` mit genau der Version, die Supabase vergeben hat; so zeigen Repo und
   Datenbank dieselbe Liste.
4. Die Doku nachziehen: Datenmodell in [Kapitel 5](docs/architecture/05-bausteinsicht.md#datenmodell-in-der-cloud),
   Eigenheiten in [Supabase](docs/architecture/schnittstellen/supabase.md), Betrieb wo nötig. Mit der Release-Nachricht
   wird die Migration unter „Betrieb“ genannt.

## Format der Kapitel ändern

`FORMAT_VERSION`, Schema (`src/lib/schema.ts`) und Prompts (`src/lib/prompts.ts`) ändern sich gemeinsam; das
Demo-Kapitel muss weiter gültig sein (Unit-Test „akzeptiert das Demo-Kapitel“). Mehr in
[KI-Chats](docs/architecture/schnittstellen/ki-chats.md#format).

## Code

- Fachlogik liegt in `src/lib/` ohne React-Komponenten, Oberfläche in `src/pages/` und `src/components/`.
- Sichtbare Texte immer als `tr('Deutsch', 'English')` ([ADR 0007](docs/adr/0007-texte-inline-uebersetzt.md)).
- Kommentare auf Englisch und nur für das Warum; Doku, README und Release-Nachrichten auf Deutsch.
- Kein `console.log` im ausgelieferten Code; Fehler im Hintergrund mit `console.error('[lorebook] …')`.
- Tests: reine Fachlogik als Unit-Test neben dem Modul (`src/lib/*.test.ts`), Abläufe in der Oberfläche als
  Browser-Test in `e2e/`.

## Abhängigkeiten

- Das Lockfile wird committet, die CI installiert mit `npm ci`.
- Neue Laufzeit-Abhängigkeiten brauchen eine Lizenz aus der Liste in `scripts/licenses.mjs`; danach
  `npm run licenses`, sonst schlägt `npm run check` fehl.
- TypeScript bleibt bei Version 6, weil typescript-eslint Version 7 noch nicht unterstützt.

## Doku pflegen

Die Doku beschreibt den aktuellen Stand und ändert sich mit dem Code im selben Pull Request: sichtbares Verhalten in der
Hilfe der App (`src/pages/Help.tsx`), Aufbau und Abläufe unter `docs/architecture/`, Betrieb unter `docs/betrieb/`,
grundsätzliche Entscheidungen als neuer ADR unter `docs/adr/`. Code-Kommentare verweisen auf Abschnitte der Doku wie
`docs/architecture/06-laufzeitsicht.md#synchronisierung`; `npm run docs:links` meldet, wenn ein Link oder Anker nicht
mehr stimmt.

Welche Dokumente eine Änderung betreffen kann, sagt `npm run docs:impact` anhand von
[`docs/impact-map.json`](docs/impact-map.json); im Pull Request erscheinen die Hinweise am Lauf. Die Vorlage für Pull
Requests fragt im Abschnitt „Doku“, was aktualisiert wurde oder warum nichts nötig ist. Kommt ein neuer Baustein dazu,
bekommt er eine Zeile in der Map.

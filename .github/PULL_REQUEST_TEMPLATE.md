## Was ändert sich und warum

Kurz, mit Link auf das Issue, falls es eins gibt.

## Konsequenzen

Nur falls vorhanden: Migration, neue Konfiguration oder manueller Schritt beim Ausliefern, geändertes Verhalten für
Nutzer.

## Doku

Aktualisiert: <Dateien> – oder keine nötig, weil <Grund>. Hinweise von `docs-impact` im Lauf beachten.

## Checkliste

Erledigtes abhaken, nicht Zutreffendes mit „n/a“ markieren. Abläufe: `CONTRIBUTING.md`.

**Doku**

- [ ] Betroffenes Kapitel unter `docs/architecture/` aktualisiert, bei sichtbaren Änderungen die Hilfe der App
      (`src/pages/Help.tsx`)
- [ ] Grundsätzliche, schwer umkehrbare Entscheidung: neuer ADR unter `docs/adr/`
- [ ] Neue bekannte Grenzen oder offene Punkte in Kapitel 11

**Code**

- [ ] Neue Texte in DE und EN (`tr`)
- [ ] Bugfix: Regressionstest
- [ ] Schemaänderung: neue Migration, vorher in einer zurückgerollten Transaktion gegen das echte Schema geprüft
- [ ] Version einmal angehoben (`package.json` samt Lockfile)

**Betrieb**

- [ ] Neue `VITE_*`-Variable in `.env.example` und als Repository-Variable
- [ ] Neue Laufzeit-Abhängigkeit: `npm run licenses`
- [ ] Neue Störung oder Betriebsaufgabe in `docs/betrieb/`

**Nach dem Merge**

- [ ] Ausgeliefert (`npm run deploy`), sofern sich die App ändert
- [ ] Release-Tag `vX.Y.Z` mit der Version aus `package.json` auf den Merge-Commit; annotiert, die Nachricht fasst die
      Änderungen seit dem vorherigen Tag zusammen

# T-Mental

Ein ruhiger Ort für den eigenen Tag: Stimmung antippen, den Tag zusammenfassen, Lerntagebuch, Atemübungen, geführte Audios, Schlaf und Verlauf. Alles bleibt auf dem Gerät.

**App öffnen:** https://johannesmaletius-lgtm.github.io/T-Mental/ (iPhone: in Safari öffnen, Teilen, „Zum Home-Bildschirm“)

Jede Änderung auf `main` geht nach bestandenen Tests von selbst online.

- Was die App kann und wie sie aufgebaut ist: [design/APP-PLAN.md](design/APP-PLAN.md)
- Was an Design noch fehlt: [design/AUFTRAG-CHATGPT.md](design/AUFTRAG-CHATGPT.md)
- Was andere Apps gut machen, Kritik und was daraus wurde: [docs/RECHERCHE.md](docs/RECHERCHE.md)

## Entwickeln

```sh
npm install
npm run dev            # starten
npm test               # Logik prüfen
npm run typecheck
npm run build          # fertige App nach dist/
npm run build:preview  # eine einzelne Datei mit Beispieldaten nach dist-preview/
npm run e2e            # Durchläufe im Browser (vorher bauen, braucht Playwright)
node scripts/screens.mjs  # alle Bildschirme nach design/stand/ fotografieren (nach build:preview)
```

## Wo was liegt

| Ordner | Inhalt |
|---|---|
| `design/` | Entwürfe, Marke, Bilder (von ChatGPT) |
| `src/design/` | Farben, Glas, Schrift, Bewegung, Symbole, Bildzuordnung |
| `src/ui/` | Seiten, Karten, Leiste, Knöpfe |
| `src/features/` | Die Bereiche der App |
| `src/content/` | Texte, Übungen, Fragen |
| `src/data/` | Speicher auf dem Gerät, Sicherung |
| `src/audio/` | Klänge, Gong, geführte Audios |

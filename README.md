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

## Stimme

Alles Gesprochene kommt von ElevenLabs (Modell `eleven_v4`). Standard ist **Otto**, in den Einstellungen lässt sich auf **Lana** wechseln. Die Stimmen stehen in `scripts/voice.mjs` und `src/content/guided.ts`. Fehlt eine Aufnahme, spricht die Gerätestimme.

```sh
node scripts/voice.mjs speak otto focus            # einsprechen lassen und schneiden (kostet Credits)
node scripts/voice.mjs text otto arrive            # nur den Text für ElevenLabs ausgeben
node scripts/voice.mjs cut otto arrive datei.mp3   # Aufnahme passend zu den Abschnitten schneiden (braucht ffmpeg)
```

`speak` braucht einen ElevenLabs-Key: am eigenen Rechner als `ELEVENLABS_API_KEY`, in Claude Code als Network secret für `api.elevenlabs.io` (Header `xi-api-key`, dort mit `NODE_USE_ENV_PROXY=1` starten). Der Key gehört nie in den Code oder in die App.

Alle sechs Meditationen sind mit beiden Stimmen eingesprochen. Der Starter-Tarif erlaubt höchstens drei Aufnahmen gleichzeitig.

## Klänge

Regen, Meer, Wind und tiefes Rauschen kommen als Aufnahme von ElevenLabs (Modell `eleven_text_to_sound_v3`, 22 Sekunden, `loop` an). Das Skript macht daraus eine nahtlose Schleife von 20 Sekunden, nimmt die Schärfe heraus und meldet Stellen, die herausstechen. Fehlt eine Aufnahme, berechnet die App den Klang selbst.

```sh
node scripts/sounds.mjs                  # Prompts ausgeben
node scripts/sounds.mjs rain datei.mp3   # Aufnahme vorbereiten (braucht ffmpeg)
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

# Grundgerüst – Umsetzungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Eine vollständige, neutral gestaltete T-Mental-Web-App, die auf dem iPhone-Homescreen läuft.

**Architecture:** Reine Logik (`src/lib`) ohne React und voll getestet. Daten in IndexedDB über Dexie (`src/data`). Eigene Navigation mit Stapel, Karten und Vollbild (`src/nav`, `src/ui`). Bereiche in `src/features`. Alles Gestalterische in `src/design` und `*.module.css`.

**Tech Stack:** Vite, React 19, TypeScript strict, motion, dexie, vite-plugin-pwa, vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-22-grundgeruest-design.md`

## Global Constraints
- Oberfläche auf Deutsch, per Du. Keine Notrufnummern, keine Telefonseelsorge.
- Keine Anfragen ins Netz, keine Konten, keine Analyse-Dienste.
- Farben, Schriften, Abstände, Radien, Animationen nur über Tokens in `src/design`.
- Tageswechsel 4 Uhr. Datumsschlüssel `YYYY-MM-DD` in Ortszeit, nie über `toISOString`.
- Tippflächen mindestens 44 px, Eingabefelder mindestens 16 px Schrift.
- Bewegungen respektieren „Bewegung reduzieren“.

## Review Focus
1. Eintrag nach Mitternacht (00:30) → gehört zum Vortag. (Task 1)
2. App wird beim Tippen geschlossen → der letzte Text ist gespeichert. (Task 4)
3. Kaputte oder fremde Datei beim Wiederherstellen → klare Meldung, nichts wird verändert. (Task 2)
4. Keine deutsche Stimme oder Sprachausgabe hängt → Audio läuft als Text weiter. (Task 3)
5. Speicher nicht verfügbar → Hinweis statt weißem Bildschirm. (Task 4)

## Tasks

### Task 1: Projekt und Logik
**Files:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/lib/{dates,breathing,insights,recommend,feed}.ts`, Tests daneben.
**Produces:**
- `dayKey(now?: Date): DayKey`, `addDays(key, n)`, `fromKey(key): Date`, `weekOf(key): DayKey[]`, `monthGrid(key): (DayKey|null)[]`, `formatDay(key, today)`
- `phaseAt(pattern, elapsedSec): { phase, index, round, phaseElapsed, remaining, done }`, `totalSeconds(pattern, rounds)`
- `findPatterns(days: Day[], activeDays: Set<DayKey>): Pattern[]` – je ≥ 3 Tage mit und ohne, Unterschied ≥ 0,5
- `recommend({ day, hour }): Recommendation`
- `buildFeed(days, entries, { filter, query }): FeedGroup[]`
- [ ] Tests (u. a. 00:30 → Vortag, 04:00 → neuer Tag, Zeitumstellung, Montag als Wochenbeginn, Phasenwechsel, Schwellen), dann Code, `npm test` grün, Commit

### Task 2: Daten
**Files:** `src/data/{types,db,days,entries,sessions,settings,backup}.ts`, Tests mit `fake-indexeddb`.
**Produces:** `saveDay(date, patch)`, `createEntry`, `updateEntry`, `removeEntry → restore()`, `logSession`, `exportBackup()`, `importBackup(json)`, `exportText()`, `eraseEverything()`
- [ ] Tests (Teil-Update überschreibt nichts, Export→Löschen→Import ergibt dasselbe, neuere Fassung gewinnt, kaputte Datei ändert nichts), Code, grün, Commit

### Task 3: Klang
**Files:** `src/audio/{wav,noise,loop,chime,guided}.ts`, `src/content/guided.ts`.
**Produces:** `renderNoise(kind, seconds, rate): Float32Array` nahtlos, `encodeWav`, `SoundLoop` mit Ausblenden am Timer-Ende, `chime(kind)`, `GuidedPlayer` (play/pause/skip, Abschnitt für Abschnitt)
- [ ] Tests (WAV-Kopf, Übergang ohne Sprung, Spieler läuft ohne Stimme weiter, Pause hält Abschnitt), Code, grün, Commit

### Task 4: Hülle und Bediengefühl
**Files:** `src/design/*`, `src/ui/*`, `src/nav/*`, `src/App.tsx`, `src/main.tsx`.
**Produces:** `useNav()` mit `push, pop, switchTab, openSheet, openCover, close`; `Screen`, `NavStack`, `TabBar`, `Sheet`, `Cover`, `Button`, `Row`, `Segmented`, `Chips`, `Scale`, `MoodPicker`, `TextArea`, `Toaster`, `Confirm`, `useAutosave`
- [ ] Bauen, Typprüfung, Commit

### Task 5: Bereiche
**Files:** `src/features/{onboarding,today,journal,practice,sleep,history,settings,calm}/*`, `src/content/*`
- [ ] Alle Bereiche der Spec, Typprüfung, Commit

### Task 6: Prüfen und übergeben
**Files:** `e2e/app.spec.ts`, `DESIGN.md`, `README.md`, `.github/workflows/pages.yml`, Icons.
- [ ] Durchlauf im Browser mit iPhone-Maßen (Stimmung, Tag abschließen, Lernen, Zurückwischen, Karte ziehen, Export, Löschen, offline), Bildschirmfotos ansehen, Fehler beheben, Commit, Push

# T-Mental – Grundgerüst

**Wofür:** Eine ruhige App für jeden Tag. Zwei Momente zählen: tagsüber kurz antippen, wie es einem geht, und abends den Tag zusammenfassen. Dazu ein kleines Lerntagebuch, Übungen und ein Schlafbereich.

**Arbeitsteilung:** Aufbau, Funktionen und Bediengefühl entstehen hier. Das Aussehen macht ChatGPT. Deshalb bleibt alles neutral grau, und alles Gestalterische liegt in `src/design/` und den CSS-Dateien.

## Entschieden
- Alles bleibt auf dem Gerät, kein Konto. Export und Löschen jederzeit.
- Apple-Gefühl: Zurückwischen, ziehbare Karten, weiche Übergänge, offline.
- Keine Telefonseelsorge und keine Notrufnummern in der App.
- Tagesrückblick (Journal), tägliche Stimmung, Lerntagebuch, Schlafbereich, geführte Audios.
- Web-App für den Homescreen, später für den App Store verpackbar.

## Bereiche
| Bereich | Inhalt |
|---|---|
| Heute | Stimmung mit einem Tipp (sofort gespeichert), Details optional; „Tag abschließen“; Wochenstreifen; passende Übung |
| Tagebuch | Alle Einträge mit Filter und Suche; frei schreiben, Frage als Starthilfe, Dankbarkeit, Lernen, Gedanken |
| Üben | Atmen, Meditations-Timer, geführte Audios, 5-4-3-2-1, Gedanken-Check, Schlaf |
| Verlauf | Kalender, Stimmungskurve, einfache Muster, Tagesansicht |
| Überall | „Ruhe“: ein Tipp startet eine Atemübung |
| Schlaf | Klänge mit Timer, geführte Audios zum Einschlafen, Gedanken parken, Schlaf eintragen |

## Regeln
- Eine Stimmung pro Tag, jederzeit änderbar. Der Tag wechselt um 4 Uhr, nicht um Mitternacht.
- Texte speichern sich beim Tippen selbst. Leere Einträge verschwinden beim Schließen.
- Kein Druck: keine Streaks, die „reißen“ können.
- Muster erst ab je 3 Tagen mit und ohne Einfluss, vorsichtig formuliert.
- Löschen einzelner Einträge lässt sich kurz rückgängig machen; alles löschen fragt vorher nach.

## Ansätze
1. **Web-App (gewählt):** sofort auf dem iPhone testbar, ChatGPT kann das Design direkt ändern. Nachteil: anfangs keine Erinnerungen, kein Apple Health, keine Vibration am iPhone.
2. **React Native:** näher am System, aber Testen und Design-Übergabe aufwendiger, Entwicklerkonto nötig.
3. **Swift:** bestes Gefühl, braucht aber Mac und Xcode.

## Technik (meine Wahl)
React, TypeScript, Vite, Motion für Gesten und Federn, Dexie (IndexedDB) für Daten, PWA für offline.
Geführte Audios sind Skripte aus kurzen Abschnitten. Gesprochen werden sie von einer ElevenLabs-Stimme (siehe README); fehlt eine Aufnahme, springt die deutsche Gerätestimme ein. Auch die Schlafklänge kommen von ElevenLabs; lassen sie sich nicht laden, rauscht das Gerät selbst.

## Nicht jetzt
7-Tage-Programme, KI-Begleiter, Erinnerungen, Apple Health.

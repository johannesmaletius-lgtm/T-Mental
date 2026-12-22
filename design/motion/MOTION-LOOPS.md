# T-Mental · Bewegte Hintergründe für die vier Hauptbereiche

Design-Übergabe für Claude. Die vorhandenen Bilder in `design/art/` bleiben unverändert. Die Sequenzen wurden aus genau diesen Motiven erstellt; die beiden unbepflanzten Gehirnvarianten sind gezielte Bildbearbeitungen als Ausgangszustand. Hintergründe bleiben dekorativ und enthalten weder Schrift noch Bedienelemente.

| Ansicht / SceneId | Datei | Dauer | Wiedergabe |
| --- | --- | --- | --- |
| Heute am Tag (`home`) | `home-bloom.mp4` | 4,79 s | Einmal pro App-Öffnung; dann Originalbild |
| Heute am Abend (`home-evening`) | `home-evening-bloom.mp4` | 4,79 s | Einmal pro App-Öffnung; dann Originalbild |
| Tagebuch (`journal`) | `journal-loop.mp4` | 8 s | Sanfte Endlosschleife: Schleier und Wasser |
| Üben (`practice`) | `practice-loop.mp4` | 8 s | Sanfte Endlosschleife: Glasring, Licht und Reflexion |
| Verlauf (`history`) | `history-loop.mp4` | 8 s | Sanfte Endlosschleife: seidene Welle und Wasser |

Alle Videos sind stumme H.264-MP4-Dateien mit yuv420p/faststart (720×1080 oder 768×1152, 20/24 fps). Zusammen etwa 1 MB. Kein Serverdienst, keine zusätzlichen Bibliotheken. Das untere Petrolfeld bleibt praktisch unbewegt. Die Startsequenzen beginnen mit dem unbepflanzten Glasgehirn; Zweige wachsen aus dem Bereich des Hirnstamms, Knospen und Blüten entfalten sich nacheinander. Das Ende entspricht dem Originalmotiv.

## Einbauhinweise

- Bestehende `src/design/Scene.tsx` / `Scene.module.css` und `src/design/scenes.ts` nutzen. Nur die fünf oben genannten SceneIds erhalten Videos. Statische Originalbilder bleiben Fallback bei fehlender Datei, fehlgeschlagener Wiedergabe oder deaktivierter Bewegung. Keine Änderung an Navigation, Daten oder Screen-Layout.
- MP4 und Poster unter `design/motion/` über Vite-URL-Imports auflösen. Das Video hat exakt dasselbe 2:3-Format und die gleiche Maske, Breite, maximale Höhe, object-fit und Object-Position wie das bisherige Scene-Bild. UI bleibt im Vordergrund; `aria-hidden="true"`, keine Video-Steuerelemente, `pointer-events: none`.
- Stummes Video mit `muted`, `playsInline`, `autoPlay` (bzw. kontrolliertem `play()`) und `preload="metadata"`. Keine Vollbild-Wiedergabe. Die Animation muss ohne Audiowiedergabe möglich sein; bei abgelehntem `play()` sofort das normale Bild zeigen.
- Heute: `home-bloom-poster.webp` / `home-evening-bloom-poster.webp` sind die passenden ersten Frames, damit nicht kurz das fertige Blumenbild aufblitzt. Die Uhrzeitlogik aus TodayScreen unverändert nutzen. Nicht loopen. Nach `ended` letzte Frame stehen lassen oder mit dem normalen Bild austauschen (kurze Überblendung ist optional). Einmal pro kaltem App-Start bzw. nach echter Rückkehr aus dem Hintergrund (z. B. nach mindestens 10 s verborgen), aber nicht auf jedem Wechsel der Tabs, erneutem Mood-Check-in, Scrollen oder Rerender. Beginnt die App auf einem anderen Tab, die Animation beim ersten Besuch von Heute in der jeweiligen App-Sitzung zeigen. Keine Animation erzwingen, wenn gerade ein Dialog oder eine Session aktiv ist.
- Tagebuch / Üben / Verlauf: `loop` aktiv, jeweiliges Original-WebP als Poster. Video nur abspielen, wenn der Screen tatsächlich aktiv/sichtbar ist; bei inaktivem Tab, im Hintergrund und nach dem Wegscrollen aus der Hero-Region pausieren. Bei Wiedereintritt fortsetzen. Keine gleichzeitige starke CSS-Drift auf dem Video; bestehende dezente Scroll-Parallaxe kann erhalten bleiben. 
- Bei `prefers-reduced-motion: reduce` grundsätzlich fertige Originalbilder ohne Video/Drift zeigen. Kein Warten auf das Ende, keine gesperrten Gesten oder Texte. Keine Bewegung, die mit Atemübungen interagiert oder den Takt vorgibt. 
- Bei Safari/iPhone und Desktop testen: Video inline, Originalposter passend, Öffnen/Resume startet genau einmal, Text und Dock unverändert, Wiedergabe stoppt für unsichtbare Tabs, Fallback bei blockierter Wiedergabe und reduzierte Bewegung. Offline: bestehendes App-Caching beibehalten; Videos für den Offline-Build in den Asset-Cache aufnehmen, soweit passend.

## Prüfung des Designpakets

Alle fünf MP4s vollständig dekodiert und per ffprobe auf Dauer, Codecs, Maße, stumme Wiedergabe und Framezahl geprüft. Anfang, Zwischenphasen und Ende der Blumenanimationen visuell verglichen. Die Endbilder unterscheiden sich vom Original nur durch die Video-Kodierung/Skalierung (mittlere RGB-Differenz unter 2/255). Die drei Schleifen enden sehr nah an ihren Startframes; unten bleibt das Bild stabil. Noch nicht in die laufende App integriert und nicht auf einem physischen iPhone getestet.

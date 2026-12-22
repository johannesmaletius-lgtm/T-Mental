# Auftrag an ChatGPT: der kleine Rest

Die Pakete A bis E sind da und eingebaut: 21 Hintergründe, Atemkugel, 19 Kartenmotive, 18 Symbole und 27 Entwürfe. Danke, das passt sehr gut zusammen.
Seitdem sind durch eine [Recherche](../docs/RECHERCHE.md) ein paar neue Bildschirme dazugekommen. Dafür fehlt noch das hier.
Wie die App jetzt aussieht, zeigt `design/stand/` (36 Bilder).

## 1. Bilder

Stil, Licht und Farben genau wie in `design/art/`. Keine Schrift, keine Knöpfe, kein Logo.

| Datei | Wo | Motiv | Format |
|---|---|---|---|
| `design/art/helps.webp` | „Was mir guttut“ | Offene Glasschale, darin kleine warme Dinge aus Glas: Tasse, Blatt, Muschel, ein Lichtpunkt. Motiv in den oberen 50 %, unten ruhig, läuft in `#1d4d4d` aus | 1024 × 1536 |
| `design/art/card-helps.webp` | Kachel „Was mir guttut“ | Junger Keimling unter einer kleinen Glasglocke, rechts im Bild, links ruhig | 1536 × 1024 |
| `design/art/card-hear.webp` | Kachel „Nur hören“ | Muschel aus Glas, feine Ringe gehen von ihr aus, rechts im Bild, links ruhig | 1536 × 1024 |

Bis dahin springen `settings` und `history` ein.

## 2. Symbol

`design/brand/icons/sprout.svg`: Keimling mit zwei Blättern. Raster 24, Strich 1,75, runde Enden, `currentColor`, wie die anderen.

## 3. Entwürfe

`design/concepts/<name>.webp`, wie 17 bis 43. „Stand“ ist das passende Bild in `design/stand/`.

| Nr. | Name | Was zu sehen ist | Stand |
|---|---|---|---|
| 44 | `44-was-mir-guttut` | Eigene Liste aus antippbaren Glas-Chips, Feld für Eigenes | 31 |
| 45 | `45-schwerer-tag` | Heute an einem schweren Tag: freundlicher Satz, kleine Dinge zum Abhaken | 32 |
| 46 | `46-nach-der-uebung` | „Wie ist es jetzt?“ Leichter, Gleich, Schwerer. Dazu die Variante „Schwerer“ mit zwei Alternativen | 33, 34 |
| 47 | `47-gedanken-parken` | Gedanke ablegen, Zeitpunkt wählen | 35 |
| 48 | `48-gut-zu-wissen` | Ruhige Textseite, sechs kurze Absätze | 36 |

Bitte die Schrift nicht kleiner als 12 px zeichnen (bei 393 px Breite). In 31 und 37 war sie zum Lesen zu klein, dort ist die App etwas größer geblieben.

## Abgabe

- Vom Branch `claude/kind-mendel-5h4fac` abzweigen, neuer Branch `design/liquid-glass-3`.
- Nur im Ordner `design/` arbeiten, `design/stand/` nicht anfassen.
- Dateinamen genau wie oben. Klappt etwas nicht, kurz in `design/OFFEN.md` notieren.

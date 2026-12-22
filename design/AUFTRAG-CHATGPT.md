# Auftrag an ChatGPT: Was an Design noch fehlt

Zuerst [APP-PLAN.md](APP-PLAN.md) lesen, dann die Bilder in `design/stand/` ansehen. Das ist die laufende App mit deinem Liquid-Glass-Look.
Dein Stil sitzt. Jetzt fehlen saubere Einzelbilder ohne Schrift und die Bildschirme, für die es noch keinen Entwurf gibt.

**Reihenfolge:** A, B, C, D, E. A ist am wichtigsten, weil die App diese Bilder direkt zeigt.

> **Neu seit der Recherche** (falls du schon angefangen hast, fehlt nur noch das): Hintergrund `helps`, Kartenmotive `card-hear` und `card-helps`,
> Symbol `sprout`, Entwürfe 44 bis 48. In `design/stand/` haben sich 16, 17, 18, 20, 26, 27 und 28 leicht verändert, neu sind 31 bis 36. Warum, steht in [docs/RECHERCHE.md](../docs/RECHERCHE.md).

## Regeln für alles

- Stil wie `design/concepts/11` bis `16`: Petrol und Salbei, warmes Gegenlicht, klares Glas, Seide, Magnolien, Wasser. Fotorealistisches 3D, ruhig, viel Tiefe.
- Genau ein warmer Ton: Pfirsich bis Koralle. Kein Neon, kein Violett, kein Gold-Kitsch.
- Logo ist nur das geschwungene **t** aus `design/brand/`. Das Wellenform-Zeichen aus den ersten Entwürfen nicht mehr verwenden.
- Leiste unten: **Heute, Tagebuch, Üben, Verlauf** und daneben **Ruhe**. Nicht mehr „Atemraum, Entdecken, Profil“.
- Keine Menschen, keine Gesichter, keine medizinischen Motive, keine Notrufnummern.

## A. Hintergründe (22 Bilder, Pflicht)

**Ablage:** `design/art/<name>.webp`. **Format:** Hochformat 1024 × 1536, WebP, höchstens 350 KB.

Bitte bei jedem Bild beachten:

- **Keine Schrift, keine Knöpfe, keine Leiste, kein Logo, keine Uhrzeit.** Nur die Szene.
- Das Motiv sitzt mittig in den **oberen 50 %**. Die obersten 10 % bleiben ruhig, dort liegen Logo und Knöpfe.
- Die **untere Hälfte ist ruhig und dunkel** (Wasser, Nebel, Unschärfe) und läuft unten in Petrol `#1d4d4d` aus. Dort steht später weiße Schrift.
- Links und rechts darf nichts Wichtiges angeschnitten sein.

**Vorhandene Szenen, bitte sauber neu erzeugen** (gleiches Motiv wie im Entwurf, aber ohne Bedienelemente):

| Datei | Wo | Motiv | Vorlage |
|---|---|---|---|
| `home` | Heute am Tag | Gläsernes Gehirn mit Magnolie, Koralle-Blüten und Seidenband, Morgenlicht | 11 |
| `breath` | Atmen, Ruhe | Magnolie schwebt oben, Seidenband, darunter freies stilles Wasser. **Ohne Glaskugel**, die ist eine eigene Ebene (siehe B) | 12 |
| `listen` | Geführte Audios | Magnolie und Seide, tiefer Sonnenstand, etwas weiter weg als `breath` | 12 |
| `journal` | Tagebuch, frei schreiben | Gläsernes Buch mit Magnolienzweig und Blütenblättern | 13 |
| `mood` | Stimmung vertiefen | Gläserner Schmetterling über Wasserringen, kleine Tropfen | 14 |
| `practice` | Üben | Glasring mit Seide über Waldsee, Lichtstrahlen | 15 |
| `settings` | Einstellungen | Keimling im Glasgefäß | 16 |

**Neue Szenen:**

| Datei | Wo | Motiv |
|---|---|---|
| `home-evening` | Heute ab 17 Uhr | Dieselbe Szene wie `home` in der blauen Stunde, Glas glimmt von innen warm, Blüten halb geschlossen |
| `close-day` | Tag zusammenfassen | Sonne sinkt in stilles Wasser, davor eine einzelne Glasschale, in die ein Blütenblatt fällt |
| `done` | Tag oder Übung geschafft | Wasser ganz ruhig, eine offene Seerose mit warmem Licht in der Mitte, feine Tropfen steigen auf |
| `learning` | Lerntagebuch | Gläsernes Buch, aus dem ein junger Zweig wächst, Lichtpunkte wie kleine Erkenntnisse |
| `gratitude` | Dankbarkeit | Drei Blüten in drei kleinen Glasschalen auf dem Wasser, warmes Seitenlicht |
| `thought` | Gedanken-Check | Verschlungenes Seidenband in einer Glaskugel, das sich an einem Ende löst und glatt wird |
| `park` | Gedanken parken | Kleines Glasboot mit gefaltetem Blatt treibt nachts davon |
| `grounding` | 5-4-3-2-1 | Fünf glatte Glassteine mit Moos, Wasser, Blatt, Licht und Tropfen |
| `silence` | Stille | Gläserne Klangschale, ein einziger Ring auf dem Wasser, Nebel |
| `sleep` | Schlaf | Nacht: Mond hinter Dunst, geschlossene Magnolie, tiefes Petrol, kaum warmes Licht |
| `history` | Verlauf | Seidenband zieht als sanfte Welle über Wasser, darin hellere und dunklere Glasperlen |
| `day` | Ein einzelner Tag | Eine Glasperle auf einem Blatt, darin spiegelt sich ein ganzer Himmel |
| `helps` | „Was mir guttut“ | Offene Glasschale, darin kleine warme Dinge aus Glas: Tasse, Blatt, Muschel, ein Lichtpunkt. Freundlich, ganz leicht |
| `welcome` | Erste Seite | Weite Szene: Glastür oder Torbogen aus Seide öffnet sich zu einem stillen See im Morgenlicht |
| `private` | „Bleibt alles bei dir“ | Geschlossene Glaskapsel, innen leuchtet geschützt eine Blüte |

## B. Freigestellte Ebenen (Pflicht: `orb`, Rest Kür)

**Ablage:** `design/art/`, WebP oder PNG **mit durchsichtigem Hintergrund**. Damit bewegt sich die App.

| Datei | Größe | Motiv |
|---|---|---|
| `orb` | 1024 × 1024 | Glaskugel von vorn mit Seidenband innen. Berührt alle vier Ränder, kein Schatten, keine Wellen. Sie wächst mit dem Atem. In der Mitte ruhig, dort steht eine weiße Zahl. |
| `home-front` | 1024 × 1536 | Nur vordere Blüten und Seide aus `home`, deckungsgleich mit dem Hintergrund |
| `home-evening-front` | 1024 × 1536 | Dasselbe für `home-evening` |
| `breath-front` | 1024 × 1536 | Einzelne schwebende Blütenblätter |
| `mood-front` | 1024 × 1536 | Nur die Tropfen aus `mood` |
| `sleep-front` | 1024 × 1536 | Feiner Nebelstreif |

Gibt es zu einem Bild eine `-front`-Ebene, darf das Motiv im Hintergrund darunter nicht doppelt auftauchen.

## C. Kleine Motive für Karten (21 Bilder)

**Ablage:** `design/art/<name>.webp`. **Format:** Querformat 1536 × 1024, höchstens 150 KB. Ohne Schrift.
Das Motiv sitzt mittig und füllt höchstens 60 % der Höhe, oben und unten wird beschnitten. Der linke Rand ist ruhiges, dunkles Petrol, dort steht Text.

**Übungen** (rechts in der Glaskarte, siehe `design/stand/15` und `16`):

| Datei | Übung | Motiv |
|---|---|---|
| `card-calm` | Ruhig werden | Seerose auf dem Wasser |
| `card-box` | Box-Atmung | Glaswürfel mit weichen Kanten, innen Seide |
| `card-sigh` | Tiefer Seufzer | Pusteblume, deren Schirmchen loslassen |
| `card-478` | 4-7-8 | Mondsichel als Glasbogen über Wasser |
| `card-arrive` | Kurz ankommen | Glastropfen kurz vor der Wasseroberfläche |
| `card-focus` | Vor dem Lernen | Glaslinse bündelt einen Lichtstrahl |
| `card-kind` | Freundlich zu dir | Zwei Blütenblätter umschließen ein warmes Licht |
| `card-hear` | Nur hören | Muschel aus Glas, feine Ringe gehen von ihr aus |
| `card-letgo` | Den Tag loslassen | Blatt treibt den Fluss hinunter |
| `card-bodyscan` | Körperreise | Seidenband liegt in ruhigen Wellen |
| `card-thought` | Gedanken-Check | Gestapelte Glassteine |
| `card-grounding` | 5-4-3-2-1 | Fünf Glassteine in einer Reihe |
| `card-gratitude` | Dankbarkeit | Drei kleine Blüten |
| `card-silence` | Stille | Klangschale aus Glas |
| `card-sleep` | Schlaf | Blätter mit Tropfen, nächtlich |
| `card-park` | Gedanken parken | Kleines Glasboot |
| `card-helps` | Was mir guttut | Junger Keimling unter einer kleinen Glasglocke |

**Schlafklänge** (füllt die ganze Kachel, Text steht links unten, siehe `design/stand/22`):

| Datei | Klang | Motiv |
|---|---|---|
| `sound-rain` | Regen | Tropfen laufen über Glas |
| `sound-sea` | Meer | Langsame Welle, von oben |
| `sound-wind` | Wind | Gräser biegen sich im Dunst |
| `sound-brown` | Tiefes Rauschen | Wasserfall weit weg im Nebel |

## D. Symbole (19 SVG)

**Ablage:** `design/brand/icons/<name>.svg`, genau wie deine 25: 24 × 24, Strich 1,75, runde Enden, `currentColor`.
Claude hat diese Symbole behelfsweise gezeichnet, bitte in deinem Stil neu:

`history` (Kurve), `rest` (Ruhe, der runde Knopf neben der Leiste, kein Gesicht), `low` (Gesicht zwischen `sad` und `neutral`), `plus`, `close`, `search`, `trash`, `edit`, `shuffle`, `moon`, `learn`, `heart`, `sprout` (Keimling mit zwei Blättern), `thought`, `headphones`, `timer`, `hand`, `share`, `import`

## E. Entwürfe für Bildschirme, die noch fehlen (32 Bilder)

**Ablage:** `design/concepts/<nummer>-<name>.webp`. **Format:** Hochformat 852 × 1846, wie bisher.
Hier gehören Schrift und Knöpfe hinein. Inhalte und Texte bitte aus dem passenden Bild in `design/stand/` übernehmen und schöner anordnen. Nichts dazuerfinden, nichts weglassen.

| Nr. | Datei | Zeigt | Vorlage in `stand/` |
|---|---|---|---|
| 17 | `17-start` | Begrüßung | 01 |
| 18 | `18-start-privat` | „Bleibt alles bei dir“ | 02 |
| 19 | `19-start-name` | „Wie heißt du?“ | 03 |
| 20 | `20-heute` | Heute mit richtiger Leiste und fünf Gesichtern | 04 |
| 21 | `21-heute-abend` | Heute am Abend, Stimmung gewählt, nach unten gescrollt | 05 |
| 22 | `22-stimmung-mehr` | Energie, Gefühle, Einflüsse | 06 |
| 23 | `23-tag-stimmung` | Tag zusammenfassen, erste Frage | 07 |
| 24 | `24-tag-schreiben` | Tag zusammenfassen, Schreibfrage | 08 |
| 25 | `25-tag-geschafft` | Abschluss: „Festgehalten.“ | 30 |
| 26 | `26-tagebuch` | Liste mit Suche und Filtern | 09 |
| 27 | `27-neuer-eintrag` | Auswahl auf einer Karte von unten | 10 |
| 28 | `28-gelernt` | Lerntagebuch | 12 |
| 29 | `29-dankbarkeit` | Drei Dinge | 13 |
| 30 | `30-gedanken-check` | Schritt mit Regler „Wie sehr glaubst du das?“ | 14 |
| 31 | `31-ueben` | Übungen als Glaskarten mit Motiv | 15, 16 |
| 32 | `32-atmen-bereit` | Vor dem Start, Runden wählen | 17 |
| 33 | `33-ruhe` | Atmung läuft, große Kugel, Zahl, drei Auswege | 18 |
| 34 | `34-zuhoeren` | Geführtes Audio mit mitlaufendem Text | 19 |
| 35 | `35-stille` | Zeit und Klang wählen | 20 |
| 36 | `36-sinne` | 5-4-3-2-1 mit antippbaren Punkten | 21 |
| 37 | `37-schlaf` | Klänge, Timer, laufender Klang über der Leiste | 22, 23 |
| 38 | `38-schlaf-eintragen` | Karte von unten | 24 |
| 39 | `39-verlauf` | Stimmungskurve und Zahlen | 25 |
| 40 | `40-verlauf-muster` | Kalender und „Was auffällt“ | 26 |
| 41 | `41-tag` | Ein vergangener Tag | 27 |
| 42 | `42-einstellungen` | Name, Ton, Daten | 28 |
| 43 | `43-loeschen` | Rückfrage „Alles löschen?“ | 29 |
| 44 | `44-was-mir-guttut` | Eigene Liste aus antippbaren Glas-Chips, Feld für Eigenes | 31 |
| 45 | `45-schwerer-tag` | Heute an einem schweren Tag: freundlicher Satz, kleine Dinge zum Abhaken | 32 |
| 46 | `46-nach-der-uebung` | „Wie ist es jetzt?“ Leichter, Gleich, Schwerer. Dazu die Variante „Schwerer“ mit zwei Alternativen | 33, 34 |
| 47 | `47-gedanken-parken` | Gedanke ablegen, Zeitpunkt wählen | 35 |
| 48 | `48-gut-zu-wissen` | Ruhige Textseite, sechs kurze Absätze | 36 |

Auf jedem Entwurf achten auf: Tippflächen mindestens 44 px, weiße Schrift nie auf hellen Blüten, Stimmung nie nur über Farbe zeigen, kein nachgemachter Statusbalken.

## Abgabe

- Neuer Branch `design/liquid-glass-2`, abgezweigt von `claude/kind-mendel-5h4fac`.
- Nur im Ordner `design/` arbeiten. `src/`, `public/` und `design/stand/` nicht anfassen.
- Dateinamen genau wie oben. Falsche Namen findet die App nicht.
- In Paketen hochladen (erst A, dann B und so weiter), damit Claude früh einbauen kann.
- Klappt etwas nicht, z. B. ein durchsichtiger Hintergrund, kurz in `design/OFFEN.md` notieren.

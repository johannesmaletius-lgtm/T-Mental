# T-Mental: der Plan für die App

Stand: Dezember 2026. Diese Seite erklärt ChatGPT, was die App kann und wie sie aufgebaut ist.
Was noch an Bildern fehlt, steht in [AUFTRAG-CHATGPT.md](AUFTRAG-CHATGPT.md).

## Worum es geht

Ein ruhiger Ort für den eigenen Tag. Zwei Momente tragen die App:

1. **Tagsüber kurz antippen, wie es einem geht.** Ein Tipp genügt.
2. **Abends zusammenfassen, wie der Tag war.** In wenigen Schritten, mit einem kleinen Lerntagebuch.

Dazu kommen Übungen, geführte Audios und ein Schlafbereich. Die App soll sich wie eine Apple-App anfühlen: weich, direkt, ohne Hektik.

## Feste Entscheidungen

- Alles bleibt auf dem Gerät. Kein Konto, keine Anmeldung, kein Profil.
- Sichern, als Text speichern und alles löschen geht jederzeit.
- Keine Notrufnummern und keine Telefonseelsorge in der App.
- Keine Punkte, keine Serien, keine Ranglisten, kein Lob fürs Dranbleiben.
- Sprache: Deutsch, per Du, kurze Sätze.
- Die App urteilt nicht: keine Diagnosen, kein Zeugnis über die Stimmung. Aufhören und Lücken sind immer in Ordnung.
- Der Atem ist nie der einzige Weg. Zu jeder Atemübung gibt es eine Alternative ohne Atmen.
- Es gibt nur einen Look (Liquid Glass auf Petrol), kein Hell und Dunkel.
- Web-App für den iPhone-Homescreen, später für den App Store verpackbar.

## Aufbau

Leiste unten mit **vier Bereichen** und daneben ein runder Knopf:

| Heute | Tagebuch | Üben | Verlauf | (Ruhe) |
|---|---|---|---|---|

Das ist verbindlich. In den ersten Entwürfen stand dort „Heute, Atemraum, Entdecken, Profil“. Diese Leiste bitte nicht mehr verwenden:
„Atemraum“ und „Entdecken“ stecken in **Üben**, „Profil“ heißt **Einstellungen** und sitzt oben rechts auf „Heute“.

| Bereich | Was darin ist | So sieht es jetzt aus (`design/stand/`) |
|---|---|---|
| **Start** | Drei Seiten: Begrüßung, „Bleibt alles bei dir“, Name (freiwillig) | 01, 02, 03 |
| **Heute** | Stimmung mit fünf Gesichtern, auch mehrmals am Tag, „Wie war dein Tag?“, Woche, Mitgenommenes von gestern, schnelle Einträge, eine passende Übung | 04, 05 |
| Stimmung vertiefen | Energie, Gefühle, Einflüsse, Notiz | 06 |
| Schwerer Tag | Bei „Schlecht“ und „Naja“: ein freundlicher Satz und drei kleine Dinge von der eigenen Liste „Was mir guttut“ | 31, 32 |
| Tag zusammenfassen | Fünf Fragen nacheinander: Stimmung, Was ist passiert, Was war gut, Gelernt, Für morgen | 07, 08 |
| **Tagebuch** | Alle Tage und Einträge, Suche, Filter | 09, 10 |
| Einträge | Frei schreiben, Gelernt, Dankbarkeit, Gedanken-Check, Gedanken parken (kommt morgens, mittags oder abends wieder) | 11, 12, 13, 14, 35 |
| **Üben** | Atmen (4 Arten), Zuhören (4 geführte Audios), Gedanken sortieren, Wenn es schwer ist, Zur Ruhe kommen. Oben erscheint „Hat dir gutgetan“, sobald etwas mehrmals geholfen hat | 15, 16 |
| Übungen | Atmen, geführtes Audio, Stille mit Gong, 5-4-3-2-1 | 17, 19, 20, 21 |
| Nach der Übung | „Wie ist es jetzt?“ Leichter, Gleich, Schwerer. Bei „Schwerer“ zwei andere Wege | 33, 34 |
| **Ruhe** | Atemübung startet sofort, ohne Auswahl. Darunter drei andere Wege | 18 |
| Schlaf | Vier Klänge mit Timer, zwei Audios zum Einschlafen, Schlaf eintragen, letzte 7 Nächte | 22, 23, 24 |
| **Verlauf** | Stimmungskurve, gute Tage, Kalender, „Was auffällt“ (Gutes zuerst, mit einem Tipp auf die eigene Liste) | 25, 26, 27 |
| Einstellungen | Name, Töne, Sprechtempo, „Gut zu wissen“, Daten sichern und löschen | 28, 29, 36 |

Später, noch nicht gestalten: 7-Tage-Programme, KI-Begleiter, Erinnerungen, Apple Health.

## Wer macht was

- **ChatGPT**: Bilder, Symbole, Entwürfe. Alles im Ordner `design/`.
- **Claude**: die App selbst, alles in `src/`. Übernimmt die Entwürfe und baut die Bilder ein.

Bilder tauschen sich von selbst aus: Liegt eine Datei mit dem richtigen Namen in `design/art/`, nimmt die App sie beim nächsten Bauen.
Fehlt eins, springt ein anderes ein. Was noch offen ist, steht in [AUFTRAG-CHATGPT.md](AUFTRAG-CHATGPT.md).

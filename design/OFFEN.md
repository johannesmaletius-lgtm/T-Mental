# Offene Designpunkte

- Paket A: Alle 21 Motive liegen als WebP in 1024 × 1536 vor. Die von ImageGen erzeugten ruhigen, dunklen Petrolflächen liegen farblich nahe am Zielton `#1d4d4d`, sind aber nicht überall pixelgenau. Für einen nahtlosen Übergang kann Claude den unteren Bildrand im UI mit einem sanften Verlauf in den exakten Zielton überblenden.
- Paket B: `orb.webp`, `breath-front.webp` und `sleep-front.webp` haben echte Alphatransparenz. Die optionalen Ebenen `home-front`, `home-evening-front` und `mood-front` sind bewusst noch nicht separat abgetrennt: Die Motive sind bereits in den jeweiligen Hintergründen sichtbar. Eine neue freigestellte Ebene wäre nicht zuverlässig deckungsgleich und würde Motivteile doppeln. Die App kann diese drei Szenen weiterhin ohne Front-Ebene anzeigen.

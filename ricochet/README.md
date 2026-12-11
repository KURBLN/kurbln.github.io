# RICOCHET — Deploy

Dieser Ordner ist alles, was auf den Server muss. **~93 KB**, keine Abhängigkeiten,
kein Build-Schritt, kein Server-Code. Statisches Hosting reicht.

```
index.html                  82 KB   Spiel (Sim + Rendering + Audio + Touch, alles inline)
assets/sprites/*.png        11 KB   21 Sprites
ATTRIBUTION.md                      Credits (aktuell alles CC0, keine Pflicht)
assets/fonts/               leer    optional, siehe unten
```

## Hochladen

Ordnerinhalt ins Web-Root kopieren. Fertig.

Funktioniert unverändert auf GitHub Pages, Netlify, Vercel, Cloudflare Pages,
S3 + CloudFront, oder jedem Apache/nginx.

```bash
# lokal testen (NICHT per Doppelklick öffnen, siehe unten)
cd dist && python3 -m http.server 8000
```

## Mobile

Läuft ohne Extra-Datei — dasselbe `index.html` erkennt Touch und schaltet um:
Seitenpanel raus, Arena auf volle Breite, HUD als schmales Overlay oben.

**Steuerung — ein Daumen links, ein kontextabhängiger Daumen rechts:**

| | |
|---|---|
| linker Daumen | analoger Stick, erscheint dort, wo du hinfasst |
| rechter Daumen, Ball in der Hand | ziehen = zielen (Zeitlupe + Flugbahn), loslassen = Schuss |
| rechter Daumen, Ball unterwegs | halten = Fangfeld |

Der rechte Daumen macht zwei Jobs, aber **nie beide gleichzeitig** — zielen geht nur
mit Ball in der Hand, fangen nur ohne. Deshalb braucht es keine zwei Buttons.

Getestet: Deadzone, Analog-Magnitude, Zielen relativ zum Aufsetzpunkt, kein
Fehlschuss beim Loslassen des Fangfelds, Antippen der Mutations-Karten.

Der Viewport-Meta-Tag unterbindet Pinch-Zoom, Doppeltipp-Zoom und iOS-Rubberband.
Für „zum Home-Bildschirm hinzufügen" ist `mobile-web-app-capable` gesetzt.

## Zwei Dinge, die schiefgehen können

**1. `file://` funktioniert nicht zuverlässig.** Chrome blockiert das Laden der
Sprite-PNGs von `file://`-Seiten. Das Spiel stürzt nicht ab — es fällt auf
Vektor-Formen zurück und sieht falsch aus. Immer über HTTP ausliefern.

**2. Groß-/Kleinschreibung.** Lokal (macOS) ist das Dateisystem case-insensitive,
auf dem Server (Linux) nicht. Die Sprite-Namen im Code sind alle klein geschrieben —
also nichts umbenennen.

## Optional: Schriften

Das Spiel nutzt einen Monospace-Fallback und sieht ohne die Schriften korrekt aus.
Für den Arcade-Look zwei TTFs nach `assets/fonts/` legen:

| Datei | Font | Lizenz |
|---|---|---|
| `PressStart2P-Regular.ttf` | [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) | OFL-1.1 |
| `ChakraPetch-SemiBold.ttf` | [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) | OFL-1.1 |

`@font-face` ist bereits verdrahtet. Falls der Server `.ttf` nicht kennt:
`AddType font/ttf .ttf` (Apache) bzw. in die `mime.types` (nginx).

## Was NICHT auf den Server gehört

Alles andere im Projekt ist Entwicklungsmaterial:

- `prototype.html` — eingefrorene Phase-3-Referenz ohne Assets
- `sim.js`, `sim-pro.js`, `_sim_core.js` — Bot-Playtesting
- `tools/` — Sprite- und Attribution-Generatoren
- `01-brief.md` … `04-tuning.md`, `ASSETS.md` — Design-Dokumentation
- `assets/asset-manifest.json` — Quelle für ATTRIBUTION.md
- `assets/sprites/_contact_sheet.png` — Kontaktbogen zum Draufschauen
- `assets/sprites/anchor_*.png` — Altlast aus der Zeit vor den Truhen

## Caching

`index.html` enthält den gesamten Code, ändert sich also bei jedem Update.
Die Sprites sind stabil. Sinnvoll:

```
index.html          Cache-Control: no-cache
assets/*            Cache-Control: public, max-age=31536000
```

## Lizenz der Assets

Alles Mitgelieferte ist CC0 und selbst erzeugt — keine Namensnennungspflicht.
`ATTRIBUTION.md` liegt trotzdem bei, weil sie zur Pflicht wird, sobald du
CC-BY-Assets ergänzt (z. B. game-icons.net). Regenerieren mit:

```bash
python3 tools/make_attribution.py assets/asset-manifest.json --output ATTRIBUTION.md
python3 tools/make_attribution.py assets/asset-manifest.json --check   # als Release-Hook
```

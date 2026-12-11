# Fonts — drop-in

The game runs fine without these; it falls back to a monospace stack. Adding them
is the single cheapest visual upgrade available.

Download from Google Fonts and drop the `.ttf` files here with these exact names:

| File | Font | License |
|---|---|---|
| `PressStart2P-Regular.ttf` | [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) | OFL-1.1 |
| `ChakraPetch-SemiBold.ttf` | [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) | OFL-1.1 |

`@font-face` rules are already wired in `game.html` — no code change needed.

## Two things that matter

**OFL is safe here.** It permits embedding in a game, modification, and commercial
use. The conditions are that the font stays under OFL and that a *modified* font
doesn't reuse the original's reserved name. Neither is a problem for shipping a game.
No credit is legally required, though the manifest lists them anyway.

**Press Start 2P is a pixel font, so render it at integer multiples of 8px only**
(8, 16, 24, 32, 40). At 13px or 20px it turns to mush. The HUD already uses 13px for
stat readouts — if you drop this font in and the numbers look soft, that's why;
change those call sites to 16px, or let Chakra Petch handle the non-integer sizes.

"Free for personal use" fonts from font aggregator sites are **not** usable here —
a shipped game is commercial use even when it's free to play.

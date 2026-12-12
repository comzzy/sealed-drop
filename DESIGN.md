# Design notes

Main site: "evidence envelope" (Archivo / IBM Plex, navy ink + paper + blue + stamp red), mobile-first with a desktop layout from 1024px.

Three alternative landing previews (same content and links), picked from ui-ux-pro-max searches:

| URL | Style (skill result) | Palette (skill result) | Fonts (skill pairing) |
|---|---|---|---|
| /preview/a | Minimalism & Swiss Style | Architecture/Interior minimal: #171717 on #FFFFFF, accent #A16207 | Inter (Minimal Swiss) |
| /preview/b | Cyberpunk UI, toned down | VPN & Privacy Tool: #0F172A, card #192134, accent #22C55E | JetBrains Mono (Terminal CLI Monospace) |
| /preview/c | Editorial Grid / Magazine | News/Media Platform: #450A0A on #FEF2F2, red #B91C1C, blue #1E40AF | Libre Bodoni + Public Sans (Magazine Style) |

Build: `python3 scripts/build-site.py && python3 scripts/build-previews.py` writes `site/` (git-ignored).

# Pinterest vision board styles: what we know and what we built

Goal: templates that feel like what people already pin, so someone who saved a board on Pinterest can recreate that feeling by adding photos, without copying anyone's board.

## Evidence (and its limits)
No public source ranks vision board styles by search volume or use. Pinterest, Canva and Adobe publish trend writing, not numbers. What the sources do say:

| Finding | Source | Strength |
|---|---|---|
| Pinterest Predicts 2026 is about maximalism, escapism and handmade, scrapbook-style visuals ("Pen Pals") | Pinterest newsroom, Creative Bloq, Axios | Pinterest's own marketing, nothing vision-board specific |
| Canva's 2026 vision board listings cluster around beige/neutral collages, pink/feminine, black and white, minimalist/organic, plus scrapbook collages | Canva template pages | Template catalogue, not usage data |
| 2027 guides suggest building a board around one colour family, or a "whole life" board (home, work, relationships, interests), or a year timeline | bonniesorsby.com, imagine.art list | Commercial blogs |
| Adobe lists minimalist among popular Pinterest aesthetics; advice is to pick a colour scheme first and avoid clutter | Adobe Express, Her Campus | Blog advice |
| Nothing found that confirms polaroid or grid layouts as top trends | n/a | Gap |

Conclusion: the style families below are well supported as common looks, but their ranking is a judgement. To rank them, use our own data once launched (which template people pick and download; the events table already counts steps).

## Style families
| Family | Look | Status |
|---|---|---|
| Scrapbook / collage | Tilted snapshots with tape on paper, handwritten title, goals on a note card | Built: `scrapbook` |
| Polaroid wall | Instant-photo frames, slightly tilted, goals as handwritten captions | Built: `polaroid` |
| Neutral minimal | Warm off-white, one hero photo, serif year, thin ruled goal list | Built: `quiet` |
| Whole-life grid | Clean grid, goals labelled on the first photos | Built: `lifegrid` |
| One-colour board | Everything tinted to one colour family | Built: `onecolour` (six colours, photos tinted) |
| Year timeline | Photos along a path from January to December | Not built: needs a custom layout |
| Older three | Bento Grid, Editorial Magazine, Film Strip | Kept, listed after the new four |

## Built from the data list, not copied
Each template reproduces a layout idea (what is arranged how), never a specific board's pixels, stickers or lettering.

## How a person works with a template
1. Add photos; they fill the template's frames in order.
2. Adjust: "Move inside frame" drags and zooms a photo within its frame; "Swap places" moves a photo to another frame (drag one onto another, or tap one then the other).
3. Preview (header button on Template, Size and Adjust) shows the finished image exactly as it downloads.

## Where to add a template
`src/themes/<name>/<Name>.tsx`, register in `src/themes/index.ts`. Use `PhotoTile` for every photo (pass `rotate` if the frame is tilted), `Mat`/`Tape` from `src/themes/frames.tsx` for paper frames, and `gridLayout`/`uniformGrid` in `src/themes/layout.ts`. `tests/themes.test.ts` renders every theme for 1 to 15 photos at every size.

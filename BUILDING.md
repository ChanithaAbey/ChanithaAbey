# How the profile README is built

README.md is a column of SVG pictures. Each picture comes in four versions:
Day and Night (`-light`, `-dark`), each wide (900 units across) and narrow
(400 units, `-narrow`). The `<picture>` elements in README.md pick the one that
matches the reader's colour scheme, and the narrow one on screens up to 600 px
wide, so the text stays readable on a phone. Where a browser ignores the width
query, the wide version shows.

Everything is drawn by `scripts/build.mjs` from `content.json` and
`data/activity.json`. Don't edit README.md or anything in `assets/` by hand: the
next build overwrites them.

## Editing the content

Change `content.json`, then run the build:

```sh
npm install          # once: opentype.js and simple-icons
node scripts/build.mjs
```

| Key | What it draws |
| --- | --- |
| `hero` | The dark card at the top: the name, one line, and `place` (two parts). |
| `links` | The four buttons under the hero. `kind` picks the icon. |
| `stats` | The five figures under small capitals. `key` is a field of `data/activity.json`; `{year}` in a label becomes the current year. |
| `about` | The section's title, italic subtitle and up to three short paragraphs. |
| `work.items` | One card each, two to a row, in order. `repo` is where the live facts come from; `language` overrides GitHub's guess; `note` adds a fact; `forks: false` hides the fork count. `mark` is the engraving in the corner: `lamp`, `mask`, `shield`, `scales`, `halteres`, `cup`, `wings` or `abacus`. A card with one link gets one wide button; with two, two narrow ones. |
| `stack.cards` | Six cards. `icons` are Simple Icons slugs, drawn in roundels; `items` are the names listed underneath. |
| `building` | The Opti5 Labs card and its two figures. |
| `activity` | The ledger's title, caption and figure labels. |
| `footer` | The closing line and the address the footer links to. |

Section numerals (I to V) follow the order in `scripts/build.mjs`.

Straight apostrophes in the copy are set as typographic ones. Links, slugs and
keys are left alone. The build deletes images that are no longer used.

## The design

- Panels are framed in two thin rules with a square block and a rosette at each
  corner. The grain is laid over the panels only; outside them the pictures are
  transparent, so the page shows through.
- Day: very pale blue panels, cobalt (#3752be) rules and art, near-black text.
  Night: near-black panels, cobalt rules, lighter cobalt art, off-white text.
  The hero is a dark card in both. The tokens are in `scripts/lib/svg.mjs`.
- Type: Ruigslay for the name only; Cinzel for titles, labels and figures;
  Newsreader for text, and its italic for subtitles.
- The engravings (owl, amphora, Ionic capital, laurel, lyre, the project marks
  and the meander) are drawn as SVG line work in `scripts/lib/engravings.mjs`.
- Tool logos are from Simple Icons (CC0), recoloured. Simple Icons has no mark
  for Java, AWS, Azure or OpenAI, so those are named but not drawn; Java is
  shown with the OpenJDK mark.
- The Opti5 Labs logo, `art/opti5.webp`, is the portfolio's
  `assets-src/logos/opti5.png` scaled to 260 px high. The build recolours it to
  the theme's ink through its alpha channel.

## Fonts

Text is set as outlined paths, so no web fonts are needed and the pictures look
the same everywhere. Cinzel and Newsreader are in `fonts/`, under the SIL Open
Font License (the licences are beside them). Ruigslay may not be redistributed,
so it is not in this repository: the build looks for `ruigslay/Ruigslay.otf` in
`../portfolio-website/public/fonts`, or in `FONTS_DIR`.

## The live figures

`.github/workflows/build.yml` runs every day, on every push to `main` and on
demand. It:

1. fetches the contribution calendar, the public repository count, the stars on
   those repositories, the pull requests merged into other people's
   repositories, and the language, stars and forks of every featured project
   (`scripts/fetch-activity.mjs`, written to `data/activity.json`),
2. redraws the stat row, the project cards and the activity ledger, and their
   alt text in README.md (`node scripts/build.mjs live`), and
3. commits only if something changed.

It needs nothing installed. The live pictures are set from
`scripts/glyph-cache.json`, the printable ASCII of the text faces, which the
local build writes. The local build sets all text but the name from the same
cache, so both draw the live pictures identically. Commits made by the Action
don't start the workflow again.

The repository needs write access for the Action: Settings > Actions > General
> Workflow permissions > Read and write permissions.

"Contributions in 2026" counts from 1 January; the ledger's figure counts the
last 365 days. Merged pull requests are those in repositories not owned by the
profile (`author:ChanithaAbey is:pr is:merged -user:ChanithaAbey`). Stars are
summed over public repositories that are not forks.

### Private contributions

The built-in `GITHUB_TOKEN` is enough. It counts what anyone can see on the
profile. That includes private contributions if "Include private contributions
on my profile" is on (Settings > Public profile > Contributions & activity):
they then count towards the totals, without any detail.

A personal access token is needed only to count private contributions while that
setting is off. To use one, create a classic token with only the `read:user`
scope, add it as a repository secret named `LEDGER_TOKEN`, and the workflow uses
it instead.

A local build uses `GITHUB_TOKEN` or `GH_TOKEN` if one is set, and otherwise
keeps `data/activity.json` as it is:

```sh
GITHUB_TOKEN=$(gh auth token) node scripts/fetch-activity.mjs
node scripts/build.mjs
```

## Checks

- Every SVG is under 1 MB; the build stops if one is not. A reader downloads one
  version of each picture, about a quarter of `assets/`.
- No SVG contains a script or loads anything from outside: the logo is a data
  URI and the text is paths. The only outside image is the profile views
  counter.

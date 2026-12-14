# How the profile README is built

README.md is one column of SVG images, each in a light (Day) and a dark (Night)
version. GitHub shows the one that matches the reader's colour scheme. Every
image is the full width of the column, and its top and bottom edges are the same
colour as its neighbours', so the column reads as one piece.

Everything is drawn by `scripts/build.mjs` from `content.json`. Don't edit
README.md or anything in `assets/` by hand: the next build overwrites them.

## Editing the content

Change `content.json`, then run the build:

```sh
npm install          # once: opentype.js, wawoff2 and sharp
node scripts/build.mjs
```

| Key | What it draws |
| --- | --- |
| `sky` | The hero: the name (two lines) and the line under it. `alt` is the hero's alt text. |
| `about` | Three short paragraphs beside Athena. The image links to `about.link`. |
| `achievements.items` | One line on the slab each: `title`, then `meta` underneath. Keep the site's wording. |
| `projects.items` | One chamber in the labyrinth each, in order, with `name` and a one-line `line`. Up to five. `links` become the tablets under the plan; the first link is also where the name tablet goes. |
| `skills.cards` | The six bronze plates. Names only. |
| `ledger` | The caption and the three figure labels. |
| `contact` | The finale's line, and one row per link. |

The build also writes the alt text of every image into README.md, from the same
copy, and deletes images that are no longer used.

Straight apostrophes in the copy are set as typographic ones (Dean's becomes
Dean’s). Links are left alone.

### Fonts

Text is set as outlined paths, so no web fonts are needed and the images look
the same everywhere. The fonts themselves are not in this repository. The build
looks for them in `../portfolio-website/public/fonts` and
`../portfolio-website/assets-src/fonts`, or in `FONTS_DIR`:

- `ruigslay/Ruigslay.otf` (display)
- `Newsreader-Regular.ttf` (text)
- `switzer/Switzer-Regular.woff2` and `switzer/Switzer-Medium.woff2` (labels)

### Statues

`art/` holds the statue cutouts, recompressed from the site's processed images
by `node scripts/art.mjs`. They are embedded in the SVGs as WebP data. All of
them are draped or cropped, so none shows genitals.

## The ledger

`.github/workflows/build.yml` runs every day, on every push to `main` and on
demand. It:

1. fetches the contribution calendar and the public repository count from the
   GraphQL API (`scripts/fetch-activity.mjs`, written to `data/activity.json`),
2. redraws `assets/ledger-light.svg` and `assets/ledger-dark.svg` and the
   ledger's alt text in README.md (`node scripts/build.mjs ledger`), and
3. commits only if something changed.

It needs nothing installed. The figures are set from `scripts/glyph-cache.json`,
a small subset of the fonts that the local build writes. Commits made by the
Action don't start the workflow again.

The repository needs write access for the Action: Settings > Actions > General
> Workflow permissions > Read and write permissions.

### Private contributions

The built-in `GITHUB_TOKEN` is enough. It counts what anyone can see on the
profile. That includes private contributions if "Include private contributions
on my profile" is on (Settings > Public profile > Contributions & activity):
they then count towards the totals, without any detail.

A personal access token is needed only to count private contributions while that
setting is off. To use one, create a classic token with only the `read:user` scope, add it
as a repository secret named `LEDGER_TOKEN`, and the workflow uses it instead.

A local build uses `GITHUB_TOKEN` or `GH_TOKEN` if one is set, and otherwise
keeps `data/activity.json` as it is:

```sh
GITHUB_TOKEN=$(gh auth token) node scripts/fetch-activity.mjs
node scripts/build.mjs
```

## Checks

- Every SVG is under 1 MB, and all of them together are about 2.5 MB.
- No SVG contains a script or loads anything from outside: the images are data
  URIs and the text is paths.
- The clouds in the hero drift slowly. The drift stops for readers who ask for
  reduced motion.

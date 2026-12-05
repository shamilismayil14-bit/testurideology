# Your own pictures

Put images here and they appear automatically on the next deploy (no code changes):

- `figures/<figure-id>.jpg` (or .png / .webp): portrait of a historical figure, e.g. `figures/lenin.jpg`, `figures/luxemburg.jpg`.
  The id is the last part of the figure's page address: /figures/**lenin**.
- `parties/<party-id>.png` (or .svg / .jpg / .webp): party logo, e.g. `parties/gb-lab.png`, `parties/az-yap.png`.
  The id is the last part of the party's page address: /parties/**gb-lab**.

Square images work best (at least 200 x 200). Only add pictures you are allowed to use.

## Quick way: one zip file

Zip your folder of portraits and name the zip `figures.zip` (logos: `parties.zip`).
Upload that ONE file into `src/photos/` on GitHub. The site unzips it when it rebuilds and makes big images smaller.
A file on GitHub's website can be at most 25 MB; if your zip is bigger, split it into `figures1.zip`, `figures2.zip`, …

## Party logos, automatically

`python3 scripts/fetch_logos.py` (run on your own computer, from the project folder) downloads every party's
logo from Wikidata (P154 "logo image"), falling back to the Wikipedia article's main image when it looks like a logo.
It saves them in `src/photos/parties/images/` with `src/photos/parties/logos.json`, which the site reads.
Commit and push both. A logo you upload yourself as `src/photos/parties/<id>.png` takes priority.

## Figure portraits, automatically

`python scripts/fetch_portraits.py` downloads a portrait for every figure that doesn't have one yet, from the figure's
English Wikipedia article (about a minute). It saves them as `src/photos/figures/<id>.jpg` and writes
`src/photos/figures/credits.json` with the page each picture came from. Check the printed list for a wrong person, then commit and push.

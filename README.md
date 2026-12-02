# testurideology (beta)

A political ideology test: find your ideology through six families of political thought, or score yourself on 26 axes and see your closest ideologies.

Live site: `https://<your-github-username>.github.io/testurideology/`

## How it works

- Static site (Vite + React + TypeScript), hosted free on GitHub Pages. No server, no accounts: answers stay in the browser and in the result link.
- All content is data in `src/data/`, generated from the scoring workbook and the flowcharts by `scripts/convert.py`.
- Scoring, regime names and matching are in `src/lib/scoring.ts` and follow the build plan exactly (sections 5a–5c).
- Unit tests (`npm test`) check the worked example, the regime check values, every flowchart path, and that 20 historical figures land on their expected ideology and regime.

## Develop

```bash
npm install
npm run dev      # local preview
npm test         # unit tests
npm run build    # static files in dist/
```

## Update the content

Edit the workbook, then regenerate the data:

```bash
python3 scripts/convert.py Ideology_scoring_workbook_v9.xlsx Figures_scoring_workbook_v1.xlsx
```

## Deploy

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). In the repository settings, set **Pages → Source** to **GitHub Actions** once.

## Beta

The site is unlisted: `noindex` in `index.html` and `robots.txt` blocks search engines. Remove both at public launch.

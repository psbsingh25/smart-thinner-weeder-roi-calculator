# Salinas Valley ROI Calculator

This local review app compares current lettuce and specialty-crop programs against AI sprayers or laser weeders.

## Local review flow

1. Open the project root:
   `/Users/paramveersingh/Library/CloudStorage/OneDrive-UniversityofCalifornia,Davis/Projects/2026/Auto-Thinner and Weeder ROI Calculator/smart-spray-roi--main`
2. Start a static server:
   `./scripts/review_local.sh`
3. Open:
   `http://127.0.0.1:8010`

## Current app structure

- `public/index.html` holds the workflow layout.
- `public/app.js` manages visibility, validation, modal behavior, and results rendering.
- `public/calculator.js` contains the ROI engine and scenario PDF export.
- `public/guide-content.js` contains the guide content and guide PDF export.
- `public/how-to-use.html` is the standalone guide page.

## Publishing path

Use the local review flow first. After local approval:

1. Publish the existing local repo to a public GitHub repository.
2. Connect that repository to Cloudflare Pages.
3. Set the output directory to `public`.
4. Leave the build command empty unless the project later adopts a bundler.

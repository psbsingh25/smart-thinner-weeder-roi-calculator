# Cloudflare Pages Setup

Use Cloudflare Pages as the final hosting path after the local review build is approved.

## Recommended settings

- Framework preset: `None`
- Build command: leave blank
- Build output directory: `public`
- Production branch: `main`

## Publish sequence

1. Review the calculator locally.
2. Push the approved version to GitHub.
3. In Cloudflare Pages, create a new project from that GitHub repository.
4. Confirm the settings above.
5. Let `main` deploy to production and use branch previews for future UI review.

# Saikou Neo wiki

The help and guide site for Saikou Neo, an anime app for Android TV and Fire TV. It is built with Fumadocs and will live at saikou.tv/wiki.

## Run it locally

```sh
npm ci
npm run dev
```

## Deploy

The site runs on a Cloudflare Worker named `saikou-neo-wiki` that serves the built files in `dist/`. The Deploy workflow in GitHub Actions deploys it: each merge to `main` builds the site and runs `wrangler deploy`, using the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets. Other branches are not deployed, so check a change locally before merging. Run `npm run dev` and open `http://localhost:3000/wiki`.

Until the site goes live on saikou.tv, it is only on its workers.dev address. To deploy by hand, sign in with `npx wrangler login`, then run:

```sh
npm run build
npm run deploy
```

The Lighthouse workflow checks the home page on every pull request with a mobile profile. Accessibility must score 100. A performance score under 90 shows a warning.

## Licence

The code and config are under the MIT licence (see `LICENSE`). The written content and media are under CC BY 4.0 (see `LICENSE-CONTENT`).

# Saikou Neo wiki

The help and guide site for Saikou Neo, an anime app for Android TV and Fire TV. It is built with Fumadocs and lives at [saikou.tv/wiki](https://saikou.tv/wiki).

## Run it locally

```sh
npm ci
npm run dev
```

## Deploy

The site runs on a Cloudflare Worker that serves the built files in `dist/`. Workers Builds deploys it: each merge to `main` builds the site and runs `wrangler deploy`. Other branches are not deployed, so check a change locally before merging. The Worker has two routes on saikou.tv, `/wiki` and `/wiki/*`, set in `wrangler.jsonc`. The main site serves everything else on the domain.

Cloudflare matches routes against the whole address, query string included, so the `/wiki` route misses links like `/wiki?utm_source=x`. A redirect rule on the saikou.tv zone, set in the Cloudflare dashboard under Rules, sends `/wiki` with any query string to plain `/wiki` with a 301. Pages under `/wiki/` don't need it. Run `npm run dev` and open `http://localhost:3000/wiki`.

To deploy by hand, sign in with `npx wrangler login`, then run:

```sh
npm run build
npm run deploy
```

## Ask AI

Ask AI answers reader questions from the help pages with a Workers AI model. Only `POST /wiki/api/chat` runs Worker code. Everything else is a static file. It uses these bindings from `wrangler.jsonc`:

- `AI`: the model.
- `ASK_LIMIT`: five questions a minute from each visitor.
- `ASK_BUDGET`: a Durable Object that caps answers for the whole site at 400 a day (see `worker/budget.ts`). The count starts again at 00:00 UTC.

`npm run dev` serves the pages but not the chat endpoint, so Ask AI shows an error there. To try it, sign in with `npx wrangler login` and run `npm run preview`. It builds the site and runs the Worker with `wrangler dev`. The model runs remotely, so questions asked in preview count towards the account's real daily Workers AI allowance.

## Checks

The Lighthouse workflow checks the home page, a page with device frames and the error lookup on every pull request with a mobile profile. Accessibility must score 100. A performance score under 90 shows a warning. CI also bundles the Worker with `wrangler deploy --dry-run` and checks links inside the site. A weekly workflow checks links to other sites.

## Licence

The code and config are under the MIT licence (see `LICENSE`). The written content and media are under CC BY 4.0 (see `LICENSE-CONTENT`).

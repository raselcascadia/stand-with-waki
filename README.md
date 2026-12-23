# Stand with Waki

Frontend for [stand-with-waki.vercel.app](https://stand-with-waki.vercel.app/), a bilingual treatment fundraiser for Waki As Sami's mother.

## Start locally

Use Node.js 22, then run `npm ci` and `npm run dev`. Open http://127.0.0.1:3020. Run `npm run build` before submitting changes.

## Where to edit

| File | Purpose |
| --- | --- |
| `src/app/Fundraiser.tsx` | Bangla/English text, page sections and donation form |
| `src/app/FundraisingProgress.tsx` | Circular funding chart and totals |
| `src/app/globals.css` | Colors, typography, spacing and mobile layout |
| `src/app/layout.tsx` | Page title, metadata, fonts and public site URL |
| `src/app/icon.svg` | Site icon |
| `src/app/opengraph-image.tsx` | Image shown when the link is shared |

Keep Bangla sentences with English names and form labels such as Waki As Sami, Name, Email and Phone. The visual identity uses teal, ivory and gold with locally hosted Noto Bengali fonts.

## Collaboration

Create a branch for your changes, commit and push it, then open a pull request to `main`. Rasel reviews and publishes updates to the existing Vercel project. A GitHub push does not automatically change the live website. Vercel access is separate from repository access.

This repository is the place for future frontend/design work. It contains no payment backend or payment credentials. Payment verification remains on the existing server.

## Payment and progress rules

- Goal: BDT 500,000. This page's opening balance is zero.
- Count only payments confirmed by the server. The earlier family-reported BDT 357,981.91 stays separate.
- Donation count means confirmed contribution transactions, not unique people.
- Do not hardcode raised totals or mark payments successful in the frontend.
- Preserve checkout references, payment status checks and the public sharing URL.
- Keep patient/story updates consistent with details approved by the family.

The public API defaults to `https://api.jorabd.com`. No `.env` is needed for the default frontend configuration. The production server permits requests from approved live domains; local payment/total requests can be rejected by that restriction. You can still edit the page layout locally. Do not submit real payments for design testing.

Optional local configuration uses `NEXT_PUBLIC_API_URL` for a dedicated development backend and `NEXT_PUBLIC_SITE_URL` for the public campaign URL. Both values are public: never put payment keys, passwords or private user data in frontend settings or Git.

## Publishing — owner only

After reviewing and building the changes, the Vercel project owner can link this folder to the existing `stand-with-waki` project and publish it:

```sh
vercel link --project stand-with-waki --scope rasels-projects-897becc9 --yes
vercel deploy --prod --scope rasels-projects-897becc9
```

Do not commit `.env*`, `.vercel`, `.next` or `node_modules`. This repository needs no backend or payment secrets.

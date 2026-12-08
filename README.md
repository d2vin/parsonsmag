# Parsons Magazine

A photo magazine site: each artist gets a full-screen gallery on the home page (`/`), and `/book` is a flippable 3D version of the issue.

## Photos

The original photos live on S3 and some are very large (up to 8000×11200, ~30 MB), so the site doesn't load them directly. `scripts/optimize-photos.sh` downloads them and writes web-sized copies to `src/assets/photos/<artist>/`, which `src/data/artists.ts` imports. To add or change photos:

1. Upload the original to S3 and add its file name to the list in `scripts/optimize-photos.sh`.
2. Run `./scripts/optimize-photos.sh` (needs ImageMagick).
3. Import the new file in `src/data/artists.ts`. To put it in the book too, add it to `PAGES` in `src/components/magazine-book.tsx`.

---

# Create T3 App

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`.

## What's next? How do I make an app with this?

We try to keep this project as simple as possible, so you can start with just the scaffolding we set up for you, and add additional things later when they become necessary.

If you are not familiar with the different technologies used in this project, please refer to the respective docs. If you still are in the wind, please join our [Discord](https://t3.gg/discord) and ask for help.

- [Next.js](https://nextjs.org)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://prisma.io)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)

## Learn More

To learn more about the [T3 Stack](https://create.t3.gg/), take a look at the following resources:

- [Documentation](https://create.t3.gg/)
- [Learn the T3 Stack](https://create.t3.gg/en/faq#what-learning-resources-are-currently-available) — Check out these awesome tutorials

You can check out the [create-t3-app GitHub repository](https://github.com/t3-oss/create-t3-app) — your feedback and contributions are welcome!

## How do I deploy this?

Follow our deployment guides for [Vercel](https://create.t3.gg/en/deployment/vercel), [Netlify](https://create.t3.gg/en/deployment/netlify) and [Docker](https://create.t3.gg/en/deployment/docker) for more information.

# nagenodtwo-family-archive

Private family journal and photo archive for `nagenodtwo.com`.

Site title: **Story of Your Life**

## What This Is

This is a simple Next.js site for a private family archive. It is based on the first archive site, but starts clean so this child has separate content, images, GitHub history, Vercel deployment, and CMS authentication.

- Posts live in `content/posts`
- Photos live in `public/uploads`
- Decap CMS is available at `/admin`
- WordPress migration scripts are included for importing content later
- Comments are intentionally not included

## Local Development

Install dependencies:

```bash
npm install
```

Run the site:

```bash
npm run dev
```

Open `http://localhost:3000`.

The default site password, if password protection is restored later, is:

```text
nagenodtwo
```

To override it locally, create `.env.local`:

```bash
SITE_PASSWORD=your-password
```

## Creating Posts

Posts are Markdown/MDX files in `content/posts`. Migrated WordPress posts can also contain trusted HTML from the old export.

Example:

```mdx
---
title: First Day of School
date: 2026-09-01
excerpt: A small memory from a very big morning.
images:
  - /uploads/first-day.jpg
---

Write the story here.
```

The `images` list creates a large photo gallery at the top of the post. You can also place images directly in the body with Markdown.

## CMS Usage

The admin CMS lives at:

```text
/admin
```

This project uses Decap CMS with the GitHub backend. The repo is configured as:

```yaml
repo: calebdonegan/nagenodtwo-family-archive
```

Decap CMS also requires GitHub authentication. This project includes Vercel API routes for the GitHub OAuth flow.

Create a GitHub OAuth App with:

```text
Homepage URL: https://www.nagenodtwo.com
Authorization callback URL: https://www.nagenodtwo.com/api/callback
```

Then add these Vercel environment variables for Production and Preview:

```text
GITHUB_CLIENT_ID=your GitHub OAuth app client ID
GITHUB_CLIENT_SECRET=your GitHub OAuth app client secret
GITHUB_REDIRECT_URI=https://www.nagenodtwo.com/api/callback
```

Never commit the client secret to the repo. Once GitHub auth is configured, `/admin` can create posts and upload photos into `public/uploads`.

## Password Protection

Password protection is currently disabled to keep deployment simple and reliable.

The old password page is still present at `/password`, but the main site no longer redirects to it. If you want to restore private access later, add a Vercel-supported auth layer or a small server-side gate after the site is live.

## Vercel Deploy

1. Push this repository to GitHub.
2. Create a new Vercel project from the GitHub repo.
3. Use the default Next.js settings.
4. Add the GitHub OAuth environment variables listed above.
5. Deploy.
6. Confirm `/`, `/posts`, individual posts, and `/admin` load correctly.

## DNS Setup For HostGator

In Vercel, add the domains:

```text
nagenodtwo.com
www.nagenodtwo.com
```

Then update DNS in HostGator:

- Point the apex/root domain `nagenodtwo.com` to Vercel using Vercel's recommended `A` record.
- Point `www` to Vercel using Vercel's recommended `CNAME` record.
- Use the exact DNS values Vercel shows in the project domain settings, since Vercel may update their recommended records.

After DNS changes, return to Vercel and wait for domain verification and SSL provisioning.

## Later WordPress Import

The WordPress export is not included yet. This repo includes a placeholder `migration` folder for that future work.

When you are ready:

1. Export WordPress content as XML from WordPress admin.
2. Place the export at `migration/wordpress-export.xml`.
3. Run:

```bash
npm run migrate:wordpress
```

4. Review generated posts in `content/posts`.
5. Review `migration/media-urls.txt` for images that still need to be downloaded or copied into `public/uploads`.
6. Download and rewrite WordPress images:

```bash
npm run migrate:media
```

This downloads files into `public/uploads/wordpress` and rewrites migrated posts to use local `/uploads/wordpress/...` paths.

7. If any downloads fail, review `migration/media-map.json`.
8. Run `npm run dev` and review the imported posts.

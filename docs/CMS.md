# Content from the CMS

Since December 2026 the site's content is edited in a Django CMS, [reyprashant/prashant-portfolio-cms](https://github.com/reyprashant/prashant-portfolio-cms), at `prashantadhikari.com/admin/`. This app renders it. The CMS repository's `documentation/` covers editing, the API and running the CMS; this page covers the frontend side.

## How it works

```
src/lib/cms/
  content.ts   getContent(): fetch GET /api/v1/content/, map to SiteContent, cache (tag "cms")
  model.ts     SiteContent: the typed content every page renders
  types.ts     CmsBundle: the API's JSON contract (mirror of the CMS's api/serializers.py)
  defaults.ts  the built-in content from src/data, as a SiteContent
  contact.ts   store contact form messages in the CMS
src/lib/posts.ts             blog posts from the CMS, or the MDX files as fallback
src/app/api/revalidate/      POST endpoint the CMS calls after every save
scripts/cms/export-seed.ts   one-off export of src/data and the MDX posts into the CMS seed
```

- **Server components read content from `getContent()`**, for example `const { work } = await getContent()`. Nothing outside `src/lib/cms` imports page copy from `src/data` directly.
- **Caching.** `getContent()` is a `'use cache'` function tagged `cms`, so pages stay prerendered. It refreshes:
  - at once, when the CMS calls `POST /api/revalidate` after an admin save;
  - otherwise every 15 minutes.
- **Fallback.** If `CMS_URL` is empty or the CMS is unreachable, `getContent()` returns the built-in content (`defaults.ts`). If the CMS was meant to be there, it retries after a minute. Fields the CMS leaves out also fall back one by one, so a partial response never breaks a page.
- **Blog.** With the CMS connected, posts and their HTML (Markdown rendered by the CMS) come from `/api/v1/posts/`. Without it, the MDX files in `src/content/blog` are used.
- **Contact form.** When `CMS_URL` and `CMS_API_TOKEN` are set, each accepted message is stored in the CMS admin (Contact > Contact submissions), and also emailed if Resend is configured. The form shows success when at least one worked. With only the CMS configured, the form is enabled in production.

## The admin at /admin

The admin is at **prashantadhikari.com/admin/**.

- **Production:** nginx sends `/admin/`, `/static/`, `/media/` and `/api/v1/` to the CMS before Next.js sees them. The snippet is `deploy/nginx-admin-locations.conf` in the CMS repository.
- **Local development:** the CMS runs on another origin (`http://127.0.0.1:8055`), so `next.config.ts` forwards the same paths with rewrites, and `localhost:3000/admin/` works too.
- **No loop:** the rewrites switch off when `CMS_URL` is the site's own origin.

## Edit mode (click to edit on the site)

`src/components/cms/EditMode.tsx`, mounted in the root layout.

- **Turning it on:** open any page with `?edit=1`, which the admin's "Edit on the website" button does.
- **Turning it off:** `?edit=0`, or the "Exit edit mode" button. The flag lives in `sessionStorage`, so it also ends with the tab.
- **What it adds:** while on, every element with `data-cms-edit="<page>.<block>"` gets an orange Edit button linking to `/admin/pages/<page>/#<block>` in the CMS page editor. After Save the editor returns there.
- **Marking sections:** sections are marked through the `cmsEdit` prop on `Section`, `PageHero`, `CtaBand` and `RoleList`. The ids must match `portfolio/page_map.py` in the CMS.
- **Visitors and security:** visitors never see edit mode unless they open an `?edit=1` link, and the buttons only lead to the admin sign-in. `tests/edit-mode.spec.ts` covers it.

## Not in the CMS

These are part of the interface and change with the code, not the content:

- navigation structure (`src/data/nav.ts`);
- contact form labels and topics (`src/data/contact.ts`);
- the logo monogram, favicon and OG card template;
- schema.org organisation facts for Zenox, Diorite and AICN (`src/data/site.ts`).

## Environment

| Variable | When | Meaning |
| --- | --- | --- |
| `CMS_URL` | build and runtime | CMS origin: `https://prashantadhikari.com` in production (nginx routes /admin/, /static/, /media/ and /api/v1/ to the CMS), `http://127.0.0.1:8055` locally. Empty: built-in content. At build time it also allows images from that host's `/media/` through `next/image`. |
| `CMS_API_TOKEN` | runtime | Same value as `CMS_API_TOKEN` in the CMS. Lets the contact form store messages. |
| `CMS_REVALIDATE_SECRET` | runtime | Same value as `FRONTEND_REVALIDATE_SECRET` in the CMS. Authorises `POST /api/revalidate`. |

With Docker: put all three in the server's `.env`. `docker-compose.yml` passes `CMS_URL` as a build argument as well.

## Local development with the CMS

```bash
# terminal 1: the CMS (see its README for the first-time setup)
cd ../prashant-portfolio-cms
SECRET_KEY=dev DEBUG=True CMS_PUBLIC_URL=http://127.0.0.1:8055 CMS_API_TOKEN=dev-token \
  FRONTEND_REVALIDATE_URL=http://localhost:3000/api/revalidate FRONTEND_REVALIDATE_SECRET=dev-secret \
  .venv/bin/python manage.py runserver 127.0.0.1:8055

# terminal 2: this app
CMS_URL=http://127.0.0.1:8055 CMS_API_TOKEN=dev-token CMS_REVALIDATE_SECRET=dev-secret npm run dev
```

A CMS on `127.0.0.1` or `localhost` makes `next.config.ts` allow local-IP image optimisation for that host only.

## Tests

The Playwright suite passes with or without the CMS:

- `npm run test:e2e` tests the built-in content.
- To test against a running CMS, start the server with `CMS_URL` set and run `CMS_URL=http://127.0.0.1:8055 npx playwright test`.

The production-origin test ignores the CMS's own host.

## Re-seeding the CMS

`npx -y tsx@4.19.2 scripts/cms/export-seed.ts ../prashant-portfolio-cms/portfolio/seed` writes `portfolio.json` and copies the images. The CMS loads it with `manage.py import_portfolio`. This was done once to move the content. After launch the CMS is the source of truth, so only re-seed a fresh CMS.

## Adding content types

See `documentation/ARCHITECTURE.md` in the CMS repository: model, serializer, `types.ts`, `model.ts`, `defaults.ts`, mapper, component.

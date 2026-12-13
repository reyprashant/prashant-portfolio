# SEO deployment and account setup

Everything here needs your server, DNS or Google/Bing accounts. The code
changes on the `seo-optimization` branch are already done and tested locally.

Do the steps in order. Steps 1 to 3 fix production; the rest connect accounts.

---

## 1. Server environment (`.env` next to `docker-compose.yml`)

```dotenv
# Required. Without it the old build advertised http://localhost:3000.
# (The code now falls back to https://prashantadhikari.com, but set it anyway.)
NEXT_PUBLIC_SITE_URL=https://prashantadhikari.com

# Google Analytics 4. Docker builds default to G-XYF47VX7J9; set empty to turn off.
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XYF47VX7J9

# Optional override of the personal email in src/data/site.ts
# (prashantadhikari1216@gmail.com). The work email is fixed in site.ts.
NEXT_PUBLIC_CONTACT_EMAIL=
NEXT_PUBLIC_CONTACT_PHONE=

# Contact form delivery (step 7). The form stays hidden until all three are set.
RESEND_API_KEY=
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL=

# Signs the form timestamp. Generate with: openssl rand -hex 32
CONTACT_FORM_SECRET=

# Cloudflare Turnstile (step 8). Enabled automatically when both are set.
TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
```

`NEXT_PUBLIC_*` values are compiled into the build, so change them and then
rebuild (`docker compose up --build -d`), not just restart.

## 2. nginx

The live server answers only on HTTP/1.1, has no certificate for `www`, and
returns 404 for `http://www.prashantadhikari.com/`. Google still indexes about
30 old `www.` URLs from the domain's previous owner, so `www` must redirect.

Expand the certificate to cover `www`:

```bash
sudo certbot --nginx --expand -d prashantadhikari.com -d www.prashantadhikari.com
```

Then make the server blocks look like this (keep your existing certificate
paths; nginx 1.24 uses `listen ... http2`):

```nginx
# HTTP, both hosts: one hop to the canonical HTTPS origin.
server {
    listen 80;
    listen [::]:80;
    server_name prashantadhikari.com www.prashantadhikari.com;
    return 301 https://prashantadhikari.com$request_uri;
}

# HTTPS www: one hop to the apex.
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name www.prashantadhikari.com;
    ssl_certificate     /etc/letsencrypt/live/prashantadhikari.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/prashantadhikari.com/privkey.pem;
    return 301 https://prashantadhikari.com$request_uri;
}

# HTTPS apex: the site.
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name prashantadhikari.com;
    ssl_certificate     /etc/letsencrypt/live/prashantadhikari.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/prashantadhikari.com/privkey.pem;

    # CMS admin at /admin/ (and /static/, /media/, /api/v1/): paste the blocks from
    # deploy/nginx-admin-locations.conf in the prashant-portfolio-cms repository here.

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        # The contact form rate limit trusts the LAST entry, which nginx appends.
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
```

The app now returns 410 Gone for `/machines/*` and `/service`, and 301s any
`www` request that reaches it, so the old URLs drop out once Google recrawls.

## 3. Deploy

```bash
git fetch && git checkout seo-optimization   # or merge it into main first
docker compose up --build -d
```

> **Next.js security notice.** Next.js 16.4.3 has 7 moderate advisories
> (`npm audit`; fixed in 16.5.1). In this version `next build` stops once
> with an upgrade notice and succeeds on retry. A fresh Docker build may stop
> at that notice. If the build fails with `SecurityFatalError`, rerun it, or
> upgrade Next.js first (recommended).

Check after deploying:

```bash
curl -s https://prashantadhikari.com/robots.txt          # Sitemap: https://prashantadhikari.com/sitemap.xml
curl -s https://prashantadhikari.com/sitemap.xml | head  # https URLs, no localhost
curl -s https://prashantadhikari.com/ | grep -o '<link rel="canonical"[^>]*>'
curl -sI http://www.prashantadhikari.com/about           # 301 -> https://prashantadhikari.com/about
curl -sI https://www.prashantadhikari.com/machines/x     # 301, then 410 on the apex
curl -sI https://prashantadhikari.com/favicon.ico        # 200
curl -s https://prashantadhikari.com/llms.txt | head -3   # "# Prashant Adhikari"
curl -sI https://prashantadhikari.com/feed.xml           # 200, application/rss+xml
curl -s https://prashantadhikari.com/.well-known/security.txt
curl -s -o /dev/null -w '%{http_version}\n' https://prashantadhikari.com/  # 2
```

**Rollback:** `git checkout main && docker compose up --build -d`. Every
change is on the `seo-optimization` branch; `main` is untouched.

## 4. Google Search Console

Access confirmed (Domain property `sc-domain:prashantadhikari.com`).

State on 13 December 2026: 5 pages indexed, 49 not indexed, no sitemap
ever submitted, no Core Web Vitals data yet.

| Not-indexed reason | URLs | Cause | Fix |
| --- | --- | --- | --- |
| Duplicate without user-selected canonical (3) | /work, /privacy, a blog post | Canonical pointed at localhost | Deploy, then request indexing |
| Alternate page with proper canonical tag (40) | Previous owner's www /machines and /contact?model= pages | Old site | 410 + www redirect (deploy), removals (done) |
| Not found (3), Page with redirect (1) | http://www, an old machine URL, http apex | nginx | nginx config (step 2) |
| Crawled, not indexed (2) | /icon?…, a font file | Asset URLs | Harmless |

**Done (13 Dec 2026):** temporary removals submitted for the prefixes
`https://www.prashantadhikari.com/machines/`, `…/service` and
`…/contact?model=` (they apply to www and non-www, http and https; they last
about six months and can be cancelled under *Removals*).

**After deploying (step 3), in this order:**

1. *Sitemaps* → submit `https://prashantadhikari.com/sitemap.xml`. Wait until
   the deploy is live: the current live sitemap still lists localhost URLs.
2. *URL Inspection* → `https://prashantadhikari.com/` → *Test live URL*; check
   the user-declared canonical is `https://prashantadhikari.com/`, then
   *Request indexing*. Repeat for `/work`, `/privacy`, `/about`, `/community`,
   `/blog` and both blog posts.
3. *Pages* report → for "Duplicate without user-selected canonical", click
   *Validate fix*.
4. Weekly for the first month: *Pages*, *Core Web Vitals*, and *Performance →
   Queries* filtered to "prashant".

## 5. Google Analytics 4

Property `prashantadhikari.com` (account Prashant Adhikari), web stream
"My Website", measurement ID `G-XYF47VX7J9`. This is also the Google tag inside
container `GTM-WB5W8DDB`. The site loads the G- ID directly with gtag.js after
consent. Do **not** also paste the GTM snippet into the site: both would fire
and every page view would count twice.

**Done (13 Dec 2026):**

- Stream URL changed from `https://www.prashantadhikari.com` to
  `https://prashantadhikari.com`.
- Event data retention raised from 2 to 14 months (user data already 14).
- `generate_lead` created and marked as a key event (counted once per event).
- Checked: Google signals is off; enhanced measurement is on (page views,
  scrolls, outbound clicks and 4 more).

**After deploying:** open the site, choose *Accept* in the banner, and watch
*Reports → Realtime*. The stream shows "No data received" until then because
production does not load GA yet. Docker builds use `G-XYF47VX7J9` by default.

Events the site sends (only after consent, never with form contents):

| Event | When |
| --- | --- |
| `page_view` | Automatic (enhanced measurement) |
| `generate_lead` | Contact form accepted by the server. Mark as key event. |
| `email_click` | Any `mailto:` link |
| `phone_click` | Any `tel:` link |
| `linkedin_click` | Any link to linkedin.com |
| `github_click` | Any link to github.com |
| `social_click` | Instagram, Facebook or Medium link (`network` parameter) |
| `cv_download` | A link to a PDF with "cv" or "resume" in its path (no CV is on the site yet) |

## 6. Bing Webmaster Tools

1. https://www.bing.com/webmasters → sign in → *Import from Google Search
   Console* (after step 4 works). This verifies the site and imports the sitemap.
2. Check *URL Inspection* for `/` and *Sitemaps* shows the https sitemap.
3. IndexNow is not worth adding: the site has 9 URLs that change monthly at
   most, and the sitemap covers them.

## 7. Contact form email (Resend)

The live contact page has no form and no email address; the only route is
LinkedIn.

1. https://resend.com → *Domains → Add* `prashantadhikari.com`. Add the DNS
   records it shows (DKIM TXT on `resend._domainkey`, and an MX and SPF TXT
   on the `send` subdomain) in Namecheap. These do not touch the existing
   apex SPF used by email forwarding.
2. Add a DMARC record if none exists: TXT host `_dmarc`, value
   `v=DMARC1; p=none; rua=mailto:YOUR-INBOX`.
3. Create an API key with *Sending access* only. Set `RESEND_API_KEY`,
   `CONTACT_FROM_EMAIL=Website <hello@prashantadhikari.com>`,
   `CONTACT_TO_EMAIL=prashantadhikari1216@gmail.com`, `CONTACT_FORM_SECRET`. Restart.
4. Send a real message from /contact and confirm it arrives, and that
   *Reply* goes to the sender's address. Check the Resend log shows
   "Delivered". Until this test passes, delivery is unverified.

## 8. Cloudflare Turnstile

Turnstile works without moving DNS to Cloudflare.

1. https://dash.cloudflare.com → *Turnstile → Add widget*, hostname
   `prashantadhikari.com`, mode *Managed*.
2. Set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` and rebuild. The widget
   appears on the form and the server verifies every token (single-use,
   8-second timeout, hostname checked).

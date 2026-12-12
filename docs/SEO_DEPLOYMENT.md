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

# Shown on /contact and in Person schema when set.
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
curl -s -o /dev/null -w '%{http_version}\n' https://prashantadhikari.com/  # 2
```

**Rollback:** `git checkout main && docker compose up --build -d`. Every
change is on the `seo-optimization` branch; `main` is untouched.

## 4. Google Search Console

DNS already has a `google-site-verification=kcFl…` TXT record, so someone
created a Domain property. The Google account currently signed in to the browser
used for this audit has **no access** to it.

1. Sign in at https://search.google.com/search-console with the Google
   account you used when adding that TXT record. If none of your accounts
   sees `prashantadhikari.com`, choose *Add property → Domain →
   prashantadhikari.com*. Google shows a TXT value: add it in Namecheap under
   *Advanced DNS → TXT Record*, Host `@`, keeping the existing records, then
   click *Verify*. DNS changes can take up to an hour.
2. After step 3 is live: *Sitemaps* → submit `https://prashantadhikari.com/sitemap.xml`.
3. *URL Inspection* → `https://prashantadhikari.com/` → *Request indexing*.
   Repeat for `/about`, `/work`, `/community`. This replaces the cached
   localhost canonicals faster than waiting.
4. *Removals → New request → Remove all URLs with this prefix*:
   `https://www.prashantadhikari.com/machines/` and
   `https://www.prashantadhikari.com/service`. This hides the previous owner's
   pages for about six months while the 410s remove them permanently.
5. Weekly for the first month: *Pages* report (look for "Alternate page with
   proper canonical" or "Duplicate, Google chose different canonical": both
   should disappear), *Core Web Vitals*, and *Performance → Queries* filtered
   to "prashant".

## 5. Google Analytics 4

1. Done: property `G-XYF47VX7J9` exists, reached through the Google tag in
   container `GTM-WB5W8DDB`. The site loads the G- ID directly with gtag.js
   after consent. Do **not** also paste the GTM snippet into the site: both
   would fire and every page view would count twice. If you later add
   non-GA tags in GTM, switch the site to GTM instead of gtag, not both.
2. Keep *Enhanced measurement* on, including *Page changes based on browser
   history events* (this records App Router navigations). Do not add a
   manual page_view.
3. *Admin → Data collection*: leave Google signals **off**. *Data
   retention*: 14 months.
4. Docker builds use `G-XYF47VX7J9` by default (Dockerfile and compose).
5. Verify: open the site, choose *Accept* in the banner, and watch *Reports →
   Realtime*. Click the LinkedIn link in the footer; `linkedin_click` should
   appear within a minute.
6. *Admin → Events*: once `generate_lead` has arrived (send one test message
   after step 7), toggle *Mark as key event*.

Events the site sends (only after consent, never with form contents):

| Event | When |
| --- | --- |
| `page_view` | Automatic (enhanced measurement) |
| `generate_lead` | Contact form accepted by the server. Mark as key event. |
| `email_click` | Any `mailto:` link |
| `phone_click` | Any `tel:` link |
| `linkedin_click` | Any link to linkedin.com |
| `github_click` | Any link to github.com |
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
   `CONTACT_TO_EMAIL=` your inbox, `CONTACT_FORM_SECRET`. Restart.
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

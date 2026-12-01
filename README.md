# KBT-Konsulterna — website redesign

A redesign proposal for [kbt-konsulterna.se](https://kbt-konsulterna.se/), a private
psychology practice in central Uppsala. Static HTML and CSS — no build step, no dependencies.

**Live since 10 November 2026 → https://kbt-konsulterna.se**

**Branches:** pushing `master` publishes to the live site straight away; pushing `staging`
publishes to the password-protected staging.kbt-konsulterna.se. Try changes on `staging`,
then merge into `master`. Both upload through GitHub Actions — see [Going live](#going-live).

> The pages committed here are the preview build: they carry `noindex, nofollow` and point
> their share tags at the old GitHub Pages address (now turned off). The live and staging
> uploads are built with `KBT_LIVE=1` instead — see [Going live](#going-live).

Locally, just **open `index.html` in a browser**. Every link resolves from `file://`, so the
whole thing can be zipped and sent on as-is.

```bash
# or serve it, if you prefer clean URLs while reviewing
python3 -m http.server 8000
```

---

## Tracking and cookies

`GTM_ID` at the top of `tools/build-site.py` holds the Google Tag Manager container ID
(the ads agency's, carried over from the old site). Empty it and all of this goes away.
With it set, the build adds:

- the ID on every page's `<html data-gtm>`, which `assets/js/site.js` reads
- a consent question (Godkänn alla / Neka alla / Anpassa: statistik, marknadsföring)
- `om-oss/kakor.html`, plus "Kakor" and "Ändra kakval" in the footer

Nothing from Google is requested before a yes, and only on kbt-konsulterna.se itself:
staging and local copies show the question but never load the container. The choice is
passed to the container as Google Consent Mode v2 signals (`analytics_storage`,
`ad_storage`, `ad_user_data`, `ad_personalization`) and kept in the browser for twelve
months. `KBT_GTM_ID=GTM-… python3 tools/build-site.py` makes a trial build.

The contact forms end on `/kontakt/tack.html`; the old site's thank-you page was
`/tack-for-din-forfragan/`, so conversion triggers in the container need the new address.

---

## What's here

```
index.html                    Homepage
vuxna/                        Adults — hub
  behandling/                   + 10 treatment topics (anxiety, depression, sleep …)
  utredning/                    + 3 assessment topics (adhd, autism, re-assessment)
  parterapi/ beroende/ psykiatri/ anhorigstod/
barn-och-ungdom/              Children & young people — hub
  behandling/                   + 5 treatment topics
  utredning/                    + 3 assessment topics
  stod/                         + 4 pages for the adults around the child
  sexuella-beteendeproblem/     Risk assessment and treatment (client's text, Nov 2026)
organisationer/               Employers — hub
  handledning/ utbildning/ rehabilitering/ skadligt-bruk/ kontakt/
medarbetare/                  Team index + 7 individual bio pages
priser/                       Prices, terms, region referrals
kontakt/                      Contact, both forms, directions
om-oss/                       About, what KBT is, evidence base, video calls, licensing
om-oss/vanliga-fragor.html    All 16 FAQs
om-oss/kakor.html             Cookies: what is set after consent, and how to change the choice
akut-hjalp/                   Emergency help
sitemap.xml                   Generated — all 58 canonical URLs
robots.txt                    Generated — allows everything, points at the sitemap

assets/css/site.css           The whole design system, ~880 lines
assets/js/site.js             Mobile nav + scroll reveals. Progressive enhancement only.
assets/img/                   Generated responsive WebP + JPEG
assets/team/                  The client's own photography
assets/brand/                 Logo and accreditation marks
assets/fonts/                 Self-hosted variable fonts + their OFL licences (generated)
tools/articles.py             The topic tree: copy for all 39 sub-pages
tools/build-fonts.py          Fetches the OFL fonts and cuts Newsreader down
tools/build-site.py           Shared shell + every page builder
tools/old-site-text.json      The bios and FAQ from the old site, which the build reads
.github/workflows/deploy.yml  Builds and uploads: staging branch → staging, master → live after launch
.github/workflows/cleanup-wordpress.yml  Run by hand once after launch: removes the old WordPress files
```

58 pages, restructured from the current site's 108. The current site runs two complete
parallel content trees at once — seven page pairs are byte-identical at two indexable URLs —
and buries booking and prices inside a 12-item "OM OSS & INFO" menu.

### The topic layer

The current site carries 38 pages in this layer — 13 section hubs and 25 small pages, one
per problem someone might search for
(`/vuxna/psykologisk-behandling-terapi/flygfobi/`, `…/sorg/`, and so on), reachable through a
sidebar navigator. The client added them for SEO, and they are the pages that rank for the
long-tail queries — "flygfobi behandling uppsala", "adhd utredning vuxen privat".

They are rebuilt here as **38 real pages** rather than folded into anchors on the hubs.
A 39th, `vuxna/anhorigstod/`, was added in October 2026 at the client's request, ported
from the old site's "Anhöriga" page. Each one carries what the originals did not:

- **A sticky sibling navigator** — the level-2 pages of the section, with the active branch's
  children nested under it. Below 62rem it moves under the article rather than disappearing.
- **Breadcrumbs** plus `BreadcrumbList` structured data.
- **A named, credentialed clinician** — `MedicalWebPage` with `author`. Search engines weight
  demonstrated expertise heavily for health content, and the old pages named nobody.
- **Related topics and prev/next**, so the articles link to each other rather than only
  upward to the hub.

A client-facing summary of all this — in Swedish, ready to send to the practice as-is —
is held with the other working documents outside this repo (`09-TILL-KUNDEN-AMNESSIDOR.md`).
It covers what changed, what the practice needs to sign off, and what to expect at launch.

The originals were thin — fourteen under 200 words, the shortest 58, and thirty of the
thirty-eight under 350 once ported. They have since been **expanded to ~500 words each**
(18,750 words across the topic layer; median 505, shortest 337). That new material is
written by us, not ported, and needs the client's clinical sign-off — see
*[Known gaps](#known-gaps)*.

## The design

- **Palette "Slottskällan"** — named after where the practice actually sits, by the castle
  spring below Uppsala castle. Cool limestone ground, deep spruce-teal, a muted linden accent.
  Deliberately not the sage-green-and-blob look of the therapy category.
- **Familjen Grotesk** (a Swedish grotesque, by Letters from Sweden) for display and UI,
  **Newsreader** for long-form body. Sans headlines over serif prose — inverted from the
  professional-services norm, and the bios run to 500 words so they deserve a reading face.
  Both are self-hosted from `assets/fonts/` rather than loaded from Google Fonts — no visitor
  IPs sent to Google, and no render-blocking stylesheet on a third-party origin. Newsreader
  is cut to weights 400–600 with its optical size pinned at 18: it is only ever set between
  17 and 34px here, and the full optical-size axis tripled the file (132 → 38 KB) for no
  visible difference at body size. Metric-adjusted Arial/Georgia fallbacks keep text from
  reflowing when the fonts swap in on a slow connection.
- **Whitespace does all the separating.** No card borders, no rules, no shadows-as-structure.
  Sections are separated by vertical rhythm and alternating ground tone.
- **Full-bleed imagery as punctuation** — a fullscreen hero, then image bands marking the
  major transitions. Not every image is full-bleed.
- **Real SVG icons**, not font glyphs — six of them (arrow, check, plus, chevron, menu,
  close), in an inline sprite referenced with `<use>`, sized in `em` and stroked in
  `currentColor` so they always match the text beside them. Inline rather than an external
  sprite so they also resolve over `file://`.
- **Signature element: "Var ska jag börja?"** — the homepage carries a large typographic list
  written in the visitor's own words ("Jag sover inte om nätterna.") rather than clinical
  category names, each line going straight to the right page. It fixes the old site's worst
  flaw — every real problem buried three clicks deep — in one move.

### Copy

The client's existing prose is better than most agency copy: first-person, specific, warm.
**It is carried over close to verbatim**, and the seven bios and 16 FAQs are pulled
programmatically from a crawl of the current site so nothing drifted in transcription. New
copy (router lines, navigation, CTAs, headings) is written from the visitor's side of the
screen.

No testimonials — the client has deliberately chosen not to publish patient reviews because
they work under confidentiality. That decision is respected, not worked around.

## Known gaps

### The expanded copy needs clinical review — this is the blocker

The topic pages were ported from the client's own text, then expanded. The **ported**
material asserts nothing new. The **added** material does, and a licensed psychologist at
the practice should read it before launch. Specifically, these claims are mainstream and
sourced from standard clinical guidance, but are ours and not the client's:

| Claim | Page |
|---|---|
| KBT-i is first-line for chronic insomnia, ahead of sleep medication | `vuxna/behandling/somn/` |
| Sleep restriction is not suitable for everyone and is assessed first | `vuxna/behandling/somn/` |
| *Applied tension* is used for blood/injection phobia with fainting | `vuxna/behandling/fobier/` |
| Sleep-need ranges by age (≈10–13 / 9–11 / 8–10 hours) | `barn-och-ungdom/behandling/somn/` |
| Asking a young person about suicidal thoughts does not increase risk | `barn-och-ungdom/behandling/depression/` |
| ERP is among the best-documented treatments for childhood OCD | `barn-och-ungdom/behandling/ocd/` |
| Parent work is the most effective intervention for younger children's behaviour | `barn-och-ungdom/stod/foraldrar/` |
| Placed children have markedly poorer school outcomes as a group | `barn-och-ungdom/stod/hvb-familjehem/` |
| Behavioural activation is the most-studied component in depression treatment | `vuxna/behandling/depression/` |

Two operational claims need the client's confirmation rather than a clinician's, because
they describe how the practice works:

- **"Vid gemensam vårdnad behöver båda vårdnadshavarna vanligtvis samtycka"**
  (`barn-och-ungdom/behandling/`) — legally sound, but it describes an intake rule the
  practice has to actually follow.
- **Confidentiality when an employer pays** (`organisationer/rehabilitering/` and
  `…/skadligt-bruk/`) — the pages state that the employer is told that contact exists and,
  with consent, what bears on work capacity, but never the content of sessions. Confirm
  this matches the practice's actual agreements.

### Smaller

- **No page-level `FAQPage` schema yet.** Ten topic pages carry question-form headings with
  answers — 35 questions in all, concentrated on the assessment pages, which are the highest
  commercial-intent pages on the site. Marking those up is a cheap win, but do it *after*
  sign-off: the markup has to match the visible text exactly, so it cannot be written before
  the copy is final.
- `organisationer/kontakt/` is 337 words, the shortest page. That is appropriate for a
  contact page and was left alone rather than padded.
- The client's own source pages quote the assessment conversation at **1 500 kr** on the
  adult pages and **1 400 kr** on one children's page. The children's FAQ here avoids the
  figure entirely; the adult pages carry 1 500 kr. Needs one answer.

## Quality

Checked across all 55 pages before the Anhörigstöd page was added in October 2026. Internal
links, titles, meta descriptions and one-`<h1>`-per-page were re-checked on all 56 after it;
the contrast, icon and Lighthouse figures below are from the 55-page run:

- No broken internal links or dangling anchors — 4 073 checked, each resolving to a real
  file rather than a directory, so the build works over `file://` as promised
- One `<h1>` per page, no skipped heading levels, every image has `alt`
- No duplicate `id`s, every form input has a label
- Skip link, real landmarks, visible keyboard focus
- `lang="sv"` — the current site declares `lang="en-US"` on entirely Swedish content
- No zoom restriction — the current site sets `maximum-scale=1.5`, which fails WCAG 1.4.4
- No horizontal overflow at 381px on any page, re-checked across all 24 expanded pages. Adding the topic layer surfaced two real
  bugs here, both now fixed: the header row (logo + "Boka samtal" + burger) overflowed by
  ~3px on every page below 27rem, and the topic cards' hover bleed ran past the gutter
- **Text contrast meets WCAG AA** — 2,113 rendered text nodes measured at 1280px and 390px
  with the mobile menu open, plus 1,115 more across the expanded topic layer (article prose,
  navigator, bylines, cards, prev/next) with translucent backgrounds properly composited:
  zero failures. Getting there fixed four real bugs where a
  descendant selector was overriding a button or bold colour to invisible. Text over
  photography is excluded from that measurement and was checked by eye; it is white on a
  70–88% dark scrim.
- 215 rendered icon instances checked for minimum size and 3:1 non-text contrast
  (WCAG 1.4.11): zero failures
- Mobile menu is a fixed overlay panel below the header with its own scroll and a 44×44px
  toggle — verified the header stays pinned and the scroll position is preserved when the
  menu is opened at any scroll depth
- Responsive `<picture>` with WebP + JPEG fallback and explicit dimensions to prevent
  layout shift
- Works with JavaScript disabled — a `<noscript>` rule opens the mobile menu and hides the
  burger, and scroll reveals only hide content once JS is present. The hero load sequence is
  opt-in via `prefers-reduced-motion: no-preference`, so content is never hidden waiting on
  an animation that may not run
- Every one of the 58 pages has a unique `<title>`, meta description and canonical URL —
  verified, no duplicates
- `MedicalBusiness`, `FAQPage`, `BreadcrumbList`, `MedicalWebPage` and `ProfilePage`/`Person`
  structured data; every JSON-LD block parses. `BreadcrumbList` is read back out of each
  page's visible breadcrumb at build time, so the two cannot disagree
- **Lighthouse 13** (September 2026, served with gzip as any real host would, `noindex`
  stripped because Lighthouse fails the preview on it by design): accessibility, best
  practices, SEO and agentic browsing 100 on every page. Performance 100 on desktop, and on
  mobile on 52 of 55 pages; three bios score 98–99, where the LCP element is the portrait
  itself. The preview as published scores SEO 69 — that is the `noindex`, and nothing else

### Weight

Homepage is about 710 KB total across 13 images at a 1440px viewport, and roughly 120 KB
before the fold. Every wide image sits under a dark scrim, so `build-images.py` encodes those
to a per-width byte budget rather than a fixed quality. Wide images also come at 800px and
portraits at 700px, because a phone at 1.75x density wants about 720px and would otherwise
fetch the 1000/900 file at nearly twice the bytes. On heroes and bios that file is the LCP.

## Regenerating

The pages are plain static HTML and can be edited directly. They were *generated* from
`tools/build-site.py`, which holds the shared header, footer and navigation so 58 pages
couldn't drift apart. The topic copy lives in `tools/articles.py`, and the hubs link into it
from the same data, so a hub card and its page cannot disagree. If you take over the HTML by hand, retire the generator rather than
running both.

```bash
python3 tools/build-site.py     # regenerate all pages, sitemap.xml and .htaccess
python3 tools/fetch-images.py   # re-download source imagery
python3 tools/build-images.py   # regenerate responsive variants + keyed brand marks
python3 tools/build-logo.py     # regenerate the logo SVGs + favicons from the client's file
python3 tools/build-fonts.py    # re-fetch and rebuild the self-hosted fonts
python3 tools/build-hero-edit.py  # cut + encode the homepage hero film (then build-images.py)
```

`build-images.py` needs Pillow (`pip install Pillow`); `build-fonts.py` needs fonttools and
brotli; `build-logo.py` needs fonttools and Pillow, and only has to run when the client's
logo file changes. `build-hero-edit.py` needs ffmpeg and the four source clips in
`assets/video/_src/`, which are not committed. Nothing else has dependencies.

Note: `build-site.py` reads the bios and FAQs from a crawl of the current site
(`research/crawl-pages.json`), which is not included in this repo. Re-running it needs that
file; the generated HTML here is complete and standalone without it.

## Going live

1. **`PREVIEW` is switched off by the deploy script**, which builds with `KBT_LIVE=1`.
   The flag emits `noindex, nofollow` and points `og:image` and `og:url` at the GitHub Pages
   preview; in the live build they go back to kbt-konsulterna.se. After launch, check that
   the live pages carry no `noindex`.
2. **The contact forms post to `kontakt/skicka.php`** once `PREVIEW` is off (the preview
   keeps `action="#"`, because GitHub Pages cannot run PHP). The script mails each message
   to `kontakt@kbt-konsulterna.se` through the host's own `mail()`, from an address on the
   domain so SPF passes, with the visitor in Reply-To. A hidden honeypot field drops bot
   submissions. Visitors land on `kontakt/tack.html` or `kontakt/fel.html`. Change the
   recipient at the top of `skicka.php`. **Send a test message from the live site after
   every move.**
3. **Confirm the prices** — 1 500 kr / 45 min, 2 400 kr / 60 min and 1 800 kr / 45 min are
   carried over from the current site and need checking against 2026 rates.
4. **Confirm the opening hours** — Mon–Fri 09:00–17:00 comes from the current site's schema
   markup, not from any visible page copy.
5. **Confirm the right to display the accreditation marks** (Socialstyrelsen,
   Psykologförbundet, MINT, BTF). They are third-party trademarks, and Socialstyrelsen in
   particular is a government authority with rules about implying endorsement.
6. **Redirects are generated.** `build-site.py` writes `.htaccess` from its `REDIRECTS`
   list: every URL in the old-site crawl 301s, in one hop, to a page that exists (the build
   asserts it), plus https and no-www. It replaces the map in `docs/08-REDIRECTS.md`. Open
   question: the old privacy page `/behandling-av-personuppgifter/` has no counterpart yet
   and points at `/om-oss/` for now.
7. **Submit the new `sitemap.xml`** in the same release as the redirects, and retire the old
   sitemap entries at the same time.
8. **Cache lifetimes are in `.htaccess`.** Fonts, `site.css` and `site.js` get a year,
   which is safe because the pages link CSS and JS with a `?v=<content hash>`. Images and
   video get a month, since a swapped photo keeps its filename. HTML is revalidated on every
   visit.
9. **Minify the CSS.** `site.css` is served as the commented source: 11.6 KB gzipped, 6.9 KB
   minified — a ~4.7 KB saving on a render-blocking file, which Lighthouse lists under
   "Minify CSS". Do it in `build-site.py` (write `site.min.css` and point the pages at it) so
   `site.css` stays the file you edit. It was left out of the preview on purpose: pages
   pointing at a generated file would silently ignore hand edits to `site.css` until the next
   rebuild.
10. **Re-run Lighthouse against the live domain in an incognito window.** Browser extensions
    inject scripts that Lighthouse counts — React Developer Tools shows up as ~51 KB of
    "unused JavaScript" that is not the site's. The site's only script is `site.js`, 1.5 KB.

## Deploying

The live host is a Misshosting cPanel account (Apache, PHP 8.3, mail on the same server),
run for the practice by their web host. Testing happens on
`staging.kbt-konsulterna.se`, which is password-protected; at launch the site moves to the
main document root (`public_html`) with its own FTP account. Uploads go over FTP to
`cpsrv02.misshosting.com` (port 21, explicit TLS, passive; `ftp.kbt-konsulterna.se` is the same server, but the certificate only carries the server name). The script requires TLS. Some
networks filter FTP on port 21 and answer `AUTH TLS` themselves with
`504 Command not implemented`, even though the server supports it. If that happens,
deploy from another connection, for example a phone hotspot. To check a network, see
whether `AUTH TLS` to the public test server `test.rebex.net:21` also gets 504.

`tools/deploy.sh` builds the live version in a temporary copy (`KBT_LIVE=1`, so this repo
stays the noindexed preview), copies only the public files (no tools, docs, source photos
or video originals) and uploads new and changed files with `lftp`. Before uploading, it
reads the server's own `.htaccess` and carries over cPanel's password-protection lines and
PHP-version block, which our file would otherwise overwrite. On staging it refuses to
upload if it cannot find the password protection.

**Uploads run on GitHub Actions** (`.github/workflows/deploy.yml`), because the
office's wired network blocks FTPS and tethering a phone took the rest of the
connection down with it.

| Push to | Before launch | After launch (`LIVE_ENABLED` = `true`) |
|---|---|---|
| `staging` | staging.kbt-konsulterna.se | staging.kbt-konsulterna.se |
| `master` | staging.kbt-konsulterna.se | **kbt-konsulterna.se**, straight away |

Each target is a GitHub environment (*Settings → Environments*) with two secrets,
`FTP_USER` and `FTP_PASS`, for its own FTP account, pasted as-is (without the quote marks
the local env file needs). The upload stops if the staging job gets a login that is not
`…@staging.kbt-konsulterna.se`, or the live job gets that staging login. The host
(`cpsrv02.misshosting.com`) is written in the workflow; the folder defaults to `/` and can
be overridden with an environment variable `FTP_DIR`.

**Launch, done 10 November 2026:** Niclas cleared out WordPress (archived on a subdomain)
and left a placeholder page. The `live` environment (limited to `master`) holds the main
site's FTP login, `LIVE_ENABLED` is `true`, the first upload replaced the
placeholder, and GitHub Pages is turned off. The account starts in the web root, so
`FTP_DIR` stays `/`. The WordPress cleanup (*Actions → Remove old WordPress files*,
`tools/cleanup-wordpress.sh`) found nothing to delete; it stays for reference and only
lists unless "delete" is ticked.

Now work on `staging`, push to see it on staging, and merge into `master` to
publish. To have a live upload wait for a click again, add a required reviewer to the
`live` environment.

To run it by hand instead:

```bash
sudo apt install lftp
# create tools/deploy-test.env / deploy-live.env (not committed) — see tools/deploy.sh
tools/deploy.sh test --dry-run
tools/deploy.sh test             # staging.kbt-konsulterna.se, noindexed by .htaccess
tools/deploy.sh live             # asks before uploading
```

`.htaccess` behaves on both: on the live domain it forces https and the bare domain; on
any other host name the redirects stay on that host and every response carries
`X-Robots-Tag: noindex`.

It never deletes anything on the server. Remove retired files there by hand.

## Images and licensing

Team photography, the logo and the accreditation marks belong to the client. The logo files
in `assets/brand/` are generated from the client's outlined lockup (`heart-source.svg`),
recoloured to the site's deep green. All stock photography is **CC0 / public domain**, sourced from
Wikimedia Commons, so there is no ongoing licence obligation and no risk of a stock-photo
invoice later.

No identifiable faces appear in any stock image — on a psychology practice's site a
recognisable face invites the reader to assume they are looking at a patient. Every selection
is an empty interior, a landscape, hands only, or a figure turned away. Apart from the seven
practitioners, the only faces on the site are two people in the client's own October 2026
photographs, published with their consent (see `docs/IMAGE-CREDITS.md`).

# avimago.com

The website of Avi Mago Limited, trading as Avimago: a studio page, a page for the app in
development (suprstrk), company details and a privacy notice.

Plain HTML, one stylesheet, one script. There is no build step and nothing to install: edit a file,
commit, and GitHub Pages serves it.

## Pages

| Address | File |
|---|---|
| `/` | `index.html` |
| `/suprstrk/` | `suprstrk/index.html` |
| `/suprstrk/privacy/` | `suprstrk/privacy/index.html` |
| `/suprstrk/terms/` | `suprstrk/terms/index.html` |
| `/company/` | `company/index.html` |
| `/privacy/` | `privacy/index.html` |
| anything else | `404.html` |

The header and footer are repeated in each page. A change to either has to be made in all seven.

## What is where

```
assets/css/site.css     every style
assets/js/site.js       the habit cards, the fold demo and the streak demo
assets/fonts/           Archivo, one variable file (weight and width)
assets/img/             the suprstrk icon, the studio mark, touch icons, the social preview
licenses/               the licences of Archivo (OFL) and Lucide (ISC)
tests/streak.test.js    checks the streak rule on the site against suprstrk's own table
CNAME                   tells GitHub Pages the site lives at avimago.com
.nojekyll               tells GitHub Pages to serve the files as they are
```

## How it is laid out

The page is two leaves on a centre spine. From 880 px up every section is a spread whose gutter
sits on that spine; Safari on an unfolded iPhone Duo is 951 px wide, so the gutter is on the hinge.
Below 880 px the leaves stack. Nothing checks the device: layout follows the width it is given.

Sizes it was checked at are Safari's own on iPhone Duo (WebKit's figures for Safari 27.1): 382 × 580
(outer display), 594 × 368 (outer, landscape), 669 × 867 (inner, portrait), 951 × 585 (inner,
landscape) and 385 × 571 (two windows side by side).

Where a browser reports a fold (the Viewport Segments and Device Posture APIs, behind feature flags
in Safari 27.1), the spine moves onto it and the gutter widens when the device is partly folded.

The site sets no cookies, stores nothing in the browser and loads nothing from other servers. If
that changes, `privacy/index.html` has to change with it.

`suprstrk/privacy/index.html` is the app's privacy policy, and it is a promise to the people who
use the app. It has to say what the app does: what it reads, what a report sends, what the
relay keeps, and what a server of ours stores. When any of that changes in the app's
repository, this page changes first, with a new date. Parts that describe what is not built
yet carry the line "Not in the app yet"; take the line off when the part ships.

`suprstrk/terms/index.html` is the app's terms. People agree to them in the app, on the terms and
permissions screen, and the app records which version they agreed to. So a change to the terms
takes a new date here and a new version in the app, which then asks again.

## The suprstrk cards

The cards are web renditions of the app's design: its colours, sizes, wording and streak rule, on
made-up sample data. They are not screenshots, and the pages say so. The values come from the app's
design tokens and its metric catalogue, so when the app changes, the cards here need a look too.
Icons are stand-ins from Lucide; the app uses SF Symbols, which cannot be used on the web.

`node tests/streak.test.js` runs the streak rule against the 19 rows of the app's spec and against
every sequence of up to 14 days worked out the slow way.

## Looking at it locally

```
python3 -m http.server 8000
```

then open `http://localhost:8000/`.

## Hosting

GitHub Pages, from the `main` branch, root folder, with the custom domain `avimago.com`.

DNS for the domain (at the registrar):

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `magoavi.github.io` |

The MX and TXT records for email are separate and stay as they are.

# Typography

Applies to every project on this machine: web builds, landing pages, WordPress
themes, PDFs, generated images, decks, and any UI component.

## Banned

Never ship these, as a choice or as a fallback:

- DejaVu Sans / DejaVu Serif
- Liberation Sans / Liberation Serif / Liberation Mono
- Arial, Helvetica, Times New Roman, Courier New
- Tailwind's default `font-sans`, `font-serif`, `font-mono`
- `system-ui`, `-apple-system`, `ui-sans-serif` as the primary face

System stacks are allowed only as the last fallback entry in a `font-family`
declaration, never as the declared face.

## Stacks

| Context | Display / headings | Body |
| --- | --- | --- |
| Default (Latin) | Space Grotesk | Plus Jakarta Sans |
| Quietfold | Archivo Expanded, brutalist weights (700–900) | Space Grotesk |
| RankThread | Instrument Serif | Geist Sans, or Plus Jakarta Sans |
| ChillguyBD (Bangla) | Baloo Da 2 | Anek Bangla |
| Mono, any brand | — | Geist Mono or JetBrains Mono |

Bangla and Latin get separate `font-family` declarations. Do not rely on a
Latin font's fallback chain to render Bengali script — it produces Unifont or
FreeSans and looks broken.

## Loading, by output format

**Verified npm packages** (all `@fontsource/*`, confirmed at 5.3.0):
`space-grotesk`, `plus-jakarta-sans`, `instrument-serif`, `archivo`,
`geist-sans`, `anek-bangla`, `baloo-da-2`, `hind-siliguri`, `tiro-bangla`,
`noto-sans-bengali`, `noto-serif-bengali`.

**Node / React / Next.js** — install the `@fontsource` package and import it.
Self-host. Do not hotlink `fonts.googleapis.com`: it's slower for Bangladesh
traffic than serving off the origin, and German courts have treated the
resulting IP transfer as a GDPR violation, which matters for EU-facing
RankThread work.

**Tailwind** — extend `theme.fontFamily` in the config and reference the real
family. Never leave an element on the default sans stack.

**Plain HTML / CSS** — copy the woff2 files out of the `@fontsource` package
into the project and write `@font-face` rules by hand. Set
`font-display: swap`.

**WordPress** (Astra, Elementor, CartFlows) — upload woff2 to the theme or a
child theme, register `@font-face` in the stylesheet, enqueue it properly. Do
not use a plugin that pulls from Google's CDN. In Elementor, set the family in
Site Settings → Global Fonts so it applies across widgets rather than
per-element.

**Python renders** (PDF, PNG, matplotlib, reportlab, Pillow) —
`fonts.google.com` is blocked from the sandbox. Install the `@fontsource`
package via npm first, then point the renderer at the `.ttf` inside
`node_modules/@fontsource/<name>/files/`. For matplotlib, register with
`font_manager.fontManager.addfont()` and set `rcParams['font.family']`.

**.docx / .pptx / .xlsx** — the font name is written into the file as a string;
rendering happens on the opening machine. Specify the real family anyway, and
say in the handoff which fonts the recipient needs installed.

## Bangla licensing

For anything commercial — ChillguyBD ads, landing pages, client deliverables
under the LTD — use SIL OFL fonts only. Anek Bangla, Baloo Da 2, Hind Siliguri,
Tiro Bangla, Noto Sans/Serif Bengali all qualify.

Lipighor, Fontbd, Fontlipi and Bongolipi fonts are "All Rights Reserved" in
their embedded copyright strings, whatever the download page said. They are
fine for internal mockups and comps. They do not go into anything that ships or
gets invoiced. If a font file has no OFL text and no license URL in its name
table, treat it as not licensed.

Anek Bangla is a variable font. CapCut and older Adobe versions handle variable
fonts badly. If a weight won't load, pull static instances from
`github.com/EkType/Anek` or `github.com/EkType/Baloo`.

## Fail loud

If the fonts above cannot be loaded in a given output format, say so before
building. Do not fall back to a system font silently and do not ship a draft
with placeholder typography without flagging it.

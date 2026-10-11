# SavePop Brand Book

**Version 1.0 — October 2026**
Compiled from a full audit of savepop.online: logo SVG source, PWA manifest, complete design-token CSS (light + dark), rendered screenshots, and site copy. Use together with `savepop-rebuild-spec.md`.

---

## 1. Brand overview

**Name:** SavePop — always one word, capital S and capital P. Never "Save Pop", "savepop" in headlines (lowercase is allowed only inside app-UI microcopy, see §7), never "SavePOP".

**Tagline:** "save what you love" (from the PWA manifest; usable as a lockup subline).
**One-liner:** "A fast, private and ad-free media downloader for public videos, audio and photos."
**Footer descriptor:** "Public media downloads with clear choices, no ads and no account."

**Brand essence:** honest utility. SavePop promises *clear choices and clear expectations* — it tells users what a platform actually provides instead of overpromising ("SavePop reports the usable output instead of promising a quality the source does not provide").

**Personality:** friendly, plain-spoken, trustworthy, slightly playful (the "pop" bubbles, rounded everything), never hype-y. Think of a helpful tool that respects your attention: no dark patterns, no fake download buttons, no urgency.

**Values (expressed throughout the copy):**
1. Privacy by default — no accounts, no ads, settings stay on-device.
2. Honesty about limits — private/DRM content is refused, failures are explained.
3. Responsibility — "Only download content you have permission to save."
4. Simplicity — paste → choose → download, three steps everywhere.

**Required ethical line (appears site-wide, keep it):** "SavePop is not affiliated with the platforms it supports." + "Only download content you have permission to save."

---

## 2. Audience

Everyday desktop and mobile users saving public media for offline use (travel, lectures, podcasts, editing source material, their own uploads). Not developers, not pirates — the voice always assumes a legitimate use case and nudges toward responsible behavior.

---

## 3. Logo

### 3.1 Primary mark
A bright-green rounded square containing a bold white "S", with two "pop" bubbles escaping the top-right corner (large blue circle + small pale-green circle), all outlined in dark charcoal. The bubbles are the "pop" — media popping out, saved.

Master SVG (512×512 viewBox):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="title">
  <title id="title">SavePop</title>
  <rect x="48" y="48" width="416" height="416" rx="128" fill="#58cc02" stroke="#4b4b4b" stroke-width="24"/>
  <circle cx="421" cy="91" r="48" fill="#1cb0f6" stroke="#4b4b4b" stroke-width="20"/>
  <circle cx="454" cy="169" r="27" fill="#d7ffb8" stroke="#4b4b4b" stroke-width="16"/>
  <path fill="#fff" d="M314 162c-18-19-43-29-73-29-49 0-86 28-86 70 0 40 29 58 79 69 34 8 46 16 46 32 0 17-17 28-43 28-31 0-58-12-81-34l-38 47c30 31 70 47 117 47 56 0 93-28 93-75 0-42-28-62-83-74-31-7-42-14-42-28 0-15 15-25 39-25 25 0 48 9 67 26l35-44z"/>
</svg>
```

### 3.2 Logo colors
| Element | Hex | Name |
|---|---|---|
| Tile | `#58cc02` | Pop Green (brand green) |
| Bubble large | `#1cb0f6` | Pop Blue |
| Bubble small | `#d7ffb8` | Pop Mint |
| Outline | `#4b4b4b` | Ink Gray |
| "S" | `#ffffff` | White |

### 3.3 Lockups & usage
- **Icon + wordmark** (header): 40×40 icon, wordmark "SavePop" in Nunito Bold, charcoal `#30363b` (light) / `#f1f4f2` (dark).
- **Icon only**: favicons, PWA icons (`savepop-192.png`, `savepop-512.png` maskable), social og:image (`savepop-512.png`), iPhone-notch pill (black pill, white "SavePop" text + 9px green dot).
- Clearspace: keep a margin of ½ tile width on all sides. Minimum icon size: 24px.
- Don'ts: don't recolor the tile, don't remove the bubbles or outline, don't rotate, don't add shadows/gradients, don't place on clashing greens, don't stretch.

### 3.4 Known inconsistency to resolve in the rebuild
The **logo/manifest green is `#58cc02`**, but the **UI accent green is `#247c54`** (see §4). Pick one strategy: (a) keep `#58cc02` as the *brand/marketing* green (logo, PWA theme, og assets, big CTAs) and `#247c54` as the *functional UI* green (passes contrast on white, used for borders/active states); or (b) redraw the logo in the UI palette. Recommendation: **(a)** — it already works this way in practice; document both and never mix them in the same component.

---

## 4. Color system

The UI uses a token-based system with full light/dark theming (extracted verbatim from production CSS). Fun, paper-like surfaces with a calm "storybook green" family.

### 4.1 Core palette — Light theme
| Token | Hex | Role |
|---|---|---|
| `--color-eager-green` | `#247c54` | Primary accent: active states, progress, toggles-on, button hover borders |
| `--color-storybook-green` | `#edf7f1` | Accent tint: active-tab fill, button hover fill, selection highlight |
| `--color-spark-blue` | `#2c7560` | Links, focus rings (teal-leaning "blue") |
| `--color-fresh-leaf` | `#b9ddc8` | Decorative tint |
| `--color-night-ink` | `#17221d` | Deepest ink (selection text) |
| `--color-paper-white` | `#ffffff` | Page/surface background |
| `--color-charcoal` | `#30363b` | Headings & primary text |
| `--color-pencil-gray` | `#68727c` | Secondary text |
| `--color-faded-gray` | `#b8c0c7` | Strokes: buttons, inputs, popovers, toggles-off |
| `--border-subtle` | `#e1e6e3` | Hairline borders (header, cards) |

### 4.2 Functional colors
| Token | Light | Dark |
|---|---|---|
| Red (errors) | `#ed2236` (medium `#ce3030`, dark `#d61c2e`) | same |
| Blue (info/progress ring) | `#2c7560` | `#55c6fb` |
| Magenta | `#eb445a` | same |
| Purple | `#7057d9` | same |
| Orange | `#f19a38` | same |

### 4.3 Dark theme overrides
| Token | Dark value |
|---|---|
| Surface | `#141917` |
| Storybook green | `#1d392d` |
| Eager green | `#65c795` |
| Spark blue | `#72b9a2` |
| Text (charcoal) | `#f1f4f2` |
| Secondary text | `#adb7b1` |
| Strokes (faded gray) | `#59635e` |
| Border subtle | `#303a35` |
| Buttons | base `#1c231f`, hover `#213d31`, press `#294c3d`, elevated `#242d28` |
| Dialog backdrop | `rgba(0,2,24,.72)` |

### 4.4 Button state tokens (light)
base `#f5f7f6` → hover `#edf7f1` (border turns eager-green, lifts 2px) → press `#dceee4` (scale .97); elevated variant `#eeeeee`/`#e2e2e2`/`#d8d8d8`; active (selected) = storybook-green fill + eager-green border; active-hover `#1d6846`.

### 4.5 Usage rules
- White/paper dominates (~80%); green family is for state and emphasis (~15%); functional colors only for semantics (~5%).
- Text on white: charcoal for headings/body, pencil-gray for captions only (large or ≥14px semi-bold to hold AA contrast).
- Never use logo `#58cc02` for body text or small UI strokes (contrast too low); it's a display/brand color.
- Selection style: night-ink text on storybook-green.

---

## 5. Typography

**Primary typeface: Nunito** (rounded, friendly, open-source). Weights used: 400, 500, 600, 700. Self-host woff2 subsets (latin, latin-ext, cyrillic, cyrillic-ext, vietnamese), `font-display: swap`.

Stacks:
- Headings/UI: `"Nunito", ui-rounded, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- Body: `"Nunito", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- Mono (code, technical strings): `Noto Sans Mono`

### 5.1 Marketing type scale
| Style | Size / line-height / tracking |
|---|---|
| Display | 64px / 1.2 / −1.28px |
| Heading (H1) | 48px / 1.2 / −0.96px (renders ~44px on laptop widths) |
| Heading small (H2) | 32px / 1.2 |
| Subheading | 19px / 1.4 |
| Body | 17–18px / 1.18–1.8 (long-form 1.8) |
| Nav label | 15px / 1.33 / +0.795px |
| Caption | 13px / 1.23 |

### 5.2 App-UI type scale (compact)
h1 24px/−1px · h2 20px/−1px · h3 16px · h4 14.5px · body/buttons 13–14.5px semi-bold (600) · subtext 12.5px gray.

Rules: headings 700, buttons/labels 600, long-form 400; eyebrow labels are small caps-feel (13px, 600, pencil-gray or eager-green, letterspaced, often uppercase); negative tracking only ≥32px.

---

## 6. Iconography, illustration & mascot

- **UI icons:** [Tabler Icons], 24px grid, stroke 2px (2.2px in nav), round caps/joins, charcoal `currentColor`. Core set: download, tools, book-2 (guides), repeat (remux), settings, info-circle, link, loader-2 (spinner), check, x, arrow-down.
- **Platform icons:** official service marks as flat SVGs at `/icons/services/*.svg`, shown at 24–40px inside white cards; never recolor platform marks.
- **Mascot:** the current site still ships a legacy third-party mascot (`/meowbalt/*.png` — smile, error, question, think states), used in error dialogs, the remux dropzone and empty queue states. **The new application must replace it** with an original SavePop character (suggestion: a round green "pop bubble" blob with simple emotions — happy / error / curious / thinking — one PNG/SVG per state, same four states so no code changes). Do not reuse the inherited character, its artwork, or its name anywhere in the new product.
- Illustration style if extended: thick `#4b4b4b` outlines, flat fills from the brand palette, rounded corners — matching the logo's construction.

---

## 7. Voice & tone

Two registers, used deliberately:

**Marketing register** (landing, tools, guides): sentence case, short declarative sentences, benefit-first but honest. Headlines promise the *workflow*, not magic: "Download a YouTube playlist your way", "Useful controls, clear expectations", "From link to file in three steps". Always pairs capability with its limit ("when the source makes it available").

**App register** (buttons, dialogs, settings, remux): lowercase, terse, warm: "got it", "paste", ">> download", "drag or select files", "connected to community processing", "what does remux do?". This lowercase style is a signature — keep it inside the product UI only, never in SEO copy or headings of marketing pages.

Microcopy glossary (canonical strings): Download modes **Auto / Audio / Mute**; status words "Ready", "waiting, preparing, downloading and completed"; eyebrows "Three clear steps", "Designed for the job", "Answers before you start", "Good to know", "Put the guide into practice".

Writing rules:
1. Never promise quality the source doesn't provide; say "available" constantly.
2. Always include the responsibility line near download features.
3. Explain failures as facts, not apologies ("The video may be private, restricted, removed…").
4. No exclamation marks, no "best/ultimate/#1", no countdown/scarcity language, no emoji.
5. FAQs: question in user's words, answer starts with Yes/No when possible.

---

## 8. UI components

- **Buttons:** min-height 40px, padding 7×14, radius 12px, 1px faded-gray border, weight 600, 14px. Hover: lift `translateY(-2px)` + green border + tint fill. Press: scale(.97). Variants: elevated (gray, borderless), active (green tint + green border), destructive (red fill, white text). Primary CTA ("download") may use brand green.
- **Omnibox:** large rounded input row; left icon swaps link ↔ spinner; inline clear (×); attached Download button with ">>" state glyph; separate "paste" button below right.
- **Cards** (tool/guide): white, subtle border `#e1e6e3`, radius ~13px, icon top-left, bold name, gray description, formats caption; whole card is the link; hover lifts.
- **Dialogs:** centered (bottom sheet on mobile), radius 22px, **2px charcoal border** (signature chunky outline), 18px padding, mascot peeking above the top edge, backdrop `rgba(0,4,55,.32)`; spring-in animation.
- **Popovers** (queue, processing): radius 18px, 2px faded-gray border, spring scale-in from origin corner.
- **Toggles:** track faded-gray → eager-green when on.
- **Skeletons:** shimmering gradient on button-gray, radius 6–12px.
- **Progress:** 6px rounded bars in eager-green; circular 38px progress ring in blue around the queue button.
- **Chips/pills:** instance status pill with green dot; supported-platform chips with check icons.
- **Focus:** `3px solid var(--color-spark-blue)` outline, offset 2px (4px for text links) — never remove.

---

## 9. Motion

- Signature easing: **spring** `cubic-bezier(.22, 1.45, .36, 1)` for transforms (hover lift, dialog in, popover in, tab press).
- Press feedback: scale .97 (buttons) / .9–.95 (small controls); tab "pressButton" bounce keyframes on activation.
- Hover: 2px upward lift, 160ms color transitions.
- Scroll reveal (marketing): elements fade/translate up 28px, 650–750ms, staggered via `--reveal-delay`.
- Spinners: 700ms–3s linear rotation.
- **Always honor `prefers-reduced-motion`** (site sets `animation: none !important` when enabled) — keep this.

---

## 10. Layout & spacing

- Spacing scale: 8, 12, 16, 24, 32, 40, 48, 64, 80, 96 (base unit 4).
- Page max-width: **1200px**; header height **76px** (desktop top bar).
- Mobile ≤535px: navigation becomes a **bottom tab bar** (~50px + safe-area), icons above 10px labels; settings/about collapse out of the bar.
- Radii: 12px standard (buttons, inputs, nav, links), 13px cards, 18px popovers, 22px dialogs, 999px pills.
- Borders over shadows: the system is **flat** — 1–2px strokes, almost no box-shadows.
- Breadcrumbs row on all marketing subpages; generous 64–96px section rhythm on landing pages.

---

## 11. Accessibility standards

AA minimum. Non-negotiables carried from the current system: visible focus rings everywhere; pinch-zoom never disabled (fix the old `maximum-scale=1`); reduced-motion and reduced-transparency modes; aria-labels on all icon-only buttons; breadcrumb/nav landmarks; selectable long-form text; dark mode honoring `prefers-color-scheme` with manual override (auto/light/dark); contrast-checked text colors (avoid pencil-gray under 14px).

---

## 12. Brand asset checklist (for the rebuild)

- [ ] `savepop.svg` master logo + monochrome variant (white, charcoal)
- [ ] PNG icons 180/192/512 (512 maskable) regenerated from master
- [ ] og-image: consider a proper 1200×630 branded card (current one reuses the 512 icon)
- [ ] New mascot set (4 emotions) replacing `/meowbalt/*`
- [ ] Nunito woff2 subsets 400/500/600/700 + mono font, renamed to neutral SavePop filenames (no upstream project names)
- [ ] Rename CSS tokens that reference other brands (`--font-duolingo-sans` → `--font-sans`, `--font-feather` → `--font-rounded`)
- [ ] Platform SVG set (21 services) licensed per each platform's brand guidelines
- [ ] Favicon: SVG + ICO fallback; `theme-color` #58cc02 (brand surfaces) with dark-mode variant

*End of brand book.*

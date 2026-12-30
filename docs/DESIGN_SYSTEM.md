# Design System — MURAIKO (Derived from LifePilot 2027)

> **Evidence Note:** Exact hex values cannot be digitally eyedroppered without uncompressed frame exports; colors below are carefully calibrated **visual estimates** from the high-resolution video frames and will be tuned visually against the reference during Phase 1/2.

## 1. Visual Character & Aesthetic Direction

- **Mood:** Warm dark aviation/cockpit obsidian — **NOT** cool slate/indigo dark mode and **NOT** neon purple/cyan cyberpunk.
- **Core contrast recipe:** Deep warm charcoal/espresso surfaces paired with crisp hairline borders, warm off-white primary text, muted taupe secondary labels, and disciplined **sunset amber/orange** as the single primary accent (plus **cool hydration blue** reserved exclusively for the Water glass graphic).
- **Signature hero touch:** Atmospheric golden-hour sunset banner featuring a small red/orange vintage single-engine airplane gliding toward the circular `Day plan` progress ring.
- **Density:** High-signal desktop cockpit density — all primary daily widgets fit cleanly inside a single 16:10 / 16:9 laptop viewport (`~1280×800` to `1440×900`) without cluttered excess padding.

---

## 2. Color Tokens (Estimated from Reference)

### Surfaces & Borders
| Token | Estimated Value | Usage |
|---|---|---|
| `--bg-canvas` | `#0D0B0A` | App outer backdrop |
| `--bg-topbar` | `#120F0D` | Top persistent navigation bar |
| `--bg-card` | `#161311` | Primary dashboard cards (`Tasks`, `Habits`, `Water`, `Sleep`, `Move`, `Goals`, `Schedule`, `Insights` cards) |
| `--bg-card-elevated` | `#1E1A17` | Nested event blocks, active nav pill, input fields, toast pill |
| `--bg-card-hover` | `#25201C` | Hover state on interactive rows, buttons, nav items |
| `--border-subtle` | `rgba(255, 240, 224, 0.08)` | Default card and hairline dividers |
| `--border-strong` | `rgba(255, 240, 224, 0.14)` | Focused/active card borders, secondary buttons |
| `--border-accent` | `rgba(240, 118, 56, 0.45)` | Active/highlighted `NEXT` event card, focus rings |

### Brand & Semantic Accents
| Token | Estimated Value | Usage |
|---|---|---|
| `--accent-primary` | `#F07638` | `Day plan` ring stroke, active CTA buttons (`+ Quick add`, `Plan my day`, `+10 min`, `Weekly brief`), Water `+` button, selected day pill (`We 6`), checked habit cells, bar/area/radar chart fills |
| `--accent-primary-hover` | `#FF894C` | Hover state for primary orange actions |
| `--accent-primary-soft` | `rgba(240, 118, 56, 0.16)` | `2027` badge bg, `Open` count pill, active tab subtle tint, radar fill, `NEXT` badge bg |
| `--accent-warm-glow` | `rgba(240, 118, 56, 0.28)` | Subtle glow around the `Day plan` ring and sunset hero vignette |
| `--accent-water` | `#3A9DF2` | **Reserved** for the Water glass fill illustration |
| `--accent-success` | `#4ADE80` | Subtle dot for free-time indicator / Demo status `[visually estimated]` |
| `--accent-warning` | `#F5B041` | Star/priority indicator, overdue review callout tint |
| `--accent-danger` | `#EF4444` | Overdue alert / negative monthly balance / destructive actions |

### Typography Colors
| Token | Estimated Value | Usage |
|---|---|---|
| `--text-primary` | `#F5F0EA` | Headings, KPI numerals, primary task/event titles |
| `--text-secondary` | `#A89E95` | Subtitles, dates, axis labels, muted metadata |
| `--text-tertiary` | `#6E655E` | Inactive icons, future hatched bars, footnotes, empty habit slots |
| `--text-accent` | `#F07638` | Highlighted greeting name (`Alex.`), `NEXT` badge, active weekday (`Wed`), `Undo` action |

### Category Accent Bars (Schedule Sidebar)
| Category | Estimated Accent | Observed Event |
|---|---|---|
| Health | Warm orange / coral `#F07638` | `Morning run` |
| Work | Highlighted amber border + `NEXT` pill | `Design review` |
| Social | Muted warm taupe/sand | `Lunch with Jamie` |
| Learning | Muted slate/amber | `Spanish lesson` |

*(Note: Light theme toggle icon exists in the top bar; a matching warm alabaster light theme token set should be planned as secondary polish once dark mode achieves visual parity.)*

---

## 3. Typography

- **Primary font family:** Locally bundled **`@fontsource/inter`** (WOFF2 font files shipped inside the app bundle — **strictly zero Google Fonts / CDN requests**), with system UI fallback stack `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- **Responsive Android Adaptation (Cross-Platform Requirement):**
  - Desktop (`≥ 1024 px`): Reference 2-column layout (Main column + fixed right `Schedule` sidebar) and persistent top bar.
  - Tablet (`768–1023 px`): Main column full-width with collapsible `Schedule` drawer.
  - Android phone (`< 768 px`): Single-column stacked cards, compact top header (`MURAIKO`, `Day plan` mini badge, `+`), and thumb-friendly **bottom navigation bar** (`Today`, `Calendar`, `Tasks`, `Insights`, `More`) while preserving the exact warm obsidian palette, sunset amber accents, cards, rings, and typography.
- **Tabular numerals:** Mandatory `font-variant-numeric: tabular-nums` on **every** animated counter (`56% → 100%`, `Life Score`, `5 / 8`, `20 → 30 min`, `7.5 h`, `91%`, timestamps) to prevent horizontal jitter during animations!

| Role | Size (1440px desktop ref) | Weight | Line Height | Notes |
|---|---|---|---|---|
| Hero Greeting | `28–32 px` | `700` (Bold) | `1.15` | `Good morning, ` white + `Alex.` orange |
| Page Title (`Insights`) | `22–24 px` | `600–700` | `1.2` | Crisp left-aligned |
| Major KPI (`91%`, `7.5`) | `28–32 px` | `700` | `1.0` | `tabular-nums` |
| Ring Center % (`56%`, `30`) | `22–26 px` (hero) / `16–18 px` (Move) | `700` | `1.0` | `tabular-nums` |
| Card Title | `13–14 px` | `600` | `1.3` | Paired with `14–16 px` Lucide icon |
| Body / Task / Event Row | `12.5–13 px` | `400–500` | `1.4` | Single-line truncated gracefully |
| Subtitle / Meta / Axis | `11–11.5 px` | `400–500` | `1.3` | Secondary/tertiary warm taupe |
| Micro Badge / Pill | `10–11 px` | `600` | `1.0` | e.g., `2027`, `NEXT`, `Local data` |

---

## 4. Layout Grid & Spacing

- **Outer shell:** `100vw × 100vh` flex column (`topbar` fixed height `52–56 px` + scrollable main workspace).
- **Today (`SCR-01`) grid:**
  - Horizontal split: **Main column (`minmax(0, 1fr)`)** + **Schedule sidebar (`300–320 px` fixed/collapsible on narrow widths)**.
  - Main column vertical stack with `12–14 px` gap:
    1. Hero greeting card (`~135–150 px` height)
    2. Life Score horizontal strip (`~58–64 px` height)
    3. 2-column grid (`grid-template-columns: 1fr 1fr`, `gap: 12–14 px`): `Today's tasks` | `Daily habits`
    4. 4-column grid (`grid-template-columns: repeat(4, minmax(0, 1fr))`, `gap: 12–14 px`): `Water` | `Sleep` | `Move` | `Goals`
    5. 3-column bottom row (`grid-template-columns: repeat(3, minmax(0, 1fr))`, `gap: 12–14 px`): `Plan completion · 7 days` | `Journal` | `Monthly balance`
- **Insights (`SCR-02`) grid:**
  - Centered max-width container (`~1280–1360 px` with `20–24 px` padding).
  - Header row + slim `Last full week` callout banner.
  - Row 1 (`grid-template-columns: 1.55fr 1fr`, `gap: 14 px`): `Plan completion` | `Life areas`
  - Row 2 (`grid-template-columns: 1fr 1.45fr`, `gap: 14 px`): `Completion trend` | `Week in review`

---

## 5. Components & Visual Primitives

- **Cards:** `rounded-[14px]` (`12–16 px`), `1px solid var(--border-subtle)`, solid `var(--bg-card)` surface, `14–16 px` internal padding, no heavy drop shadows.
- **Buttons:**
  - Primary solid orange: `bg-[#F07638] text-[#110C09] font-semibold rounded-lg px-3.5 py-1.5` (dark ink on orange ensures high WCAG contrast, matching the crisp dark text on orange buttons in the reference!).
  - Secondary dark outline: `bg-[#1E1A17] border border-white/10 text-[#F5F0EA] rounded-lg px-3 py-1.5`.
  - Icon buttons: `28–32 px` subtle circle/rounded square, hover `bg-white/5`.
- **Progress Rings:** SVG circular track (`rgba(255,255,255,0.08)` stroke) + animated rounded-cap orange arc (`stroke-linecap: round`) with subtle radial warm glow on the hero ring.
- **Habit Matrix Cells:** `18–20 px` rounded squares (`rounded-[5px]`), `gap: 5–6 px`; checked = solid/soft orange square with dark/white checkmark icon; unchecked = dark translucent bordered square.
- **Water Glass Graphic:** Stylized vertical rounded glass/beaker SVG with animated blue fluid fill height (`5/8` → `6/8` visibly rises!) and subtle meniscus highlight.
- **Future Hatched Bars (`Insights`):** CSS `repeating-linear-gradient(-45deg, ...)` dark subtle diagonal hatch inside rounded bar containers for excluded future days (`Thu–Sat`).
- **Icons (`lucide-react`):** Thin/medium stroke (`1.5–1.75`), `14–16 px` in headers and controls (Sun, Calendar, CheckSquare, BarChart3, Grid, Search, Plus, Flame/Repeat, Droplet, Moon, Activity, Target, Star, ChevronLeft/Right, BookOpen, Wallet, Clock, Sparkles).
- **Motion Signature (Framer Motion):**
  - Smooth number + SVG `strokeDashoffset` easing when `Day plan` ring (`56 → 67 → 78 → 89 → 100%`) and `Move` ring (`20 → 30 min`) advance.
  - Water fill level spring/ease animation.
  - Subtle vertical slide/fade card stagger on route transition (`Today` ↔ `Insights`, matching the brief transition observed at `00:08.5` and `00:10.5`).
  - Bottom-center toast spring enter/exit with `Undo`.
  - Honor `prefers-reduced-motion` across all animations.

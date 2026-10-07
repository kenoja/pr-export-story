# REQUIREMENTS: Puerto Rico export story (prototype)

**What to build.** INSTRUCTIONS.md says how and in what order. CLAUDE.md holds the rules.

**Sources of these requirements:**
- The project brief (Data Wise Minor 2026–27, project lead at Northeastern University).
- Meeting #1 notes with the project lead.
- `FINDINGS.md` (data research, 7 Oct 2026).
- The team's own requirements: a story walking through Puerto Rico's export history, short, entertaining and accurate texts about the laws and events that shaped the product landscape and how we can see them in the data, and a focus on interactive graphs.

**Status:** a prototype to discuss with the project lead on 13 Oct 2026. It is not the final product. Where a decision is still open (§11), build the stated default and make it easy to change.

---

## 1. Vision

A story-led, exploratory website that walks a general audience through **what Puerto Rico exports, how that changed, and why**: the laws, events and markets behind it. It ends in a free **explorer** where any product becomes an entry point into its history, complexity, destinations and related products.

- **Audience:** citizens, students and entrepreneurs in Puerto Rico and the diaspora. Assume no economics background. Mobile and desktop.
- **Tone:** curious, warm and concrete. Short sentences. Surprising contrasts are welcome, and so are human-scale numbers ("about $170 million worth of goods leave the island every day"). Never sensational or partisan, and no recommendations.
- **Not a dashboard of indicators.** PCI, RCA and the Product Space are *lenses* used inside the story. They are never the headline (brief, design principles).

## 2. Structure: the "martini glass"

1. **Story** (author-driven, scrollytelling): chronological chapters with a sticky interactive graphic. The reader scrolls through steps, and the graphic changes state at each step.
2. **Explore** (reader-driven): the product-centred explorer, which is the project lead's main visualization. Pick a product → zoom in → see its history, complexity, destinations and neighbours.
3. **About the Data:** sources, indicators in plain language, method and limitations.
4. **About the Project:** partners, team and motivation.

A single page with four sections and hash navigation (`#story`, `#explore`, `#data`, `#project`, plus `#story/c3` and `#explore/3002` deep links).

## 3. Story chapters

Priorities: **M** = must, **S** = should, **C** = could. Build every **M** before any **S** or **C**. Beats B01–B24 are in `docs/STORY_BEATS.md`. Graphs G1–G10 are specified in §5.

| ID | Pri | Working title | Period | Graphic (state) | Beats | Reader can… |
|---|---|---|---|---|---|---|
| C0 | M | Hero: "Every day, about $X million in goods leave Puerto Rico" | 2003–2025 | G1 drawing in, annual | facts | hover years |
| C1 | M | From cane fields to factory floors | 1940–1970s | G5 jobs bars + mini timeline | B01–B04 | hover bars, open cards |
| C2 | C | The oil detour | 1956–1982 | timeline card only | B05 | open card |
| C3 | M | A tax code that built a pharma hub | 1976–2006 | G1 with 1976/1996/2006 markers + G2 sector mix (earliest years) | B06, B07 | click markers → cards |
| C4 | M | Fewer plants, bigger numbers | 2006–2016 | G1 full, 2016 peak annotated, NBER paradox annotation | B08, B09, (B10) | hover, open cards |
| C5 | M | What vanished, what stayed | first→last data year | G3 "every product is a dot", statuses revealed one step at a time, then G4 ghost lines | B04, B11, B12 | hover dots, click dot → Explore |
| C6 | M | Debt, a hurricane and a new tax map | 2016–2019 | G1 monthly zoom 2016–2019 with markers | B13–B16 | hover months, open cards |
| C7 | S | The vaccine economy | 2003–2024 | G8 subset: 3002 vs 3004, PR vs world (indexed) | B17, B18 | toggle product |
| C8 | M | Tariffs and the reshoring rush | 2024–2026 | G1 monthly 2024–2026 with markers | B19–B21 | hover |
| C9 | M | The invisible three quarters | latest | G6 waffle → G7 destinations | B22 | year slider |
| C10 | M | Is what Puerto Rico makes "complex"? | latest Atlas year | G8 PCI scatter, key products highlighted | B17, B18 | hover, highlight |
| C11 | M | Next door in the Product Space | latest | G9 product space, zooms into PR's cluster, then hands over to Explore | B23, B24 | click node → Explore |

**Every chapter has:**
- a headline (≤ 10 words)
- a body (≤ 90 words, split over 2–4 scroll steps of ≤ 45 words each)
- 1–3 event cards
- one **"What the data shows / can't show"** footnote (≤ 30 words)

**Each card has:** a badge (`Law` / `Event` / `Market` / `Data` / `Context`), a date, a title (≤ 8 words), text (≤ 70 words), a **"How you can see it"** line (≤ 25 words) pointing at the graph, and at least one source link.

**Hard rule for the law and event cards** (team requirement): each one must answer "which rule or event, what did it change, and where do I see it in the chart?" If the data can't show it, the card says so instead of implying it.

## 4. Functional requirements

| ID | Pri | Requirement | Acceptance |
|---|---|---|---|
| FR-1 | M | Scrollytelling: sticky graphic + text steps (desktop ≥ 900 px). Stacked layout on mobile. A chapter progress indicator (chapter dots labelled with years). | Scrolling through every step changes the graphic state with no console errors (Playwright). Keyboard (PageDown/Space) works. |
| FR-2 | M | Event cards from `events.json`. Clicking a timeline marker or a chart marker opens the card as a popover or side panel. Cards are closable with Esc. | Every card has ≥ 1 source URL (data test). |
| FR-3 | M | History timeline (1898 → 2026) above or within the story showing all events. Clicking jumps to the chapter. | All events render, sorted by date. |
| FR-4 | M | The interactive graphs G1–G10 (§5). | Each graph has hover tooltips, a "Show data" table toggle and a source line. |
| FR-5 | M | Explorer: search by name or HS code, Product Space map, product detail panel, neighbour list, peers. URL state `#explore/<hs4>`. | Opening `#explore/3002` shows serums and vaccines. Search "insulin" finds the right HS4 product via name/alias. |
| FR-6 | M | Fact binding: numbers in copy come from `facts.json` through `{fact_key}` placeholders. They are never typed by hand. | A unit test fails if any placeholder is unresolved or any key is unused. |
| FR-7 | M | Caveats visible: every chart says which "exports" it shows ("foreign destinations only, Census" or "all shipments incl. U.S. mainland, IEPR"). Badges separate *Data* from *Interpretation*. | Manual review plus a Playwright text check for source lines. |
| FR-8 | M | About the Data: datasets, definitions (PCI, RCA, Product Space, HS codes), method, coverage numbers (`coverage.json`), limitations (FINDINGS §4), download links for the processed data. | Page renders. Every limitation from FINDINGS §4 is present in plain language. |
| FR-9 | M | About the Project: partners and roles from the brief, team list, motivation, "prototype" notice. | Page renders. |
| FR-10 | S | i18n-ready: all copy lives in `web/src/content/*.json`. No user-facing strings are hard-coded in components. | grep test: no long string literals in `.tsx` (allowlist for aria labels). |
| FR-11 | S | Product links: clicking a product anywhere (dot, scatter, node) opens it in Explore. | e2e test. |
| FR-12 | C | Spanish toggle skeleton (copy can stay English and marked TODO). | |
| FR-13 | C | Downloadable CSVs of every chart's data. | |

## 5. Interactive graphs

General rules apply to all graphs:
- React renders the SVG. D3 does the scales, shapes, zoom, force and transitions.
- Responsive to container width, tooltips on hover and focus, keyboard-focusable key marks.
- `prefers-reduced-motion` means no animated transitions.
- Colour is never the only carrier of meaning (add labels or shapes).
- A "Show data" toggle renders an HTML table.

| ID | Pri | Graph | Data | Interactions | Used in |
|---|---|---|---|---|---|
| G1 | M | **Exports over time**: line/area of IEPR total exports, annual (2003–2025) with a monthly mode. Event markers on the x-axis. Optional second line: Census foreign exports. | totals.json, events.json | hover → tooltip with value and top products that year (if Census data exists for it); click marker → card; annual/monthly toggle; zoom to a year range set by the chapter | C0, C3, C4, C6, C8 |
| G2 | M | **Export mix by sector**: stacked area (absolute ↔ share toggle) of Census foreign exports by Atlas sector | sectors.json | hover; click sector → isolate; legend toggles | C3, Explore |
| G3 | M | **Every product is a dot**: beeswarm or grid of all HS4 products with value ≥ MIN in any year. Size = value at its max year. Colour = trajectory status. | trajectories.json, pr_series.json | step reveal by status (grew → declined → disappeared → new); hover; click → Explore | C5 |
| G4 | M | **Ghost lines**: the top 15 products by peak value, with the line per year. Disappeared products continue as a faded dashed line at their last value ("what used to be"). | pr_series.json, trajectories.json | hover line highlights; click → Explore | C5 |
| G5 | M | **Jobs: fields vs factories**: grouped bars by decade 1940s–1970s (B03) | inline from STORY_BEATS (small, labelled secondary) | hover | C1 |
| G6 | M | **Invisible three quarters**: 10×10 waffle of foreign vs U.S.-mainland share | totals.json → foreign_share | year slider if > 1 year available | C9 |
| G7 | M | **Where it goes**: top 5 destinations per product per year, as bars. *Should:* a world map with flow lines from PR (Guardian-style). | destinations.json | product picker (default: top product), year slider | C9, Explore |
| G8 | M | **Complexity scatter**: x = PCI (latest), y = PR exports (log), size = world trade, colour = sector. Labels for 3004, 3002, 2937, 9018, 9021, 2208. | pci.json, pr_series.json, products.json | hover; highlight via legend; click → Explore | C7, C10 |
| G9 | M | **Product Space**: the 865 Atlas nodes at Atlas x/y, faint edges, PR products sized by export value and filled when RCA ≥ 1. Time slider (Umlage-style) recolours by year. | product_space.json, pr_series.json | zoom/pan (d3-zoom), click node → zoom + highlight neighbours + open panel, year slider, reset button | C11, Explore |
| G10 | M | **Product panel small multiples**: (a) PR exports by year; (b) PCI rank over time ("more complex than X% of products"); (c) PR vs world, indexed to 100; (d) top 5 destinations; (e) peers' RCA (IRL, CHE, SGP, USA, DOM) | all | year hover synced across the small multiples | Explore |

## 6. Data requirements

- **Sources**, all used as described in FINDINGS §2:
  - Atlas GraphQL API + Dataverse (world, PCI, Product Space, peers).
  - Census API `statehs` STATE=PR (product × destination, foreign only; needs `CENSUS_API_KEY`).
  - IEPR Comercio Externo (totals incl. U.S. mainland; Exhibit 1 is required, Exhibits 4 and 10 are should).
- **Two definitions of "exports", always labelled:**
  - **Foreign exports** (Census): used for product and destination detail.
  - **All outbound shipments** (IEPR): used for totals and the "invisible three quarters".
  - Never mix them in one number without saying so.
- **Years:** use everything available. Record the actual coverage per source in `coverage.json` and show it in About the Data.
- **HS codes:** product level is HS4.
  - Match Census codes to Atlas HS12 (PCI 2012+) and HS92 (Product Space) by exact code first.
  - Convert unmatched high-value codes with the Atlas `conversionPath` API.
  - Report the matched share of value per year.
- **RCA:** Balassa. PR foreign exports vs Atlas world goods exports for the same year. Atlas years only (≤ 2024).
- **PCI:** the Atlas value per product per year. Show rank or percentile, not raw values.
- **No fabricated data, ever.** If a dataset is missing, the chart shows a clear "Data not available yet: <reason>" state. Never show placeholder numbers as if they were real.
- **Payload budget:** all JSON in `web/public/data/` ≤ 6 MB uncompressed. Lazy-load the explorer data.

## 7. Content rules (copy)

- Max lengths are in §3. Plain English, with no jargon unless it's explained the first time (PCI, RCA, HS code).
- **Every factual sentence** traces to a beat in `docs/STORY_BEATS.md` or a key in `facts.json`. Interpretations start with words like "This suggests…", "One reading is…" and carry the *Interpretation* badge.
- No causal claims the data can't support. Use "after", "while", "in the same year", not "because".
- Opportunities are "possibilities to investigate", never recommendations (brief).
- **Entertaining = concrete**:
  - human-scale numbers (per day, per person, "one in four")
  - surprising contrasts (fewer plants, bigger numbers)
  - one vivid image per card (smell of tuna, IV bags, cane fields)
  - no puns in headlines about disasters
- Respectful and neutral on politics. Don't take sides on Puerto Rico's status, the Oversight Board or tax policy.
- Name sources on screen in short form ("Source: Census Bureau; Atlas of Economic Complexity").

## 8. Non-functional requirements

- **Static site**: no backend and no live API calls from the browser. `npm run build` → `web/dist`, deployable to GitHub Pages with a configurable `base`.
- **Accessibility:** WCAG 2.1 AA basics.
  - Contrast ≥ 4.5:1 for text.
  - All interactive elements are reachable by keyboard and have visible focus.
  - Charts have `role="img"`, an `aria-label`, and a data-table alternative.
  - `prefers-reduced-motion` is respected.
- **Responsive:** usable at 375 px and 1440 px. No horizontal scroll at 375 px.
- **Performance:** first meaningful paint < 2 s on a laptop. The story doesn't wait for the explorer data.
- **Browsers:** current Chrome, Edge, Firefox and Safari.
- **Code quality:** TypeScript strict, ESLint clean, Python with type hints.
  - Tests: pytest (pipeline), vitest (web logic), Playwright (e2e + screenshots).
- **Reproducibility:** one command, `python scripts/run_pipeline.py`, regenerates all processed data from raw downloads.

## 9. Design guidelines

- **Inspirations and what to take from each:**
  - *Umlage Problem* (the project lead's favourite): one main chart, a time slider, annotations anchored to the data, a click-through feel, and a `DATA.md`-style provenance page.
  - *Pudding Love Songs*: every item is a dot, with categories revealed step by step.
  - *Periscopic gun deaths*: ghost lines for what was lost.
  - *Guardian Bussed Out*: flows to destinations.
  - *PIL report*: narrative, data and methods are separate.
  - *Swiss prototype*: the data model.
- **Not too much at once** (meeting note): at most **one control** per story graphic, and no filter panels in the story.
- **Palette** (own, not Atlas branding). Define everything as CSS variables in `web/src/styles/tokens.css`:
  - background `#FBF8F3`, ink `#1F2933`, muted `#6B7280`
  - accent (sea) `#0F766E`
  - status colours: grew `#0F766E`, declined `#B45309`, disappeared `#9CA3AF` (dashed), new `#7C3AED`, stable `#64748B`
  - 10 sector colours, each checked for ≥ 3:1 contrast against the background
- **Type:** "Source Serif 4" for headlines and story text, "Inter" for UI, labels and numbers (Google Fonts). Use tabular numerals in charts.
- **Annotations over legends** where possible. Label lines directly.

## 10. Out of scope (prototype)

- Backend, accounts, CMS or analytics.
- Computing ECI, density or COG.
- HS6 detail (an insulin note in text is fine, using CNE figures).
- A full Spanish translation.
- Live data refresh.
- Political-status topics.

## 11. Open decisions: build the default, keep it switchable

| Decision (ask the project lead) | Prototype default | Where to switch |
|---|---|---|
| Which "exports"? Foreign (Census) vs all shipments (IEPR) | Both, always labelled. Totals = IEPR, products = Census. | `web/src/config.ts` → `EXPORT_DEFINITION_NOTE` |
| "Neighbors are exporting": Product Space neighbours or neighbouring countries? | Both: neighbour products (with "PR exports this?" badges) and peer economies incl. the Dominican Republic | product panel sections |
| Time window | All years available per source | `config.ts` |
| Detail level | HS4 | — |
| Language | English, i18n-ready | `content/*.json` |
| Tech | Vite + React + TypeScript + D3, static | — |

## 12. Definition of done (prototype)

- All **M** items in §3–§5 are built and pass their acceptance checks.
- `python scripts/run_pipeline.py`, `pytest`, `npm run build`, `npm run test` and `npm run test:e2e` all pass.
- `docs/screenshots/` contains a desktop (1440) and a mobile (375) screenshot of every chapter and of the explorer.
- `docs/MORNING_REPORT.md` lists what was built, what is verified, what was skipped or blocked, and the open questions for the project lead.

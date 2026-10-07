# Puerto Rico Export Complexity: data exploration and proposal baseline

*Prepared 7 Oct 2026 for the meeting with the project lead on 13 Oct.*

This document collects information. It is not the proposal itself. Each point says what we found, why it matters, and how sure we are.

- **Verified** means checked live today, against the data or a primary source.
- **Unverified** means it comes from memory or from a source we could not open. These points are marked ⚠️.

---

## 0. In short

- **Everything we need exists, but it is spread over 3–4 sources.**
  - Product complexity (PCI), the Product Space and world trade come from the Harvard Atlas. It's free and needs no key.
  - Puerto Rico's own product-level exports come from the U.S. Census Bureau (a free API key or a free login is needed) or from the PR Institute of Statistics (IEPR).
- **The most important decision for the proposal is which "exports" we mean.**
  - The Census foreign-trade data only counts shipments to *foreign* countries: **$14.7B in 2025**.
  - IEPR counts everything that leaves the island, including shipments to the U.S. mainland: **$62.5B in 2025**.
  - So roughly **three quarters** of what PR ships out isn't in the data that the Atlas and the Census API use, and possibly not in the CNE report's data either (it doesn't say). This changes the "top 5 destinations" view and every RCA number.
- **Puerto Rico is confirmed absent from the Atlas.** Its list of 233 economies has no PRI.
  - PCI and the Product Space are properties of *products*, not countries, so we can still use them for PR's products.
  - PR-specific measures (RCA, and possibly ECI) we must calculate ourselves.
- **Pharmaceuticals dominate.** They are also the products where the data is hardest to read:
  - Export values are inflated by multinational transfer pricing (the CNE report says so explicitly).
  - Their HS codes changed several times (2017, 2022), which complicates long time series.
- **The main visualization the project lead described is feasible with the data.** That's: click a product → zoom in → see its history, its neighbours and where it goes. But the Product Space only gives 3–5 "top links" per product, and only covers ~70% of goods.

---

## 1. Meeting #1 notes and what they mean for data and design

| Meeting note | What it implies | Data check |
|---|---|---|
| Main vis: click a product → zoom in → see its history and connect it to the Product Space | We need a product × year time series for PR, a Product Space layout, and links between products | ✅ Atlas provides the layout and links. PR's time series comes from Census or IEPR. |
| "Neighbors are exporting" | ⚠️ **Unclear.** It could mean (a) Product Space neighbours that PR also exports, or (b) nearby countries (Dominican Republic, Caribbean) exporting the same product | Both are possible. (a) needs PR data, (b) uses Atlas data. → **Ask the project lead** |
| Exploratory, not static | The site has an interactive explorer at its core, not a static report | Fine. The Swiss prototype and Umlage are both static sites built with D3 and could be hosted on GitHub Pages. |
| Watch out: complex filtering loses the audience | Start with one view and few controls. Reveal more step by step. | Design decision. Umlage's "steps" mode is a good model (see §5). |
| The Umlage piece is the example | Simple, polished, one main chart plus a time slider, annotations, and a click-through intro | Repo inspected (§5) |
| Which products are competitive in PR, and which disappeared? | "Competitive" ≈ RCA > 1. "Disappeared" means exported before, (almost) nothing now. | RCA must be calculated (§3.3). "Disappeared" needs a long series: 2002+ from USA Trade Online or IEPR. The Census API is probably only 2013+. |
| Where is the product going (e.g. top 5 countries)? Keep it basic | One small destination ranking per product | ⚠️ With Census data the U.S. mainland, PR's biggest market, is **missing** (§4.1) |
| GitHub | Host the code and the pipeline in a repo | The scripts in `scripts/` are a starting point |
| Present progress at every meeting | Plan a demo per meeting | — |

---

## 2. Data sources

### 2.1 Harvard Growth Lab: Atlas of Economic Complexity (✅ verified live)

- **Access:** GraphQL API at `atlas.hks.harvard.edu/api/graphql`.
  - No key needed. Keep it to ≤120 requests per minute and use small queries (rules in `/llms.txt`).
  - Bulk CSVs are on Harvard Dataverse.
- **Coverage:** HS92 1995–2024, HS12 2012–2024, HS22 2022–2024, SITC 1962–2024. There are 233 economies, and **Puerto Rico is not one of them.**
- **What we get:**
  - Per product per year: world export value and **PCI**. PCI exists for HS92, HS12 and HS22 at 4 digits.
  - **Product Space:** the "top related products" links (4,316 links) and a 2-D layout with 8 named clusters. It covers **865 of 1,243 goods (≈70%)**, with 3–5 links per product. The licence is **CC0**, so free reuse.
  - Per country per product per year: export value, RCA and global market share. This is useful for comparisons, e.g. with Ireland, Singapore, Switzerland, the USA and the Dominican Republic.
  - A **concordance service** (`conversionPath`) that translates HS2022 ↔ … ↔ HS1992 codes.
- **Caveats:**
  - Product-level totals include 5 *service* categories. Filter on `productType == "good"`, otherwise "world trade" is wildly overstated: $38T instead of $21.8T in 2024.
  - The USA figures in the Atlas already contain PR's foreign exports, because PR is inside the U.S. customs territory.
- **Licence:** free to reuse with citation.

### 2.2 U.S. Census Bureau: PR exports by product (✅ verified access rules, ⚠️ data not downloaded yet)

- **USA Trade Online:** free, but needs an account.
  - Covers all commodities for each state at HS6, all trading partner countries, monthly and annual, **2002–present** (origin of movement), according to the Census State Trade page.
  - This is probably where the project lead's PR prototype (2003–2021) came from. ⚠️ We should confirm that with the project lead.
- **Census Data API** (`intltrade/exports/statehs`, with `STATE=PR`): **every query now needs a free API key.** I can't create one for you.
  - Gives HS2/HS4/HS6 by destination country, plus air and vessel value and weight.
  - The documented examples start in 2013. Earlier years are unclear.
- **Definition:** these are exports to **foreign countries only**. Shipments PR → U.S. mainland are not included.
  - The Census does publish those separately, in the yearly **FT895** report "U.S. Trade with Puerto Rico and U.S. Possessions" (1996–2025).
- **HS version:** each year uses the HS version in force at the time, so the codes don't match HS92 directly.

### 2.3 Puerto Rico Institute of Statistics (IEPR): *Comercio Externo* (✅ verified, ⚠️ API down today)

- **Coverage:**
  - Monthly since **July 2002**, with a project to extend back to 1992.
  - Includes **shipments between PR and the U.S.** as well as foreign trade.
  - Broken down by detailed product, industry (NAICS), SITC, end use, country, port and transport mode. It's free.
- **Access routes:**
  - Summary tables (Exhibits 1–11).
  - A query interface.
  - A downloadable database.
  - A CKAN open-data API at `datos.estadisticas.pr/dataset/comercio-externo`. **This returned errors 500 and 503 on 7 Oct.**
- **Revisions:** the Census revises the last 3 years every July. The 2021–2025 revisions were small: 2025 exports +$40M, imports −$159M.
- **This is the only source we found that gives a complete picture of "what leaves the island" by product.** It is probably the best basis for the "where does it go" view, if the project lead agrees.
- The contact person listed on the IEPR site is the statistical project manager for foreign trade.

### 2.4 Observatory of Economic Complexity (OEC) (⚠️ limited)

- There is no country profile for Puerto Rico at `oec.world/en/profile/country/pri` (it returns 404). The U.S.-state profile URL for PR also returned 404.
- The CNE report says it got PR data through the "OEC Trade Data API". That API most likely needs a paid or Pro token. ⚠️ Not verified.
- Use it as a secondary reference, not a core source.

### 2.5 Previous work and context

- **The project lead's Swiss prototype** (public GitHub repository; link in the team's notes): the data and code are public.
  - Its CSV has one row per product per year: product name, HS92 code, Swiss exports, world exports, RCA, sector, PCI. That's 866 products from 1995 to 2021.
  - **This is almost exactly the data model we need for PR.** We reuse it as a test fixture.
- **The project lead's PR mobile prototype** (Figma): I couldn't open it, because Figma blocks automated access. → Ask the project lead for an export, and for the data source and processing used.
- **CNE report** (Nov 2025):
  - Pharma and chemicals ≈ 83% of exports. Three product categories > 75% of exports in 2023.
  - Insulin has a 20.7% global market share.
  - Only ~10 products have RCA > 1 at a meaningful volume.
  - PR ranked 10th of U.S. states and territories by ECI (2022).
  - It names transfer-pricing distortion explicitly.
  - It **does not disclose** whether shipments to the U.S. mainland were included, or how RCA/PCI were calculated for PR.
  - It's aimed at policymakers. It includes a desktop-only Tableau "Diversification Frontier".

---

## 3. Opportunities: what the data lets us do

Organised by the three layers in the brief and the project lead's main visualization.

### 3.1 Export landscape (overview)

- **Total exports over time:** IEPR has monthly totals from 2002.
  - Exports rose from $55.9B (2003) to a peak of $72.4B (2016) and were $62.5B in 2025. Imports were $54.9B in 2025.
  - This is a simple first view, with room to annotate events. ⚠️ Possible events: the phase-out of the Section 936 tax incentive (until 2006), Hurricane Maria (2017), COVID-19 and the 2025 tariffs. These come from general knowledge and need checking.
- **Concentration:** top-1 and top-3 share and the Herfindahl index per year (`03_explore.py` already does this). This makes PR's dependence on a few products visible in a single number.
- **Sector mix:** the Atlas sector of each HS4 product (Chemicals, Machinery, Electronics, …) gives an easy colour scheme, the same one the Swiss prototype uses.

### 3.2 Product trajectories (core of the main vis)

- **Grew / declined / disappeared / new / stable:** each product gets a label by comparing its start and end years. The threshold logic is tested.
  - This answers the project lead's question about what disappeared, and can surface **smaller but persistent** products that might be emerging capabilities.
- **Complexity over time:** PCI per product per year (Atlas, 1995–2024). Examples, verified for 2024:

  | HS4 | Product | PCI 2003 | PCI 2024 | Rank 2024 (of 1,246) | World exports 2003 → 2024 |
  |---|---|---|---|---|---|
  | 3004 | Medicaments, packaged | 0.45 | 0.43 | 497 | $131B → $413B |
  | 3002 | Serums and vaccines | 0.46 | 1.28 | 65 | $18.5B → $325B (×17.5) |
  | 2937 | Hormones | 1.60 | 1.51 | 33 | $5.7B → $30.9B |
  | 3822 | Diagnostic or lab reagents | 1.13 | 1.18 | 88 | $8.4B → $30.9B |
  | 9018 | Medical instruments | 0.59 | 0.72 | 335 | $41.5B → $167B |
  | 9021 | Orthopedic appliances | 1.04 | 0.82 | 257 | $15.9B → $73.6B |
  | 2208 | Spirits (rum) | −0.53 | −0.52 | 913 | $13.5B → $40.0B |

  - *Story hook:* PR's largest export category, packaged medicine, sits only mid-table in complexity. Vaccines and biologics, by contrast, became one of the most complex products in world trade.
- **Comparison with the world:** Atlas world export values per product let us show whether PR grew faster or slower than the global market for the same product. That's the "connect to global market" part of the brief.
- **Peer economies** (Atlas, 2024; verified): these could provide the "who else makes this" context.
  - Ireland holds **50% of world hormone exports** (2937, RCA 43).
  - Switzerland holds 16.6% of vaccines and serums (3002).
  - The Dominican Republic, a regional neighbour, has RCA 19.7 in medical instruments (9018).

### 3.3 Opportunity pathways

- **Product Space neighbours:** for any product we can show its 3–5 most related products and whether PR exports them. Real examples:
  - **3002 Vaccines** → culture media, lab reagents, hormones, heparin, pharmaceutical goods (an intuitive cluster).
  - **9018 Medical instruments** → lab reagents, therapy appliances, orthopedic appliances, X-ray machines.
  - **3004 Packaged medicaments** → dairy machinery, printed matter, insecticides, food preparations, books (⚠️ counter-intuitive, see §4.6).
- **RCA for PR:** our `rca()` function is checked against the Atlas RCA in the Swiss data and reproduces its ranking. For PR it can be calculated per product and year once we have PR's data.
- **Beyond the basics (possible extension, needs more skills):**
  - "Distance" and "density" (how close PR's current capabilities are to each product) would need the full relatedness matrix.
  - That matrix can be computed from the Atlas country × product data (for example with the Growth Lab's `ecomplexity` Python package).
  - That's what CNE's "Diversification Frontier" does. It's probably out of scope unless the project lead wants it.

### 3.4 "Follow products geographically"

- Census has destination countries per product per year. IEPR has the same, **plus the U.S.**
- A small "top 5 destinations over time" chart per product is easy to build, consistent with "focus on basic".

---

## 4. Limitations and risks (and what we could do)

1. **Foreign exports vs all shipments (biggest issue).**
   - Census foreign exports were $14.7B in 2025. IEPR's total was $62.5B. Roughly **76% isn't in the Census data**.
   - Without the U.S. mainland, the destination view and RCA describe only a quarter of PR's outbound trade.
   - *Options:*
     - (a) Use IEPR data, which includes the U.S.
     - (b) Combine Census foreign data with FT895 U.S. shipments.
     - (c) Use foreign exports only and state it clearly.
   - → **Decision needed with the project lead.**
   - ⚠️ The two totals may also differ in method (revisions, valuation), so treat "76%" as an approximate figure until checked.
2. **Transfer pricing inflates pharma values.**
   - Multinationals book profits in PR for tax reasons, so export *value* overstates local production (CNE).
   - *Options:* say this clearly in "About the Data". Possibly show quantity or weight as a second lens (the Census API has air and vessel weights).
3. **HS classification changes.**
   - The Census uses the HS version current in each year. The Atlas Product Space exists only in HS92.
   - The pharma codes PR depends on are among the most revised. Example: HS2022 code 300215 (immunological products, i.e. antibodies) traces back through **8 different HS2007 codes**, including hormones and heterocyclic compounds.
   - *Options:* for 2012+ match on HS12, where PCI exists. Use the Atlas `conversionPath`/`conversionWeights` for HS92. Report the share of value that couldn't be matched.
4. **4 digits hide the real story.**
   - Insulin (the 20.7% world share) is a 6-digit code (3004.31) inside "packaged medicaments".
   - PCI and the Product Space are available at 4 digits. HS6 detail exists in Census data but has no complexity measures.
   - → Discuss whether key products get an HS6 "zoom".
5. **PCI changes meaning over time.**
   - PCI is recalculated every year. Across all products it is fairly stable (correlation 0.87 between 2003 and 2024), but single products move a lot. Polyacetals (3907), for example, went from 0.62 to −0.20.
   - Show ranks or percentiles rather than raw values, and explain this.
6. **The Product Space is a drawing aid, not a full network.**
   - Only the top 3–5 links per product, and ~30% of goods aren't placed at all.
   - Some links are counter-intuitive. Packaged medicine is exported by almost every type of economy, so its neighbours are dairy machinery and books.
   - "Related" means "*often exported by the same countries*", not "used to make". The site must say so.
7. **PR is part of the U.S. in global data.**
   - PR's foreign exports are counted inside "USA" in Comtrade, BACI and the Atlas. Our RCA puts PR next to a world total that already contains PR (a minor effect).
   - Calculating a proper PR ECI would mean adding PR as its own row and removing it from the USA. That's doable but not trivial. CNE did something similar but didn't explain how.
8. **Access and availability.**
   - The Census API needs a key, and USA Trade Online needs a login.
   - The IEPR API was down on 7 Oct.
   - Several reference sites block automated access (Figma, the Guardian, Google Drive, Gossamer).
   - *Option:* download once, then keep raw snapshots plus the pipeline in GitHub so the site doesn't depend on live APIs.
9. **Small economy = identifiable firms (ethics).**
   - For many products PR has only one or two exporters (insulin, for example). Product-level values effectively describe single companies.
   - This isn't personal data, but it is commercially sensitive. Present it respectfully and stick to public aggregates. This links to the "legal and ethical frameworks" learning objective.
10. **Data revisions.** The Census revises 3 years every July, so our numbers will change slightly over time. Document the download date.

---

## 5. Reference sites: what to borrow

| Reference | What it is | Pattern to reuse | Checked? |
|---|---|---|---|
| **Umlage Problem** (*The project lead's favourite*) | Germany's population 1950–2100, drawn several ways from one UN dataset. A population pyramid with a **time slider**, a ridgeline "poster", and a **step-by-step mode** you click through at your own pace. Built with React, D3 and Motion on GitHub Pages. | One main chart, time as the main control. **Annotations tied to cohorts** that move through time (for us: tie notes to products and events). A `DATA.md` that separates source data from "our derivation" and lists caveats. That's a ready model for our "About the Data" page. The author also shelved a scene because it could be misread politically, a nice example of responsible publishing. | ✅ repo read |
| **Swiss Export Complexity** (the project lead) | A D3 v7 static site: Home / Research / Data / About. Explores exports by sector, PCI and RCA, with a focus comparison of chemicals and minerals/stone. | Data model and pipeline are directly reusable. Lesson from the meeting: keep the filters to a minimum. | ✅ repo read |
| **PR Mobile Prototype** (the project lead, Figma) | PR top exports + PCI, 2003–2021 | — | ❌ blocked; ask the project lead |
| **Pudding: Is the Love Song Dying?** | Arrow-key, click-through story. **Every Billboard Top-10 hit is a dot.** Categories get introduced one at a time with colour, starting with the 1,040 "serenades". | "Every product is a dot": show all of PR's exported products, then colour by grew/declined/disappeared one step at a time. | ✅ viewed |
| **Periscopic: U.S. Gun Deaths** | ⚠️ (from memory) Each death is an arc. The life that was cut short continues as a faded line ("stolen years"). Filters by age and other attributes. | Products as lines over time. **Disappeared products continue as "ghost" lines**, which makes loss visible. | partly (site text only) |
| **Guardian: Bussed Out** | ⚠️ (from memory) A flow map of homeless people relocated by bus across the U.S., with individual journeys as entry points. | A flow map for "where does the product go". Individual cases as the way in. | ❌ site blocked |
| **Gossamer Network** | Unknown | — | ❌ not reachable; ask who added it |
| **PIL: Information worlds & climate change** | A long-form report in chapters (Intro, Parts 1–4) with a separate **Data Dashboard**, **Methods** and **PDF** in the menu | Keep the narrative, the explorer and the methods apart. That matches the brief's *Explore / About the Data / About the Project*. | ✅ structure read |

---

## 6. Context documents

- **FOMB 2026 Economic Forecast Symposium** (10 Feb 2026): the economy is "slowing, not sinking", with flat to slightly positive growth expected. Manufacturing and professional services, the biggest employers, are "completely flat". The slides (on Google Drive) couldn't be opened. → Attach the PDF if it's needed.
- **DDEC PRopósito (2022)** has five pillars. The "Integration" pillar names the priority sectors: **bioscience, aerospace, agro-industry, tourism, IT, local businesses, emerging sectors**.
  - *Idea:* map these sectors to HS products, so users can see where the official priorities sit in the Product Space.
  - The framework PDF (Drive) couldn't be opened.
- **IEPR 2025 Foreign Trade Report and Tariff Report** (Aug 2026): recent, relevant context for the 2025 tariffs. Not read yet.
- **V2A Economic Dashboard:** "coming soon" in the brief. → Ask the V2A data contact whether we can see the data behind it.

---

## 7. Raw material for the proposal sections

These are draft points to discuss. They follow the brief and Meeting #1 and are not final text.

- **Title (options):** keep the brief's "Puerto Rico's Export Complexity: Making Economic Opportunity Visible", or a more public-facing version.
- **Summary:**
  - Goal: make PR's export history and complexity understandable to the general public.
  - Deliverables: an exploratory website plus a reproducible pipeline on GitHub.
  - Method: combine PR export data (Census/IEPR) with Atlas PCI and the Product Space.
- **Goal:**
  - Main question: *What does PR export, how has that changed, and what might those shifts reveal about its future?*
  - Sub-questions:
    - (1) landscape and concentration
    - (2) which products grew, declined or disappeared, and how complex they are
    - (3) related products and destinations
- **Outcome:**
  - A product-centred explorer: the main vis.
  - An "About the Data" page, using a `DATA.md`-style provenance.
  - An "About the Project" page.
  - A GitHub repo with scripts, tests and data documentation.
- **Value:**
  - For the partners (Northeastern, V2A): a public companion to the CNE report and the V2A dashboard.
  - For society: open access to economic evidence, with uncertainty shown.
- **Methodology:**
  - Download → clean → harmonise HS versions → calculate RCA and trajectories → join PCI and the Product Space.
  - Iterative design: sketch → prototype → test with non-experts.
  - A demo at every meeting with the project lead.
- **Available skills** (from the bios; the team should confirm):
  - Economics and trade knowledge (two Business Economics students).
  - Biomedical domain knowledge (Biomedical Engineering student). That's directly useful, because PR's exports are pharma and medical devices.
  - Media and web design (Media Studies student).
  - Engineering and data analysis (Industrial Engineering student).
- **Needed skills:**
  - D3 / web development.
  - Economic complexity methods (RCA, PCI, relatedness).
  - Working with HS concordances.
  - Git/GitHub workflow.
  - Writing for a general audience.
  - Possibly Spanish copy.
- **Role division (suggestion only, for the team to decide):**
  - Data pipeline and quality.
  - Indicators and economic interpretation (2 people).
  - Design and front end.
  - Domain storytelling (pharma and medical devices).
  - A rotating project-coordination role.
- **Learning-objective hooks:**
  - Data cycles and data quality: §2 and §4.
  - Legal and ethical: §4.9, the licences, and transfer pricing.
  - Specialists from other disciplines: the project lead, V2A, IEPR, Growth Lab.
  - Value and innovation of data: §3.

---

## 8. Open questions

**For the project lead (13 Oct)**

1. **Which exports?** Foreign only (Census) or everything leaving PR, including the U.S. mainland (IEPR)? Or both, shown side by side?
2. What did "neighbors are exporting" mean: Product Space neighbours, or neighbouring countries?
3. **Time window:** her PR prototype used 2003–2021. Should we use 2002/2003–2025?
4. **Detail level:** HS4 only, or an HS6 zoom for key products such as insulin?
5. Can she share the PR Figma prototype, and its data source and processing?
6. Is a **bilingual (Spanish/English)** site expected for a PR audience?
7. How should we handle transfer pricing: a caveat only, or also a quantity/weight lens?
8. Scope: stop at PCI + RCA + Product Space, or also calculate PR's ECI and "opportunity" measures (density, distance)?
9. Tech and hosting: D3 static site (like the Swiss one) or React + D3 (like Umlage)? GitHub Pages?
10. Can V2A share their dashboard data, and can anyone help with IEPR access?

**For the team**

- Who requests the free Census API key and the USA Trade Online account (5 minutes each)?
- Who set up the GitHub repo, and who owns the pipeline?
- Who added the Gossamer Network example, and what was it for?

---

## 9. Suggested to-dos before 13 Oct

- [ ] Request a Census API key, then run `01`–`03` and commit to GitHub. **The PR part of the exploration hasn't run on real data yet.**
- [ ] Look at the Census output: the earliest year available, the share of value whose HS4 matches the Atlas, and the top products that disappeared.
- [ ] Try the IEPR API again (or the query interface), so we can compare total and foreign exports per product.
- [ ] Sketch 2–3 versions of the main vis on paper: product → history → neighbours → top 5 destinations.
- [ ] Bring §8's questions to the project lead.

---

## Sources

- [Atlas of Economic Complexity](https://atlas.hks.harvard.edu) · [Data downloads](https://atlas.hks.harvard.edu/data-downloads) · [API guide (llms.txt)](https://atlas.hks.harvard.edu/llms.txt) · [Product Space dataset (Dataverse, CC0)](https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/FCDZBN)
- [USA Trade Online](https://usatradeonline.census.gov/home) · [Census State Trade Data](https://www.census.gov/foreign-trade/statistics/state/index.html) · [Origin of Movement exports, Dec 2025 (PDF)](https://www.census.gov/foreign-trade/statistics/state/origin_movement/exh2s_2512.pdf) · [Census API statehs variables](https://api.census.gov/data/timeseries/intltrade/exports/statehs/variables.html) · [FT895 series](https://www.census.gov/library/publications/time-series/ft895.html)
- [IEPR: Foreign trade in PR's goods](https://www.estadisticas.pr.gov/en-us/productos/comercio-externo-de-bienes-de-puerto-rico) · [IEPR summary tables](http://apps.estadisticas.pr/iepr/Publicaciones/Proyectosespeciales/ComercioExterno/Resumen.aspx) · [IEPR data revisions 2021–2025 (PDF)](https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6a86fde5e0acd58cceadd023_Revisi%C3%B3n%20de%20datos%20de%20comercio%20exterior%202021-2025.pdf) · [IEPR search: Foreign Trade](https://www.estadisticas.pr.gov/en-us/search?query=Foreign%20Trade)
- [CNE: Economic Complexity report](https://grupocne.org/2025/11/14/economic-complexity-using-data-to-identify-puerto-ricos-opportunities/) · [CNE brief (PDF)](https://grupocne.org/wp-content/uploads/2025/11/2025.11-Economic-Complexity-Brief.pdf)
- [FOMB: Slowing, not sinking](https://oversightboard.pr.gov/slowing-not-sinking-what-puerto-ricos-economic-forecast-really-tells-us/) · [DDEC PRopósito (News is my Business)](https://newsismybusiness.com/ddec-unveils-economic-development-framework-for-puerto-rico/)
- Swiss prototype (link in the team's notes) · Umlage Problem (link in the team's notes) · [Pudding: Love Songs](https://pudding.cool/2024/11/love-songs/) · [Periscopic: Gun Deaths](https://guns.periscopic.com) · [PIL climate report](https://projectinfolit.org/docs/climate-study/report/) · [Guardian: Bussed Out](https://www.theguardian.com/us-news/ng-interactive/2017/dec/20/bussed-out-america-moves-homeless-people-country-study) · [Gossamer Network](https://gossamernetwork.com/)

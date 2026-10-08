# Story beats: verified facts for the storytelling

This is the **only** allowed source of historical facts for the website copy. Every event card and chapter text must trace back to a beat here (for history) or to `data/processed/facts.json` (for numbers computed from data).

- Facts were checked on 7 Oct 2026 against the source listed.
- `Status: verified` means the fact was read in that source. `Status: VERIFY` means it must be confirmed (with WebFetch or WebSearch) before use, **or dropped**. Never publish a VERIFY beat unchanged.
- "Draft card" text is a suggestion in the right tone. You may shorten or rephrase it, but you may not add facts.
- "Data hook" says how the claim becomes visible in our data. If the data does not show it, say so honestly in the card ("our data starts in 2002, so we can't see this directly").
- Badge types: `law`, `event`, `market`, `data`, `context`.

---

## Chapter C1: From cane fields to factory floors

### B01 · 1940 · context · A sugar economy
- **Fact:** In 1940, of 516,730 jobs in Puerto Rico almost half were agricultural, including 124,076 on sugarcane farms.
- **Source:** Wikipedia, "Operation Bootstrap" (secondary source): https://en.wikipedia.org/wiki/Operation_Bootstrap
- **Status:** verified (secondary)
- **Data hook:** G5 jobs chart (first bar group).
- **Draft card:** "In 1940, Puerto Rico ran on sugar. Almost half of all jobs were on the land, and 124,076 people worked on sugarcane farms alone."

### B02 · 1947-05 · law · The Industrial Incentives Act ("Operation Bootstrap")
- **Fact:** In May 1947 the Puerto Rican legislature passed the Industrial Incentives Act, which eliminated corporate taxes to attract U.S. investment. Qualifying businesses got a ten-year exemption from many taxes. The program, proposed by Luis Muñoz Marín's Popular Democratic Party, became known as Operation Bootstrap. The agency that recruited factories is today's Puerto Rico Industrial Development Company (PRIDCO).
- **Source:** Wikipedia, "Operation Bootstrap": https://en.wikipedia.org/wiki/Operation_Bootstrap
- **Status:** verified (secondary)
- **Data hook:** G5: manufacturing jobs overtake agriculture by the 1970s.
- **Draft card:** "The pitch was simple: build your factory here and pay almost no taxes. In May 1947, Puerto Rico's legislature gave qualifying businesses a ten-year exemption from many taxes. Operation Bootstrap had begun."

### B03 · 1940s–1970s · data(context) · Jobs move from fields to factories
- **Fact (thousands of jobs, by decade):** fishing & agriculture vs manufacturing: 1940s 230 vs 56; 1950s 216 vs 55; 1960s 125 vs 81; 1970s 68 vs 132.
- **Source:** Wikipedia, "Operation Bootstrap" (table): https://en.wikipedia.org/wiki/Operation_Bootstrap
- **Status:** verified (secondary). Label the chart "Source: Wikipedia, compiled from historical statistics".
- **Data hook:** G5 grouped bars. This is the only pre-2002 dataset in the story; keep it as a small, clearly labelled chart.
- **Draft card:** "In one generation the island changed jobs. In the 1940s farms employed four times as many people as factories. By the 1970s, factories employed twice as many as farms."

### B04 · 1952 → 2003 · market · The end of sugar
- **Fact:** Island sugar production peaked in 1952. Central Roig in Yabucoa ceased operations in 1998, leaving Central Coloso as the last operating sugarcane refinery. Coloso stopped in 2003. Most mills had already closed by the 1980s.
- **Source:** Wikipedia, "Central Coloso": https://en.wikipedia.org/wiki/Central_Coloso
- **Status:** verified (secondary)
- **Data hook:** check HS 1701 (cane sugar) in PR export data. If it is absent or tiny, the dot field can show "not in the data at all, because it was gone before our data starts".
- **Draft card:** "Sugar peaked in 1952. Half a century later it was gone. Central Coloso, the island's last sugar refinery, shut down in 2003."

## Chapter C2: The oil detour (Could)

### B05 · 1956 → 1982 · market · CORCO and the petrochemical dream
- **Fact:** The Commonwealth Oil Refining Company (CORCO) began operations in 1956. By 1965 it was a major producer of toluene, benzene and xylene. In 1978 it supplied 80% of Puerto Rico's petroleum products and had 2,700 employees. After the 1973 oil embargo raised the price of imported crude, it gradually closed from 1974 and finally shut down in March 1982.
- **Source:** Wikipedia, "Commonwealth Oil Refining Company": https://en.wikipedia.org/wiki/Commonwealth_Oil_Refining_Company
- **Status:** verified (secondary)
- **Data hook:** none (before 2002). Check whether HS 27xx (mineral fuels) or HS 29xx (organic chemicals) still appear in PR export data.
- **Draft card:** "For a while, Puerto Rico bet on oil. CORCO's refinery opened in 1956 and became a petrochemical giant. The 1973 oil embargo made imported crude expensive. The plant wound down from 1974 and shut in March 1982."

## Chapter C3: A tax code that built a pharma hub

### B06 · 1976 · law · Section 936
- **Fact:** The Tax Reform Act of 1976 created Section 936 of the U.S. Internal Revenue Code (the "possessions tax credit"). U.S. manufacturers could avoid federal corporate income tax on profits earned in U.S. territories, including Puerto Rico. Drugmakers led a rush of manufacturers to the island. By the early 1990s critics called it corporate welfare.
- **Sources:** CNBC (26 Sep 2017): https://www.cnbc.com/2017/09/26/heres-how-an-obscure-tax-change-sank-puerto-ricos-economy.html · CRS report RS20695: https://www.everycrsreport.com/reports/RS20695.html
- **Status:** verified
- **Data hook:** our data starts after 1976. What we can show: the **result**, an export basket dominated by pharmaceuticals (sector chart G2, concentration numbers in facts.json).
- **Draft card:** "In 1976, one section of the U.S. tax code changed what Puerto Rico makes. Under Section 936, U.S. companies paid no federal income tax on profits earned on the island. Drugmakers came first, and in large numbers."

### B07 · 1996 → 2006 · law · Repeal and a ten-year goodbye
- **Fact:** The Small Business Job Protection Act of 1996 (P.L. 104-188), signed by President Clinton, phased the credit out over 10 years. It expired completely on January 1, 2006. A modified credit lived on for a while under the new Section 30A.
- **Sources:** CRS RS20695: https://www.everycrsreport.com/reports/RS20695.html · CNBC (2017), link above
- **Status:** verified
- **Data hook:** G1 event marker at 2006. Exports **did not fall** after 2006. They peaked in 2016. This contrast is the hook for chapter C4.
- **Draft card:** "Washington called it corporate welfare. In 1996 Congress gave Section 936 a ten-year goodbye, and on 1 January 2006 the tax break was gone for good."

## Chapter C4: Fewer plants, bigger numbers

### B08 · 1995–2017 · data(research) · Plants closed, exports didn't shrink
- **Fact:** The number of pharmaceutical and medical-device establishments in Puerto Rico fell 34% between 1995 and 2017. About half of that decline is attributed to the Section 936 repeal. Employment in these establishments also fell 34%, mostly through plant closings.
- **Source:** NBER Working Paper 29107 (2021): https://nber.org/papers/w29107
- **Status:** verified
- **Data hook:** G1, where exports keep rising until the 2016 peak (facts: `iepr_peak_year`, `iepr_peak_bn`). Annotate the paradox: fewer plants, higher export value.
- **Draft card:** "Here is the puzzle. Between 1995 and 2017 a third of the pharma and medical-device plants closed. Yet export value kept climbing until 2016. Fewer factories, higher numbers. The next card explains why."

### B09 · context · Why value is not the same as jobs (transfer pricing)
- **Fact:** "Puerto Rico's economic statistics are known to be distorted by income shifting, transfer pricing and other distortions primarily stemming from tax accounting strategies", and in pharmaceutical products these distortions are amplified (CNE, 2025).
- **Source:** CNE brief (Nov 2025): https://grupocne.org/wp-content/uploads/2025/11/2025.11-Economic-Complexity-Brief.pdf
- **Status:** verified
- **Data hook:** "About the Data" plus a "Data note" badge on every pharma chart.
- **Draft card:** "A warning label for every chart that follows. Multinationals can book profits where taxes are low, and the price they put on a shipment of medicine can reflect accounting as much as manufacturing. A big export number doesn't necessarily mean big local production."

### B10 · 2004 → 2017 · context · People left too (optional)
- **Fact:** Puerto Rico's population fell from a peak of 3.8 million in 2004 to about 3.4 million (2017), a decline of nearly 11%.
- **Source:** CNBC (2017), link above.
- **Status:** verified
- **Data hook:** none in our data. Context card only.

## Chapter C5: What vanished, what stayed

### B11 · 1962 → 2012 · market · The last tuna cannery in Mayagüez
- **Fact:** Bumble Bee opened its Mayagüez tuna cannery in 1962. It employed about 325 people at its height. In October 2011 it cut 120 jobs, citing overseas competition with lower labor costs. It closed about 50 years after opening, leaving about 260 people jobless. Western Puerto Rico was once a major tuna-packing hub.
- **Source:** News is my Business: https://newsismybusiness.com/es/bumble-bee-closing-mayaguez-plant-after-40-years-leaving-200-jobless
- **Status:** verified 7 Oct 2026 (was VERIFY): News is my Business article dated 1 May 2012 reports the plant closing, effective 30 June (2012), leaving about 260 jobless; in October 2011 it had cut 120 jobs; about 325 employed at its height.
- **Data hook:** HS 1604 (prepared or preserved fish). Check its trajectory in the data. Only call it "disappeared" if the data says so.
- **Draft card:** "The west coast used to smell of tuna. Bumble Bee's Mayagüez cannery opened in 1962 and closed about half a century later, unable to compete with cheaper overseas plants."

### B12 · since 1917 · law/market · Rum: the export that never left
- **Fact:** The U.S. federal excise tax on rum is $13.50 per proof gallon. Through 2011, $13.25 per proof gallon of rum imported into the U.S. was "covered over" (transferred) to Puerto Rico and the U.S. Virgin Islands. The arrangement dates back to 1917 for Puerto Rico. In FY2011 Puerto Rico received about $449.1 million, and about $5.8 billion since 1994. The law sets no restriction on how Puerto Rico uses the money.
- **Source:** CRS R41028 (2012 version): https://www.everycrsreport.com/reports/R41028.html
- **Status:** verified (figures are as of 2011/2012; say so)
- **Data hook:** HS 2208 (spirits). PCI −0.52 (rank 913 of 1,246, 2024; recompute). Check how much rum shows up in *foreign* exports. Most rum probably goes to the U.S. mainland and is therefore invisible in Census foreign data, which ties into chapter C9.
- **Draft card:** "Rum is the opposite of a high-tech story: a simple product by complexity scores, but one that never left. A U.S. tax rule dating back to 1917 sends most of the federal rum excise tax back to the island's treasury: about $449 million in 2011 alone."

## Chapter C6: Debt, a hurricane and a new tax map

### B13 · 2016-06-30 · law · PROMESA
- **Fact:** The Puerto Rico Oversight, Management, and Economic Stability Act (PROMESA) was signed by President Obama on June 30, 2016. It created the Financial Oversight and Management Board, which Puerto Ricans call "la junta". On May 3, 2017 the government filed for a bankruptcy-like restructuring under Title III.
- **Source:** Wikipedia, "PROMESA": https://en.wikipedia.org/wiki/PROMESA
- **Status:** verified (secondary)
- **Data hook:** G1 marker. Exports peak in the same year (2016). Don't imply a causal link.
- **Draft card:** "In 2016, the year exports peaked, the island's government was out of money. Congress passed PROMESA and put an oversight board, la junta, in charge of the budget."

### B14 · 2017-09-20 · event · Hurricane Maria
- **Fact:** Puerto Rico has more than 100 drug and medical-device manufacturers, and the storm damaged many of them. According to the FDA, the island produces about $40 billion in pharmaceuticals for the U.S. market, "more than any other state or territory". Baxter's three plants shut temporarily. Baxter makes most of the U.S. market's IV "minibags" there, and it limited hospitals to 50% of their usual orders. The FDA allowed imports from Baxter plants in Ireland, Australia, Canada, Mexico and England.
- **Source:** NPR (15 Nov 2017): https://www.npr.org/sections/health-shots/2017/11/15/564203110/hurricane-damage-to-manufacturers-in-puerto-rico-affects-mainland-hospitals-too
- **Status:** verified. Landfall date verified 7 Oct 2026 (was VERIFY): Wikipedia "Hurricane Maria" — landfall near Yabucoa on Wednesday 20 September 2017, high-end Category 4: https://en.wikipedia.org/wiki/Hurricane_Maria
- **Data hook:** G1 monthly view, Sep 2017 to Mar 2018. Describe what the monthly data actually shows. If there is no visible dip, say "the annual numbers barely flinched, but hospitals on the mainland felt it".
- **Draft card:** "When Maria hit, U.S. hospitals felt it within weeks. Baxter's Puerto Rico plants make most of the small IV bags American hospitals use. With the plants on generators, orders were rationed to half."

### B15 · 2017-12 · law · The 2017 tax reform makes Puerto Rico "foreign"
- **Fact:** Under the 2017 Tax Cuts and Jobs Act, Puerto Rico is treated as a foreign jurisdiction for U.S. tax purposes. That exposes U.S. companies' Puerto Rican subsidiaries to the new GILTI tax. Before the Act, such income faced a 4% Puerto Rican tax, with U.S. tax due only on distribution. The island now competes with Ireland and Singapore rather than with U.S. states. Amgen chose Rhode Island for a $165 million plant, citing the lower effective tax rate.
- **Source:** The American Prospect (28 Jun 2018): https://prospect.org/2018/06/28/tax-cut-sacks-puerto-rico/
- **Status:** verified. Signing date verified 7 Oct 2026 (was VERIFY): Wikipedia "Tax Cuts and Jobs Act of 2017" — signed 22 December 2017: https://en.wikipedia.org/wiki/Tax_Cuts_and_Jobs_Act_of_2017
- **Data hook:** peer comparison (Ireland, Singapore) in the explorer and chapter C10. No causal claim from the export line.
- **Draft card:** "In December 2017, a U.S. tax reform quietly reclassified Puerto Rico. For tax purposes it now counts as foreign, putting the island in direct competition with Ireland and Singapore."

### B16 · 2019 / 2022 · law · Puerto Rico rewrites its own incentives
- **Fact:** Act 60-2019 (the Puerto Rico Incentives Code) consolidated earlier incentive laws such as Act 73-2008 and Act 135-1997. Act 52-2022 (enacted 30 June 2022) lets companies choose a 10.5% tax on industrial development income instead of the 4% excise tax on foreign corporations, because new U.S. foreign-tax-credit rules no longer considered that excise tax creditable. The rate becomes 15% if the U.S. applies a rate of at least 15% to the income of foreign subsidiaries.
- **Source:** EY Global Tax News (8 Jul 2022): https://globaltaxnews.ey.com/news/2022-5643-puerto-rico-enacts-legislation-allowing-companies-to-replace-4-percent-excise-tax-on-foreign-corporations-with-new-possibly-creditable-tax-on-industrial-development-income
- **Status:** verified
- **Data hook:** none direct. Context card. Say plainly that the data can't show the effect of a tax change.
- **Draft card:** "Tax rules keep moving the board. In 2022 Puerto Rico let manufacturers swap a 4% excise tax for a 10.5% income tax that U.S. rules recognise. It's a technical change that matters to the companies behind most of the export value."

## Chapter C7: The vaccine economy (Should)

### B17 · 2003 → 2024 · data · Biologics become the complex products
- **Fact (recompute in pipeline):**
  - Atlas PCI of HS 3002 (serums and vaccines) rose from 0.46 (2003) to 1.28 (2024), rank 65 of 1,246.
  - World exports of 3002 grew from $18.5B to $324.6B (×17.5).
  - Packaged medicaments (3004) have a PCI of 0.43 (2024), rank 497 of 1,246.
- **Source:** Atlas of Economic Complexity API (Harvard Growth Lab), queried 7 Oct 2026; values go in `facts.json`.
- **Status:** verified on 7 Oct 2026. The pipeline must reproduce these within ±0.02 PCI and ±2% value, or explain why not.
- **Data hook:** G8 PCI scatter, plus 3002 vs 3004 indexed lines (PR vs world).

### B18 · 2023 · data(research) · How concentrated the basket is
- **Fact:**
  - Pharmaceutical and chemical products are about 83% of PR exports.
  - Three product categories accounted for over 75% of exports in 2023.
  - Insulin has a 20.7% world market share, and adrenal cortical hormones 14.9%.
  - Only about ten products show RCA > 1 with substantial volumes.
- **Source:** CNE brief (Nov 2025): https://grupocne.org/wp-content/uploads/2025/11/2025.11-Economic-Complexity-Brief.pdf
- **Status:** verified. CNE doesn't say whether shipments to the U.S. mainland are included, so cite it as "CNE estimate".
- **Data hook:** concentration (top-3 share, HHI) from our data. Our numbers will differ because we use foreign-only product data, so explain the difference in one sentence.

## Chapter C8: Tariffs and the reshoring rush

### B19 · 2025-09-25 · law · A 100% tariff on branded medicines
- **Fact:** On 25 Sep 2025 President Trump announced a 100% tariff on branded or patented pharmaceutical products starting 1 Oct 2025, unless the company "IS BUILDING their Pharmaceutical Manufacturing Plant in America". The legal basis is Section 232 of the Trade Expansion Act.
- **Source:** Accounting Today / Bloomberg (26 Sep 2025): https://www.accountingtoday.com/articles/trump-plans-new-tariff-push-with-100-rate-on-patented-drugs
- **Status:** verified. Interpretation (label it as such): Puerto Rico is inside U.S. customs territory, so medicine made there isn't "imported" into the U.S.
- **Data hook:** G1 monthly 2024–2026. Describe the months honestly, without claiming the tariff caused any spike.
- **Draft card:** "In September 2025 the U.S. announced a 100% tariff on imported branded medicines, unless the company was building a plant in America. Puerto Rico counts as America."

### B20 · 2025-10-29 · market · Reshoring money arrives
- **Fact:** On 29 Oct 2025 Eli Lilly committed $1.2 billion to expand and modernise its Puerto Rico plants, described as one of the largest private investments in the island's history. Puerto Rico's Economic Development Secretary said companies had committed about $2.1 billion and 4,000 jobs over the previous 10 months.
- **Source:** Bloomberg Government (29 Oct 2025): https://news.bgov.com/health-law-and-business/eli-lilly-vows-1-2-billion-for-puerto-rico-in-reshoring-boom
- **Status:** verified
- **Data hook:** timeline marker. Future effects aren't in the data yet, so say so.

### B21 · 2026-02-10 · context · "Slowing, not sinking"
- **Fact:** At the Oversight Board's 2026 Economic Forecast Symposium (10 Feb 2026), analysts expected flat or slightly positive growth and no recession. Manufacturing and professional services, the sectors employing the most people, were described as "completely flat".
- **Source:** FOMB: https://oversightboard.pr.gov/slowing-not-sinking-what-puerto-ricos-economic-forecast-really-tells-us/
- **Status:** verified

## Chapter C9: The invisible three quarters

### B22 · 2025 · data · Most of what leaves the island is not an "export" in world data
- **Fact (recompute):**
  - Census foreign exports from Puerto Rico in 2025: $14,702.4 million (origin of movement).
  - PR Institute of Statistics (IEPR) total exports, including shipments to the U.S. mainland: about $62.5 billion.
  - Foreign share ≈ 23.5%. Treat this as approximate, because the two sources may differ in method.
- **Sources:** Census exh2s_2512: https://www.census.gov/foreign-trade/statistics/state/origin_movement/exh2s_2512.pdf · IEPR Exhibit 1: http://apps.estadisticas.pr/iepr/Publicaciones/Proyectosespeciales/ComercioExterno/Resumen.aspx
- **Status:** verified on 7 Oct 2026
- **Data hook:** G6 waffle (100 squares).

### B25 · 1920 · law · The Jones Act and the route to the mainland
- **Fact:** Section 27 of the Merchant Marine Act of 1920 (the "Jones Act") requires that maritime transport of cargo between points in the United States be carried by vessels that are (1) owned by U.S. citizens and registered in the United States, (2) built in the United States, and (3) operated with predominantly U.S.-citizen crews. It applies to Puerto Rico. Cargo moving between Puerto Rico and foreign destinations is carried by numerous foreign-flag vessels. GAO said the effects of changing the Act for Puerto Rico are highly uncertain and made no recommendations.
- **Source:** GAO-13-260, "Puerto Rico: Characteristics of the Island's Maritime Trade and Potential Effects of Modifying the Jones Act" (March 2013): https://www.gao.gov/products/gao-13-260
- **Status:** verified 8 Oct 2026 (GAO product page; was in the "Do NOT use unless verified" list). Use only the rule and the foreign-flag fact; do not repeat shippers' claims about freight rates (GAO found no data to verify them).
- **Data hook:** none. It explains why the route to the mainland is different from the route abroad; the data cannot show its effect.
- **Draft card:** "Goods that sail between Puerto Rico and the mainland fall under the Jones Act of 1920: ships must be U.S.-built, U.S.-owned and mostly U.S.-crewed. Cargo to foreign ports can travel on foreign-flag ships."

## Chapter C11: Next door in the Product Space

### B23 · 2022 · law/policy · The government's own priority list
- **Fact:** DDEC's PRopósito framework (2022) has five pillars. Its "Integration" pillar names focus sectors: bioscience, aerospace, agro-industry, tourism, IT, local businesses and emerging sectors.
- **Source:** News is my Business: https://newsismybusiness.com/ddec-unveils-economic-development-framework-for-puerto-rico/
- **Status:** verified
- **Data hook:** optional highlight in G9 of HS products that *we* map to these sectors (label it "our mapping, for illustration"). Tourism and IT are services and are not in goods data, so say so.

### B24 · data · Product Space caveats
- **Fact:**
  - The Atlas Product Space layout covers 865 of 1,243 goods.
  - The links file holds only the top 3–5 related products per product (4,316 links).
  - "Related" means often exported by the same countries.
  - Packaged medicaments' neighbours include dairy machinery and printed matter, because almost every kind of economy exports medicine.
- **Source:** Atlas Dataverse doi:10.7910/DVN/FCDZBN (CC0): https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/FCDZBN
- **Status:** verified on 7 Oct 2026

---

## Do NOT use unless verified first (drop if you can't verify)
- **Jones Act (Merchant Marine Act of 1920):** now verified with a GAO report and used as beat B25. (Kept here as a reminder: use only what GAO states.)
- **Microsoft anecdote:** under Section 936, Microsoft counted software copied onto discs in PR as island profit while employing fewer than 200 workers. This comes from Wikipedia "Manufacturing in Puerto Rico" (secondary). Only use it after finding the original source.
- **"Largest U.S. exporter of medical supplies":** unverified. Don't use it.
- **"Medicine cabinet of the U.S.":** a common nickname, not a fact. It's fine as a chapter metaphor, but never present it as a statistic.

## Out of scope for the prototype
- The forced-sterilisation history and the political-status debate. They are important, but they are not export history, and a short card cannot treat them properly.

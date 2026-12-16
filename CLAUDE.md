# Project: Interactive Map of the Economy of the English Colonies in North America (1600s)

## Goal
Build an interactive web map of the economy of the English colonies in North America during the 1600s.
Thesis / main takeaway: Native Americans were central economic actors (farmers, traders, middlemen, producers of wampum and furs), not a backdrop to colonization, and many economic patterns from this era still shape North America today.
Audience: my professor. It must be clear, accurate, and easy to use without instructions.

## Tech stack (do not change without asking)
- Static site: plain HTML, CSS, and JavaScript. No build step, no frameworks, no backend.
- Map library: Leaflet 1.9.4 (loaded via CDN).
- Data is hand-built GeoJSON in `data/`, one file per layer. Every feature carries its own sources.
- Must work when hosted on GitHub Pages (static files only).

## Folder structure
```
/index.html          main page
/css/style.css       styles
/js/map.js           map logic
/data/               one GeoJSON file per layer
/CLAUDE.md           these instructions
```

## Sources
Bibliography (primary): Bradford, Of Plymouth Plantation (ed. Morison, 1952); Navigation Act of 1660 (12 Car. II, c. 18; official title "An Act for the Encourageing and increasing of Shipping and Navigation"; "An Act for the Encouragement of Trade" is the separate 1663 act, 15 Car. II, c. 7. Enumerated goods are in sec. XVIII, verified against the text on legislation.gov.uk); Jameson, ed., Narratives of New Netherland, 1609–1664 (1909; added 2026-12-16 for the Mahican card); Lawson, A New Voyage to Carolina (London, 1709; added 2026-12-16 for the Catawba card); Shurtleff, ed., Records of the Massachusetts Bay, vol. 1 (1853); John Smith, Generall Historie (1624); Thwaites, ed., Jesuit Relations; Roger Williams, A Key into the Language of America (London, 1643; added 2026-12-16 for the Narragansett card).
Bibliography (secondary): Carlos & Lewis, Commerce by a Frozen Sea; Gallay, The Indian Slave Trade (2002); Mancall, Hakluyt's Promise; Richter, Facing East from Indian Country; Rushforth, Bonds of Alliance; Walsh, Motives of Honor, Pleasure, and Profit.
Bibliography (reference works): Handbook of North American Indians (Smithsonian), vol. 14 (Southeast) and vol. 15 (Northeast); Historical Statistics of the United States (colonial chapter); SlaveVoyages.org.
Bibliography (government and tribal records, for "Legacy today" modern facts only; each verified against the actual document 2026-12-15): BIA list of federally recognized tribes, Federal Register 91 FR 4102 (Jan. 30, 2026); H. Con. Res. 331 (1988), 102 Stat. 4932; Maryland Executive Orders 01.01.2012.01 and .02; Library of Virginia, "We're Still Here"; Virginia Tobacco Board Annual Report FY 2024–2025; Maryland Manual, Historic St. Mary's City Commission; USDA National Agricultural Library, "The Three Sisters" (Marsh); Crown-Indigenous Relations Canada news release (May 16, 2024); NC DNCR Highway Historical Marker G-35 (Trading Path); National Park Service, "Mohawk Trail"; Finlay, "Thomas Hooker," Connecticut Humanities (2021).
- Modern "Legacy today" facts need an official government or tribal record, checked against the actual document. If a claim can't be confirmed, cut it.
- All of the above are approved by the user (2026-12-15). Use them freely, and cite them per feature.
- Add Historical Statistics and SlaveVoyages.org to the Sources tab only once a layer actually cites them.
- RULE: Every source cited anywhere on the map must be in this bibliography AND in the Sources tab. If a new source is needed, add it to both.
- RULE: Use only facts from very dependable sources (scholarly books, primary documents, official government/tribal records). Each fact's cited source must actually be able to contain it (e.g., a 1978 book can't support a 2012 event).
- Jesuit Relations, Rushforth, and Carlos & Lewis cover New France / Hudson Bay: use them for comparison, clearly labeled as outside the English colonies.
- Carlos & Lewis is 18th century: method model only, not evidence for the 1600s.

## Planned layers (build in this order)
1. Native nations (approximate homelands c. 1600–1650)
2. Native crops and farming knowledge
3. Fur trade and wampum
4. Native trails that became roads
5. Colonial regional economies (incl. Navigation Act enumerated goods)
(Dropped for now: "Then vs. Now" toggle / land-loss layer.)

## Features wanted
- Layer toggles in a sidebar
- Hover labels and click popups: what happened in the 1600s + legacy today + sources
- Legend that updates with active layers
- Sidebar text explaining each layer and why it matters
- Source citations in a "Sources" tab in the sidebar (sidebar has two tabs: Home and Sources)
- Works on desktop and mobile

## Rules
- Build one layer at a time. Get it working end to end before starting the next.
- Keep all file paths relative (no absolute paths, no `localhost`).
- Never invent data. If a fact or source is missing, say so and ask. Mark locations/figures as "approximate" or "estimated" where true.
- Native homelands are shown as soft approximate areas, never hard borders.
- Handle missing fields explicitly ("No data").
- Colorblind-friendly colors (Okabe–Ito palette).
- Comment the code clearly; I'm learning as I go.
- Don't rewrite working code unless asked. Small, targeted edits.

## How to work with me
- Before big changes, give a short plan and wait for approval.
- After each change: what changed, which files, what to check in the browser.
- I preview with VS Code Live Server (the map loads data with fetch, so opening index.html directly as a file won't work).
- Keep explanations short and direct.

## Deployment
- GitHub Pages from main branch, `index.html` at repo root.
- Before deploying, check: all data loads, no console errors, relative paths work, sources cited, works in incognito.

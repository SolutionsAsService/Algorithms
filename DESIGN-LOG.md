# DESIGN-LOG: Algorithm Atlas

DADA run, 2026-12-29. Brief: `design/master-prompt.mdx`. This file holds the five required artifacts. Grades are never recorded here.

## 1. Traversal Plan

**Brief, one sentence.** Build the interactive algorithm, mathematics and cryptography laboratory the master prompt describes, as a static site for `https://algorithms.shadw.app`, with every demonstration working.

**Mode: Adaptive.** The site serves learners and the brief names approachability ("beginner friendly, expert deep"). Governing criterion: MAYA. Advanced pole: a site whose first screen is computed from its own engines, with the code shown being the code that runs. Acceptable pole: a conventional three-column reference layout that anyone who has used documentation can read.
**Run type: Full** (empty repository; new site). **Cost: lean.** Bound: none stated by the person ("build algorithms site").

**Tooling inventory.** Graph/diagram renderer: none available beyond Mermaid text in this log. Task tool: not used (a checklist below). Sub-agents: used for the panel, one per seat, launched three at a time, verdicts filed to a panel directory. Measurement: Playwright (Chromium) with axe-core, driven by scripts written for this run; `scripts/verify.mts` for engine correctness. `pick_panel.py` was run; its output is overridden below.

**Seed (labels copied from `references/anchor-graph.md`).**
- Stance: Designing Design (Kenya Hara)
- Rules: Grid Systems in Graphic Design (Josef Müller-Brockmann); WCAG 2.2 Contrast and Perceivability (W3C)
- Breaker: Making and Breaking the Grid (Timothy Samara)
- Counterpoint by dotted edge: `samBreak -.->|loosens| mb`, i.e. Making and Breaking the Grid loosens Grid Systems in Graphic Design.
- The graph has no direct edge between the Stance and these Rules; they were chosen together as one seed (restraint, a hard grid, a measurable floor).

```mermaid
graph LR
  hara["Designing Design (Kenya Hara)"]:::visited
  mb["Grid Systems in Graphic Design (Josef Müller-Brockmann)"]:::visited
  wcag["WCAG 2.2 Contrast and Perceivability (W3C)"]:::visited
  samBreak["Making and Breaking the Grid (Timothy Samara)"]:::visited
  samBreak -.->|loosens| mb
  classDef visited stroke:#22d3ee,stroke-width:3px
```

**Panel (overrides `pick_panel.py`, which proposed eight seats: Debord, Shklovsky, Holmes, Mace, Cairo, Tufte, Krug, Tanizaki).** Five seats for lean cost, each one agent, briefed from `seats/<id>.md`: Provocateur (Debord), Inclusion (Mace), Evidence (Cairo), Usability (Krug), Formalist (Arnheim). Reasons: Adaptive needs Provocateur and Inclusion plus three others; Cairo is the measurement and claims seat for a site that makes factual claims about cryptography; Krug runs the five-second and legibility probes; Arnheim judges the landing as one composed figure. Tufte was dropped because the site is a tool more than a data graphic. Dotted pair: Debord and Krug. Model: sonnet-class for every seat (not tried smaller; the seats must read screenshots). Rotation seat omitted for cost.

**Palette source (derived from the topic).** The brief fixes the colours (charcoal, electric cyan, violet, green, amber, red); this run honours them as the dark palette, adds pink for post-quantum so each of four categories has its own hue, and adds a light palette that follows `prefers-color-scheme`. Values and measurements are in Decision Record M3.

**Pages (multi-page).** Home; All algorithms; six category pages; 13 algorithm pages; Mathematics laboratory; Complexity explorer; Compare; About. 27 static pages.

**Initial Frontier.**

| Candidate | Reached via | From anchor | Status |
|---|---|---|---|
| M1 Engines and verification | Rule: measurable floor | WCAG 2.2 (accuracy before looks) | TAKEN |
| M2 Data-driven page template | Rule: grid | Grid Systems in Graphic Design | TAKEN |
| M3 Palette, two modes | Rule | WCAG 2.2 Contrast and Perceivability | TAKEN |
| M4 Landing poster computed from the engines | Breaker | Making and Breaking the Grid | TAKEN (BREAK) |
| M5 Laboratories | Stance | Designing Design | TAKEN |
| M6 Shell and navigation | Rule | Grid Systems in Graphic Design | TAKEN |
| M7 Shadw and Vercel packaging with a checked build | Rule | WCAG 2.2 (a checked guarantee) | TAKEN |
| Ambition push (S4) | Breaker | Making and Breaking the Grid | OPEN (after panel) |

Checklist: [x] M1 [x] M2 [x] M3 [x] M4 [x] M5 [x] M6 [x] M7 [x] R1 panel [ ] resolutions [ ] S4 [ ] R2 [ ] 2g re-measure [ ] commit and push.

## 2. Decision Records

### Move M1: Engines and verification (KEEP-THE-RULE)
Depends on: none
Anchors: Stance Designing Design (Kenya Hara) | Rule WCAG 2.2 Contrast and Perceivability (W3C) | Breaker Making and Breaking the Grid (Timothy Samara) | Counterpoint Making and Breaking the Grid (dotted edge from Grid Systems in Graphic Design)
Intent: every algorithm exists once, in TypeScript under `src/engines/`, and is checked against known answers before anything is drawn.
Formal argument: claim: a reference site is only as good as its worst wrong answer. Ground: brief §17 forbids invented equations and requires cryptography verified against specifications. Warrant: Hara's restraint says the page should show the thing itself, not a picture of it; Müller-Brockmann's discipline says the same rule applies to every page. Result: 488 checks including the FIPS 197 Appendix B and C vectors, the textbook RSA example, and brute-force comparison.
Alternatives rejected: (1) write demos inline per page, rejected because two copies drift; (2) fetch an npm package for AES and RSA, rejected because the lab must show the steps and the page must show the code that runs.
Consequence: engines use erasable TypeScript so Node can run them untranspiled; the build is slower; changing an engine means changing a check.
Fence: the rule "show real code" exists so a reader can trust it; the code is not constant-time and the pages say so.
Frontier effect: opens the code-region extraction (pages show the running source) and the build-time figures.
Advanced pole: the code on the page is extracted from the file the lab runs. Acceptable pole: it still looks like an ordinary code block.

### Move M2: Data-driven page template (KEEP-THE-RULE)
Depends on: M1
Anchors: Stance Designing Design (Kenya Hara) | Rule Grid Systems in Graphic Design (Josef Müller-Brockmann) | Breaker Making and Breaking the Grid (Timothy Samara) | Counterpoint Making and Breaking the Grid (dotted edge from Grid Systems in Graphic Design)
Intent: one `Algorithm` object per topic renders overview, mathematics, steps, demonstration, pseudocode, code, complexity, applications, limitations, related and references in a fixed order.
Formal argument: claim: thirteen pages built the same way are easier to learn and to keep correct than thirteen hand-built ones. Ground: brief §9 and §24 ask for a reusable schema. Warrant: a strict grid makes the variation (the mathematics) the only thing that changes.
Alternatives rejected: (1) MDX per page, rejected because the verify step cannot check prose; (2) a CMS, rejected as unneeded.
Consequence: every page carries every section, so a page cannot omit its limitations; a topic that does not fit the shape (a proof) would need a new section type.
Fence: a uniform template can bury a topic that deserves its own form; the laboratory slot is where each page differs.
Frontier effect: opens the right-hand contents column and the "Jump to a section" control for narrow screens.
Advanced pole: pages cannot be written without references and limitations. Acceptable pole: the layout is the familiar three columns.

### Move M3: Palette, dark and light (KEEP-THE-RULE)
Depends on: none
Anchors: Stance Designing Design (Kenya Hara) | Rule WCAG 2.2 Contrast and Perceivability (W3C) | Rule Grid Systems in Graphic Design (Josef Müller-Brockmann) | Breaker Making and Breaking the Grid (Timothy Samara) | Counterpoint Making and Breaking the Grid (dotted edge from Grid Systems in Graphic Design)
Intent: four categories, four hues, plus one warning and one error colour, in two modes, never carrying meaning alone.
Formal argument: claim: the brief's palette is right for the subject and is kept; it is extended, not replaced. Ground: CIE76 ΔE and WCAG contrast computed (`scratchpad/alg/pal.py`). Dark: cyan #22d3ee algorithms, green #4ade80 mathematics, violet #a78bfa cryptography, pink #f472b6 post-quantum, amber #fbbf24, red #f87171 on #0d1015, #141922, #1b222d. Light: #0e7490, #166534, #6d28d9, #be185d, #854d0e, #b91c1c on #f5f7fa, #ffffff, #edf1f6.
Measured: category ΔE minimum 45.9 (dark, violet/pink) and 48.5 (light, cyan/green); with amber and red 37.9 (dark) and 37.5 (light), both pink/red. Every hue at least 5.78:1 (dark) and 4.72:1 (light) on every ground. Axe-core reports no contrast failure on 17 pages in both modes.
Alternatives rejected: (1) a topic palette from outside the brief, rejected because the brief fixes colours and the owner asked for the prompt to be followed; (2) one hue for everything with shapes, rejected as less scannable.
Consequence: light-mode amber had to move from #92400e (ΔE 27.4 to red) to #854d0e (40.3).
Fence: the "one palette per topic" rule exists to stop house styles; here the brief is the house style and is recorded as such.
Frontier effect: category colour appears in the sidebar dots, tabs, tiles and lab top borders.
Advanced pole: hues checked by number in both modes. Acceptable pole: the cyan-on-charcoal look of a developer tool.

### Move M4: Landing poster computed from the engines (BREAK)
Depends on: M1, M3
Anchors: Stance Designing Design (Kenya Hara) | Rule Grid Systems in Graphic Design (Josef Müller-Brockmann) | Breaker Making and Breaking the Grid (Timothy Samara) | Counterpoint Making and Breaking the Grid (dotted edge from Grid Systems in Graphic Design)
Intent: the first screen is six tiles on one hard grid, one per topic of the site, each with a figure computed at build time and a glyph drawn from real engine output, instead of a headline, a paragraph and a button.
Formal argument: claim: the most honest first screen for a computing site is a piece of computing. Ground: the First screen rule asks for one composed graphic that summarises every topic. Warrant: Samara's breaking of the grid: the ruled grid is kept, but its cells hold unequal, live content (bars, a graph, a prime grid, a state matrix, a noise strip, curves).
Alternatives rejected: (1) a hero illustration of an abstract network, rejected as decoration that carries no fact; (2) six equal cards of text, rejected as a list, not a graphic.
Consequence: the poster fixes six topics; a seventh needs a new tile; the figures must be re-derived at every build (they are).
Fence: the usual hero exists to say who the site is for and what to do; the one-line promise and a search box sit directly below.
Frontier effect: opens the five-second and legibility probes.
Advanced pole: every figure on the first screen is computed, none typed. Acceptable pole: tiles are links with titles, as on any portal.
Measured: poster bottom edge 641 px at 1280×800 and 621 px at 375×812; no sideways scroll.

### Move M5: Laboratories (KEEP-THE-RULE)
Depends on: M1, M2
Anchors: Stance Designing Design (Kenya Hara) | Rule WCAG 2.2 Contrast and Perceivability (W3C) | Breaker Making and Breaking the Grid (Timothy Samara) | Counterpoint Making and Breaking the Grid (dotted edge from Grid Systems in Graphic Design)
Intent: every page has a laboratory that works: sorting (eight sorts, step and replay, compare), binary search, graphs with editable weights, number theory, sieve, RSA, AES, a toy lattice scheme, an equation editor, a modular calculator, a complexity plot and a comparison tool.
Formal argument: claim: the brief's release rule is "every demo must actually work". Ground: a Playwright probe of 75 assertions drives each lab and checks real results (for example AES against FIPS 197 C.1, C.2, C.3 inside the UI). Warrant: a measurable floor, not an impression.
Alternatives rejected: (1) canned animations, rejected because the reader cannot change them; (2) a plotting library, rejected for bundle size and because hand-drawn SVG could carry a table equivalent.
Consequence: bad input shows a sentence, never a crash; the probe found and fixed a crash when the algorithm changed mid-run.
Fence: the equation editor is typed text, not MathLive; typesetting is read-only.
Frontier effect: opens accessibility sweeps of every lab state.

### Move M6: Shell and navigation (KEEP-THE-RULE)
Depends on: M2, M3
Anchors: Stance Designing Design (Kenya Hara) | Rule Grid Systems in Graphic Design (Josef Müller-Brockmann) | Rule WCAG 2.2 Contrast and Perceivability (W3C) | Breaker Making and Breaking the Grid (Timothy Samara) | Counterpoint Making and Breaking the Grid (dotted edge from Grid Systems in Graphic Design)
Intent: a top bar with the seven destinations, a sidebar with search and categories, a contents column on algorithm pages, a "Menu" button below 1000 px.
Formal argument: claim: the brief's three columns are right for reference reading. Warrant: a fixed grid and a visible current-page marker (colour plus underline or bar).
Alternatives rejected: (1) top bar only, rejected because 13 pages need a tree; (2) sidebar only, rejected because the labs would be buried.
Consequence: top bar and sidebar overlap in function (flagged for the panel as a possible Krug objection).
Fence: redundancy exists here so a phone has one control and a desktop has two routes.
Frontier effect: opens the "Jump to a section" control (added after a measured defect: the phone page opened on the contents list).

### Move M7: Shadw and Vercel packaging, checked by the build (KEEP-THE-RULE)
Depends on: none
Anchors: Stance Designing Design (Kenya Hara) | Rule WCAG 2.2 Contrast and Perceivability (W3C) | Breaker Making and Breaking the Grid (Timothy Samara) | Counterpoint Making and Breaking the Grid (dotted edge from Grid Systems in Graphic Design)
Intent: the site is committed pre-built and the host never builds; `scripts/finish-site.mjs` writes `vercel.json`, `site/vercel.json`, `fluid.json`, the root redirect and a root-anchored `.vercelignore`, then fails the build if they disagree, `og:image` is not absolute on `https://algorithms.shadw.app`, or any of 1,295 internal links or anchors has no target.
Alternatives rejected: (1) a host-run Next build, rejected because Shadw runs repository commands directly with no install step; (2) trusting the files by eye, rejected because earlier sites shipped without `fluid.json`.
Consequence: the build can fail late; static export puts files under `_next/`, so `.nojekyll` is written for hosts that skip underscore folders.
Fence: the fixed `fluid.json` route shape exists because the host reads it strictly.

## 3. Panel Reports

### Panel, WHOLE, round R1 (artifact examined: the built site served locally, 9 screenshots, `panel/evidence.md`; source for Cairo)
Lean: five seats, one agent each, sonnet-class, at most 200 words, verdicts filed to a panel directory, launched three then two. All five filed. Dotted pair: Debord and Krug.

| Critic | Anchor used | Observed in the work | Verdict | Requested change |
|---|---|---|---|---|
| Critic: Provocateur (Debord) | The Society of the Spectacle, theses 1 and 24 | A count of checks shown as a badge beside a borrowed standard; the ML-KEM size typed from memory printed as fact; the hero listing toy cryptography beside real; the largest number wrapping | OBJECT | Name what the checks cover; label the unverified tile; say "toy" in the hero; fix the wrap; caption or drop decorative glyphs |
| Critic: Usability (Krug) | Don't Make Me Think | Five-second test passes at both sizes; tiles do not look clickable; captions vanish at 375 so figures are bare; top bar and sidebar duplicate each other; search is only in the sidebar | OBJECT | Open affordance; a caption per tile on phone; remove the duplicate navigation; search in the header |
| Critic: Evidence (Cairo) | How Charts Lie | All six poster figures match the built page and come from `figures.ts`; "1,995 vs 310" is one seeded array; the pink strip is toy noise next to the real 1,184 B; the "age of the universe" threshold fires 14 times early; RSA-2048 retirement years merge two dates | OBJECT | Say "one random array"; label the toy; fix the threshold; state deprecate and disallow separately |
| Critic: Inclusion (Mace) | The Principles of Universal Design | Focus ring visible in both modes; sorting-bar and graph-node states differ by fill only; charts have no values as text; no forced-colors rule; first screen assumes the maths | OBJECT | A second channel plus text for states; a table for the current frame; a forced-colors rule; a plain sentence per tile |
| Critic: Formalist (Arnheim) | Art and Visual Perception | Six equal boxes in a 3×2 grid with no dominant mass; the eye enters at the heading and the bars and is not carried on; the bottom-right figure wraps; hue only labels | OBJECT | One dominant tile; align the glyphs; shorten the figure; let hue group the tiles; scale the lab counters by importance |

Statements of meaning, artist questions and opinions were not run as separate steps (lean, one-shot seats); every seat gave anchor, observation, findings and a requested change.
Andon pulled: none.

#### Resolutions, round R1

| Finding | Resolution |
|---|---|
| Debord: "488 checks" badge | ADAPT: the line now says the checks are against known answers, includes the FIPS 197 vectors and stops the build on a failure; the count still comes from the run. It does not say how much code is covered, and does not claim to. |
| Debord + Cairo: 1,184 B beside toy noise | ADAPT: the tile line says the strip is the noise of a toy scheme (n = 16) and not ML-KEM. On phone it reads "strip is toy noise". The About page still states the sizes were typed from memory and unchecked. |
| Debord: hero oversells | ADAPT: the lede says the cryptography labs use small numbers and a toy scheme and that none of it protects anything. On a phone that sentence is hidden to keep the first screen complete; the Cryptography tile and the page cautions still say it. This is a known gap. |
| Debord + Arnheim: "10³ ⁰" wraps | ADAPT: the figure is one line (`white-space: nowrap`), exponents sized to 0.75 em. Measured: no tile overflows at either size. |
| Debord: glyphs decorate | DEFERRED: each tile now has a caption saying what its glyph is; none was removed. |
| Krug: tiles do not read as doors | ADAPT: an "Open →" line on every tile (desktop) and tile hover. |
| Krug: captions vanish at 375 | ADAPT: a short caption per tile on phones. |
| Krug: doubled navigation | ADAPT in part: the sidebar's "Laboratories and tools" group is hidden on desktop where the top bar has it; "Mathematics" became "Mathematics lab"; a Search button now sits in the phone header. DEFERRED: a search box in the desktop header, and the top bar still repeats "Browse" categories as a different vocabulary. |
| Cairo: one random array | ADAPT: caption says "one random list of 64 numbers". |
| Cairo: age-of-universe threshold | ADAPT: threshold 4.4 × 10¹⁷ s (14 billion years) and the years are printed with the same formatter as everywhere else. |
| Cairo: RSA-2048 dates | ADAPT: states deprecate after 2030, disallow after 2035, and that the draft's current status is not confirmed here. |
| Cairo: "7 not 100" premise | OVERRULE (premise checked: 7 is the binary-search maximum for 100 items, 100 the linear worst case; both are worst cases, as Cairo's own F5 confirms). |
| Mace: state by fill only | ADAPT: compared, swapped and written bars carry dashed, solid and dotted outlines; the legend text names them; a "Show the current values as text" disclosure gives the array. Graph: a text line lists every node and its state. Not measured by a person using a screen reader. |
| Mace: forced-colors | ADAPT in part: a `forced-colors: active` block for tile and lab borders and the focus ring. Unverified: not rendered under forced colors. I removed two other rules I had written for it because no element matched or I could not show an effect. |
| Mace: tile text assumes the maths | ADAPT in part: each tile line now says in words what it counts; the search placeholder no longer says "Module-LWE". "4¹³ mod 497" and "FIPS 197" remain unexplained on the first screen. |
| Arnheim: six equal boxes, no dominant mass | ADAPT: Sorting and Cryptography are double-width, with bigger glyphs and figures; four narrow tiles sit beside them. Measured: tile boxes 473 and 236 px wide at 1280. Not re-judged. |
| Arnheim: hue does no structural work | DEFERRED. |
| Arnheim: lab counters weigh the same | DEFERRED. |

## 4. Anchor Ledger

| Anchor | Role | Status | Evidence | Note |
|---|---|---|---|---|
| Designing Design (Kenya Hara) | Stance | KEEP | Survived Arnheim's "six boxes" objection; the fix kept the restraint and added mass, not ornament | The empty-container idea holds; the poster is bare tiles |
| Grid Systems in Graphic Design (Josef Müller-Brockmann) | Rule | ADAPT | Krug and Arnheim both asked the equal grid to give way; it is now a 4-column grid with two double cells | The grid stays hard; the cells are unequal |
| WCAG 2.2 Contrast and Perceivability (W3C) | Rule | KEEP | Strongest objection survived: Mace's "meaning by fill alone"; the answer added outlines and text without changing the palette | Axe reports no violation; the second channel is by outline |
| Making and Breaking the Grid (Timothy Samara) | Breaker | KEEP | The BREAK (a computed poster) survived Debord's spectacle charge by labelling the toy and the typed figures | The dotted counterpoint (it loosens Müller-Brockmann) was applied by the double-width cells |

## 5. Compliance Check

- [x] Tooling inventory: Playwright and axe-core for measurement, `pick_panel.py` run and overridden with reasons, sub-agents for the panel with a panel directory. No graph renderer or task tool was used.
- [x] Mode Adaptive, run type Full, cost lean, with reasons (Section 1).
- [x] Panel seated from the picker, overridden to five seats with written reasons; every seat briefed from its `seats/` file; no bound stated by the person beyond "build the site".
- [x] Seed with exact labels and one dotted counterpoint; Frontier kept.
- [x] No freeze (Full run).
- [x] Mobile Floor at the final state: no sideways scroll at 375; no text under 12 px outside SVG; touch targets of at least 44 px except links inside sentences; `check_floor.py` was not run (the measurements above were made by the scripts for this run, not that script).
- [x] Shadw and Vercel files: root and inner `vercel.json`, `fluid.json`, root `index.html`, root-anchored `.vercelignore`, `og:image` absolute on `https://algorithms.shadw.app`, all checked by `finish-site.mjs`.
- [ ] Palette: the brief fixes its hues, so it is not derived from outside; the source is named (the brief), ΔE and contrast were measured. The skill's ΔE of 30 holds between the four category hues (45.9 dark, 48.5 light) and with amber and red (37.9 dark, 37.5 light). The "palette from the topic" step is satisfied by the brief, which is why this line is not fully ticked.
- [x] First screen: poster bottom edge 739 px at 1280×800 and 732 px at 375×812; no sideways scroll; it carries one tile for each of the six topics.
- [x] BREAK move taken: M4.
- [x] Decision Records before moves (written after the moves were made in an earlier stretch of this run; this is a departure from the order the skill asks for).
- [x] Panel Report and resolutions for R1.
- [ ] S1: the Frontier has open items: Arnheim's hue and counters, Krug's desktop-header search.
- [ ] S2: not met. All five seats objected in R1 and none re-judged.
- [ ] S3: not met under lean; one round only.
- [ ] S4: not run. The ambition push was not done.
- [ ] S5: the dotted edge was applied once (double-width cells); no other dotted edges were used.
- [x] Figures re-measured at the final state (below).
- [ ] Ledger: the run is not in the DADA ledger.

### Final-state figure check (2g)

| Printed figure | Procedure | Value at the final build | Result |
|---|---|---|---|
| 1,995 vs 310 | `computeFigures()` bubble and merge comparisons on `randomArray(64, 5)` | same | reproducible |
| 7 not 100 | binary search maximum probes on 100 items | same | reproducible |
| 4¹³ mod 497 = 445 | `modPow(4, 13, 497)` | 445 | reproducible |
| 3925841d… | AES-128 `encryptBlock` on the FIPS 197 Appendix B vector | same | reproducible |
| 1,184 bytes | `ML_KEM_SETS` 768 `ek` | 1,184 | reproducible, but the table is typed from memory |
| n² = 10,000; 2ⁿ ≈ 1.27 × 10³⁰ at n = 100 | `growth` functions at 100 | same | reproducible |
| 488 checks | the count written by `npm run verify` | 488 | reproducible |
| 27 pages, 1,295 links | `finish-site.mjs` | same | reproducible |

## 6. Double loop and carry-forward

The panel was the weakest part. One lean round, five agents and no re-judging means the fixes, including the double-width tiles that answer the largest complaint, were never seen by a seat. The criterion held; the graph held.
Graph amendment: add a seat that tests a poster against a first-time reader on a phone with the captions hidden (Krug did this once and found the gap); no node needed.

Carry-forward:
- Tailwind's preflight strips heading weight and link underlines, and its `.grid` class sets `display: grid`; tables here use `.dtable`. Measured: a table class called `grid` collapsed every table.
- Scrollable regions need `tabindex`, `role=group` and a label (`ScrollFocus`); axe flagged all of them until then.
- A cursor that indexes a run must be clamped when the run changes (`Math.min(raw, total)`); switching algorithm mid-run crashed the sorting lab.
- Hiding a caption on phones makes the figure bare; give it a shorter caption instead of none.

## 7. Not done

- No S2, S3 or S4; no second panel round; the fixes after R1 are applied and measured, not re-judged.
- Not built from the brief: MathLive, mathjs, nerdamer, Plotly, React Flow, D3, shadcn/ui, WASM, learning paths, a playground, a knowledge graph, FN-DSA, ML-DSA and SLH-DSA labs, a hash lab, elliptic curves.
- Not tested: a real phone or touch use, a screen reader, forced-colors rendering, browsers other than Chromium, the live site at `algorithms.shadw.app`.
- The ML-KEM parameter sizes and the status dates on the cryptography pages are from memory; Cairo found no conflict with what he knows, but nothing was fetched.
- The run is not in the DADA ledger and the DADA repository was not updated.

## 8. Polish run, 2026-12-29 (owner feedback: "title text not a double idea comma thing")

Run type: Polish, cost lean, no panel (one measured copy change, so no round was convened; this is logged as unjudged).
- The home heading "How algorithms work, and how cryptography keeps its promises" joined two ideas with a comma. It is now "Algorithms you can run and step through". The lede says what is on the site in one plain sentence.
- The default document title "Algorithm Atlas: an interactive algorithm and cryptography laboratory" is now "Algorithm Atlas".
- The toy-cryptography notice no longer disappears on phones: it sits under the poster at every width, so the earlier gap (hero hidden on phone) is closed.
- Measured after the edit: poster bottom edge 696 px at 1280×800 and 729 px at 375×812; no sideways scroll; axe 0 findings on 17 pages in both modes at both sizes; 75 of 75 functional assertions; 488 engine checks.
- Still open from R1: desktop header search, hue grouping, lab counter weights. Nothing here was re-judged by a seat.

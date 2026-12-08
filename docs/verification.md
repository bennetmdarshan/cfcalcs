# Verification

## Financial models

The Node suite exercises all 113 published calculators against expected answers. It includes the nine benchmark cases in the project brief, 142 numeric or domain checks, a pass through every default example and a separate reconciliation of a 60-instalment loan. Tests cover zero-rate annuities and loans, negative rates, unequal cash flows, repeated and multiple IRRs, absence of a finite IRR, probability conventions, financing weights, infeasible break-even, missing values and Indian digit grouping.

The simulation suite runs 4,608 chapter, policy and assumption combinations across 48 seeded careers. It verifies the balance sheet, cash-flow reconciliation, outstanding loan principals, ownership bounds and preservation of the opening state. All 48 exported decision logs reconstruct the same closing company. The oven case also has separate numerical benchmarks.

## Browser checks

The game was exercised under a repository-style URL prefix in WebKitGTK. The suite opened every calculator, played all ten chapters, varied case inputs, generated the loan CSV data, checked an editable valuation forecast, compared a replay, exported and imported a career JSON file, switched save slots and searched the handbook. It checked the home images and measured horizontal overflow. Browser checks use synthetic case figures.

The tested viewport sizes were 320 × 650, 390 × 844, 768 × 900, 844 × 390, 1280 × 800 and 1440 × 900 CSS pixels. At narrow widths, wide financial tables scroll within their panels. This was responsive browser testing, without separate physical-device or Safari/Chrome version certification.

Use **tests/browser.html** on an HTTP origin to repeat the UI checks. For the finance and simulation commands, see the README. A final packaging check also verifies archive integrity and decodes the bundled art files.

## Release boundaries

This ZIP is the static repository for the owner to deploy. The test deployment used a local HTTP server with the same relative-path layout as a GitHub project site. Gameplay requires no external data service. Reference links open external publications when selected. Career progress and calculator drafts reside locally, so browser storage restrictions can affect persistence. An exported career can be imported on another device.

# The CFO

*Every decision has a price.*

A hand-illustrated finance game for the phone and laptop. Start at Mira’s café, investigate the cash shortage and follow the business through ten years of investment, borrowing, expansion and board decisions. The calculator workbench opens independently and contains 113 tools.

## Play locally

Extract the ZIP completely and open **index.html** in a current browser. Keep its neighbouring folders in place. For the same environment as GitHub Pages, or to run the browser test page, open a terminal in the extracted folder and run:

```sh
python -m http.server 8000
```

Open **http://localhost:8000/**. The production application is static HTML, CSS, JavaScript and local WebP artwork. The initial page loads the hero illustration and mode cards. Other artwork loads as you visit locations. The full-resolution PNG masters are included in `art-source/` for editing and never loaded by the game.

## Publish on GitHub Pages

1. Sign in to GitHub, choose **New repository**, enter a name such as **the-cfo**, and create a public repository.
2. Unzip the download. In the repository, use **Add file → Upload files**. Upload the **contents** of the extracted folder with their original subdirectories. The repository homepage must show **index.html** beside **assets**, **css** and **js**. Commit to **main**. A Git client can also upload the complete folder, including the optional .nojekyll file.
3. Go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select **main** and **/(root)**, then **Save**.
4. Wait for the Pages deployment to finish. Use **Visit site** in Pages settings. For a project repository, the address normally ends in `/<repository-name>/`. Hash navigation and relative asset paths support that prefix.
5. To update the site later, replace the changed files in the same paths and commit to the publishing branch. GitHub redeploys it. Keep the site address and save schema stable to retain returning players’ progress.

Official guide: [Configuring a publishing source for GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Calculator workbench

- Browse seven topics or search for a tool such as EMI, NPV, WACC, dilution or break-even.
- Enter rupees with or without Indian commas. Enter 12 for 12%. Separate observations and annual cash flows with semicolons or new lines. “Edit list by row” provides individual fields.
- Use **Detailed working** for substituted values, **Keep as baseline** for a comparison, and **Copy result** for a portable summary with its reference. Each tool provides a resettable example.
- Loan tools include a paginated principal and interest schedule and CSV download. The cash planner at the bottom of the directory forecasts twelve months under three demand scenarios.
- Open **Handbook → Print formula sheets** for a printable reference. Search or choose a topic first to narrow the printout.

| Topic | Tools |
|---|---:|
| Time value and loans | 19 |
| Capital budgeting | 13 |
| Risk and return | 16 |
| Cost of capital | 9 |
| Securities and valuation | 22 |
| Statements and ratios | 19 |
| Working capital and planning | 15 |

## Learn mode

Each district has an illustrated case, company ledger, editable assumptions, more than one stakeholder, linked calculators, mentor assistance and a decision to sign. Read the board minutes afterwards to compare alternatives against the same starting position. Review the balance sheet, income statement, cash-flow reconciliation and transaction journal. Replay a completed case to experiment. An alternate replay leaves the original career record intact.

**Settings** contains three local save slots, import/export, motion and separate sound levels. Export a JSON copy to move to another browser or device. Progress and calculator drafts are local to the site address and browser. Audio starts with a user action. Use headphones or leave sound muted.

## Verify a change

Use Node.js 18 or newer. The financial tests have no package dependencies.

```sh
node tests/finance-tests.js
node tests/simulation-tests.js
```

With the local HTTP server running, open **http://localhost:8000/tests/browser.html**. Choose a viewport width and select **Run checks**. The test frame uses its own in-memory career and exercises the normal game screens. A successful report contains an empty errors array. See [verification notes](docs/verification.md).

## Edit the game

| File | Purpose |
|---|---|
| js/finance.js | Pure financial functions, rates, cash flows and input validation |
| js/catalog.js | Tool names, field definitions, equations, examples, references and units |
| js/story.js | Cast, ten chapter briefs, scenario ranges, options and learning notes |
| js/simulation.js | Opening balance sheet, market events, postings and decision outcomes |
| js/career.js | Map, dialogue, scenario controls, signed decisions and financial statements |
| js/workbench.js | Calculator screens, inputs, baselines, exports and forecast planner |
| js/charts.js | Labelled financial plots and sensitivity tables |
| js/notebook.js | Searchable handbook, sources and print view |
| js/app.js | Navigation, local saves, user settings, intro and rain |
| js/audio.js | Original locally synthesised sound and music |
| css/main.css | Layout, mobile rules, animation and print styling |

**Add a lesson.** Add a concept to the glossary in notebook.js. Give it a title, a plain-language example and space-separated IDs of related calculators. Add its story context to the appropriate chapter in story.js.

**Edit or add a playable mission.** Define its role, case data, scene, choices, assumption range and reflection in story.js. Pair it with matching valuation logic in Sim.analyse and cash/ledger postings in Sim.simulate. Add the corresponding case visual, calculator prefills, stakeholder dialogue and achievement condition. The first release has ten purpose-written chapters. Extending the campaign length also requires updating the ten-chapter routing limits, map pins, save schema and tests. Existing saves are replayed against the financial rules, so version rule changes deliberately.

**Adjust simulation parameters.** Edit initial() for the opening ledger, the events array for market conditions and the common trading-year section for trading margin, working capital, tax, loan maturities and emergency funding. Change the case narrative alongside any numerical change. Run both test files and check the income, cash and balance sheet identities after each change.

[Financial methodology and conventions](docs/financial-methodology.md) · [Art and sources](CREDITS.md) · [Release notes](CHANGELOG.md)

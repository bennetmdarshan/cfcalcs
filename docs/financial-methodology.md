# Financial methodology

## Reading a calculator

The label on each input defines the equation symbol and unit. Percentages enter the model as decimals. The result is rounded for display. Input vectors use semicolons or newlines so that commas can remain Indian or international digit separators. Currency results use en-IN grouping, with lakh and crore equivalents for larger amounts. Squared-return statistics use squared percentage points. Sample variance and covariance divide by N − 1.

**Timing.** Most project, bond and valuation models use equally spaced, end-of-period cash flows. For project cash flows, the first input occurs today. Zeroes represent gaps between regular dates. The DCF and dividend forecast lists start at the end of year one. Deferred annuities start at the end of period k + 1. Match cash flows to the discount rate’s frequency, risk, currency and inflation basis.

**Rates and loans.** For nominal annual APR compounded m times, the periodic rate is APR / m. The effective annual rate is (1 + APR / m)^m − 1. The APR tool annualises a periodic rate without fees. EMI is a level end-of-month payment on a fixed-rate reducing-balance loan. Actual lender schedules can differ through fees, daily accrual, holidays, prepayment and instalment rounding. CSVs display paise; the model carries the unrounded loan balance between payments.

**Projects.** NPV discounts every signed cash flow at the hurdle. IRR solves for a periodic return greater than −100%. A sign-changing cash-flow stream can produce several IRRs. The solver partitions the discount-factor polynomial into monotone intervals and checks extrema for repeated roots. Unconventional streams are limited to 40 periods to keep root isolation practical. Conventional streams allow up to the input limit. MIRR has independent financing and reinvestment rates. Payback interpolates within the first recovery year. Non-conventional flows may turn negative again after recovery. ARR offers initial or average book investment. PI uses PV of positive flows divided by absolute PV of negative flows. Rationing supports up to 15 independent projects and a single budget. Indivisible projects use explicit combination testing; divisible projects assume linear scaling.

**Risk.** Historical series must have matching dates and frequency. State probabilities and long-only portfolio weights must sum to 100%. The two-asset frontier uses illustrative expected returns of 14% and 8% and a 5% risk-free rate. Its upper branch and tangent are sampled at 1-percentage-point portfolio weights. Beta measures market sensitivity. The Sharpe ratio uses the standard deviation of excess returns.

**Cost and value.** WACC uses the supplied market values of common equity, debt and preference capital. The tax shield assumes enough taxable income to use it. In the career simulation only, book values proxy for market weights. A constant-growth terminal value requires a discount rate above perpetual growth. FCFF discounted at WACC yields an operating enterprise value. FCFE discounted at the cost of equity yields an equity value. The acquisition example assumes zero target debt and excess cash. Rights issue calculations assume complete subscription and no issue costs unless the specific narrative states otherwise.

**Statements and planning.** Ratios disclose their earnings, book capital and balance conventions on screen. Receivables days use credit sales; payables days use credit purchases. Turnover ratios use average balances wherever labelled. SGR uses return on opening equity times the retention fraction. The cash planner assumes constant prices and cost ratios, with unpaid invoices collected in the following month.

## A worked decision from the game

At a 12% effective annual hurdle, the five-year ordinary-annuity present-value factor is 3.6047762. Oven A costs ₹5,00,000 and pays ₹1,60,000 at each year-end, giving an NPV of **₹76,764.19**. Oven B costs ₹8,00,000 and pays ₹2,40,000, giving **₹65,146.29**. A adds ₹11,617.90 more at base demand. At 120% demand, B’s additional annual receipts are ₹96,000; their present value exceeds the additional ₹3 lakh outlay. The recommended oven therefore changes with demand. If both NPVs fall below zero, keeping the current line remains feasible.

## Career accounting

Every signed chapter runs one trading year. Decisions are booked against the opening accounts. Cash movements are classified as operating, investing or financing. Year-end net income flows into book equity. The engine verifies both identities after each completed decision.

- Assets = cash + trade receivables + inventory + operating fixed assets + other financial claims.
- Liabilities and equity = trade payables + interest-bearing debt + ordinary book equity.
- Closing cash = opening cash + operating cash flow + investing cash flow + financing cash flow.

Credit sales create receivables. Cash collections reduce those receivables. Supplier credit creates payables. Working capital, third-party equity and loan proceeds can cause changes in cash to differ from reported profit. Each loan carries its own fixed coupon and maturity. New-loan market events change the price of newly originated floating-market quotes. Existing fixed loans retain their contracted coupons unless refinanced.

The core business runs at illustrative annual sales and operating costs. The facilities investment increases its scale. Finite-life project examples are depreciated straight-line. Their after-tax case cash flows are converted back to taxable operating receipts so that the displayed tax and depreciation are internally consistent. The model recognises tax on positive aggregate earnings only. It omits deferred taxes and loss carry-forwards. The expansion facilities and acquisition use simplified carrying values. New notes mature after the stated holding period; the promised distributor receipt accrues to face value over three subsequent closes.

If cash would finish below zero, a disclosed emergency facility funds the shortfall. The facility incurs interest and principal repayment the next year. The operating EV proxy capitalises positive after-tax EBIT at the model WACC under a no-growth convention. It is separate from the editable multi-year DCF tool.

## Scope of this edition

Each district has one main decision with a signed outcome, two to six policy alternatives and editable assumptions. The campaign follows a fixed chapter order; the balance sheet and consequences branch. Finishing a case opens the next role. Distinctions and the final board review reflect performance. Some secondary topics are covered through the handbook and calculators. Animation includes camera movement, rain and sprite-based pedestrians. Interiors and character portraits use painted stills. Audio is procedural. The published application requires a modern JavaScript browser with SVG, Canvas, Intl.NumberFormat and native dialog support.

The in-game sources page separates the fictional financing terms from the dated SEBI teaching reference. The workbench uses deterministic periodic finance models. Specific calendar-date XIRR/XNPV, live securities prices, statutory disclosure filings, brokerage fees and jurisdiction-specific tax calculations are outside this edition.

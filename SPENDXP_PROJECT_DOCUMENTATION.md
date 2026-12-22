# SPENDXP Project Documentation

## Project Overview
SPENDXP is a Vite + React expense tracking web application with a lightweight companion Node email server. It uses Firebase Authentication for user access control and Cloud Firestore as its application database. The product combines a marketing site with an authenticated personal-finance workspace where users can create transactions, review dashboard summaries, manage budgets, view analytics, store personal settings, and send email notifications through Brevo.

This document is based on verified repository code as of July 13, 2026. Where runtime behavior could not be executed locally, it is called out as "observed from code, not executed locally."

## Tech Stack and Runtime Dependencies
- Build tool: Vite 6
- Frontend framework: React 19
- Routing: `react-router-dom` 7
- Auth and database: Firebase 11, Firebase Auth, Firestore
- Charts: `chart.js` and `react-chartjs-2`
- Animation: `framer-motion`
- Icons: `react-icons`
- Alert/confirmation UI: `sweetalert2`
- Email delivery server: Node.js + Express
- Transactional email provider: Brevo
- Styling: Tailwind CSS 4 via `@tailwindcss/vite`
- Linting: ESLint 9 with React, hooks, and refresh plugins

## Setup and Local Run Instructions
### Prerequisites
- Node.js compatible with the current Vite/Firebase toolchain
- npm
- A Firebase project with Auth and Firestore configured

### Local setup
1. Install dependencies with `npm install`
2. Create a `.env` file with the Firebase environment variables listed below
3. Start the web app plus local email server with `npm run dev`
4. Build with `npm run build`
5. Lint with `npm run lint`

### Current validation status
- `npm run build` passes in the current workspace
- `npm run lint` runs but currently fails with a large set of pre-existing ESLint issues across the repo, including `class` vs `className`, unused `React` imports, and widespread missing `prop-types`
- No automated test suite exists in the repository

## Environment Variables
The code currently implies these environment variables:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `BREVO_API_KEY`
- `BREVO_FROM_EMAIL`
- `BREVO_FROM_NAME`
- `EMAIL_SERVER_PORT` (optional, defaults to `8787`)

## Folder Structure Overview
### Root
- `package.json`: scripts and dependency manifest
- `vite.config.js`: Vite setup with React and Tailwind plugins
- `eslint.config.js`: ESLint configuration
- `public/_redirects`: SPA redirect rule for Netlify-style hosting
- `src/`: application source

### `src/`
- `main.jsx`: React entrypoint
- `App.jsx`: router, auth gating, top-level providers
- `firebase-config.js`: Firebase app/Auth/Firestore initialization
- `Context/CurrencyContext.jsx`: global settings context
- `utils/`: shared settings and notification helpers
- `pages/`: route-level screens
- `components/`: reusable UI grouped by app area
- `assets/`: static images
- `index.css`, `font.css`: global styling and font import

### `server/`
- `emailServer.js`: local/server-side email API that sends Brevo notifications from `/api/notifications/email`

### `src/components/`
- `HomeComponents/`: landing-page sections and signed-in/signed-out navigation
- `HomeUI/`: small presentation primitives used by marketing/auth screens
- `DashboardComponents/`: summary cards, charts, filters, recent transactions, budgets
- `AnalyticsPageComponent/`: analytics charts, insights, filters
- `SettingsPageComponents/`: user profile, budgets, currency, income cycle, notifications

## Architecture and Data Flow
SPENDXP is primarily a client-rendered single-page application. The frontend talks directly to Firebase for auth and application data, and it talks to a small local/server-side Express endpoint for Brevo email delivery.

### High-level architecture
- `App.jsx` mounts `SettingsProvider`, React Router, and route guards
- Public pages render without auth
- Protected pages use Firebase auth state through `react-firebase-hooks`
- Most Firestore reads and writes are performed directly inside pages/components
- Email notifications are posted from the client to `/api/notifications/email`
- Shared application state is minimal; most state is local to each page/component
- The only global state is the settings context, which mirrors selected values from `userSettings`

### Data flow style
- Auth state drives route access and header navigation
- Settings are subscribed to in context and some settings components directly
- Transactions are queried separately in dashboard, analytics, and recent-transactions components
- Budgets are stored as one Firestore document per user and enriched with computed "actual" values on the client
- Charts and summaries are derived in memory from transaction snapshots
- Brevo email sends are triggered client-side while the app is open, then delivered through the Node email server

### Text flow diagrams
#### Sign-up / sign-in to protected routes
`User submits auth form -> Firebase Auth request -> auth state updates -> ProtectedRoute/PublicRoute reevaluates -> user is redirected to /dashboard or blocked from protected pages`

#### Transaction lifecycle
`CreateExpense form or edit/delete action -> Firestore write to transactions collection -> active onSnapshot listeners receive update -> dashboard/analytics/recent-transactions re-render with derived values`

#### Settings context hydration
`App mounts SettingsProvider -> auth.onAuthStateChanged fires -> if user exists, subscribe to userSettings/{uid} -> context stores currency, symbol, income cycles, budget settings -> dashboard/analytics consume context values`

#### Email notification flow
`NotificationManager evaluates notification rules in browser -> matching email event posts to /api/notifications/email -> Express server reads BREVO_API_KEY -> Brevo sends transactional email`

#### Dashboard aggregation flow
`Dashboard subscribes to user transactions -> saved default app period hydrates from Settings -> active date range filter is applied in client -> totals, savings, categories, weekly buckets, and budget actuals are derived -> dashboard cards/charts/tables render`

#### Income-cycle auto-insert behavior
`Dashboard mounts -> effect reads incomeCycles from context -> browser calculates whether today matches configured salary/recurring date -> checks for existing cycleIdentifier -> inserts income transaction if missing`

## Routing Map
### Public routes
- `/`: home/marketing page
- `/signin`: email/password and Google sign-in
- `/signup`: email/password and Google sign-up
- `/privacy-policy`: static policy page
- `/terms`: static terms page
- `/about`: static about page

### Protected routes
- `/dashboard`: summary, charts, recent transactions, budgets
- `/input`: create expense or income
- `/analytics`: charts and detailed insights
- `/settings`: profile and personal settings

### Route protection behavior
- `ProtectedRoute` redirects unauthenticated users to `/signin`
- `PublicRoute` redirects authenticated users to `/dashboard`
- Both wrappers render a loading spinner while auth state is loading

## Frontend and Page Responsibilities
### `App.jsx`
- Declares routes
- Wraps app in `SettingsProvider`
- Uses Firebase auth state for route guarding

### `Home.jsx`
- Composes the marketing site using hero, features, value proposition, testimonials, and financial-management sections
- Uses shared `Header` and `Footer`

### `SignIn.jsx`
- Handles email/password sign-in
- Handles Google sign-in
- Navigates to `/dashboard` on success

### `SignUp.jsx`
- Handles email/password registration
- Updates Firebase display name after account creation
- Requires terms agreement
- Supports Google sign-up/sign-in via popup

### `Dashboard.jsx`
- Reads transactions for the signed-in user
- Applies an app-wide date-range filter in memory, seeded from Settings
- Computes total income, total expenses, and savings for the active range
- Computes expense category breakdown
- Drives the dashboard weekly-expense drill-down and paginated week view through `ExpenseBreakdown.jsx`
- Subscribes to user budgets and overlays actual values from current expense data
- Triggers client-side income-cycle auto-insert logic

### `CreateExpense.jsx`
- Creates either expense or income transactions
- Collects date, category, description, amount, and type
- Writes directly to `transactions`

### `AnalyticsPage.jsx`
- Reads all user transactions
- Applies app-wide default date range plus page-level date/category/type/amount filters in memory
- Feeds derived data into charts and insights

### `SettingsPage.jsx`
- Loads Firebase user profile basics and `userSettings`
- Hosts collapsible sections for profile, budgets, income adjustment, currency, income cycles, default period, and notifications
- Allows destructive profile deletion

### Static pages
- `PrivacyPolicy.jsx`, `TermsOfService.jsx`, `AboutUs.jsx` are marketing/legal content pages

## Firebase, Authentication, and Firestore Model
### Firebase initialization
Firebase is initialized once in `src/firebase-config.js`. The module exports:
- `auth`
- `db`

### Authentication flow
- Firebase Auth supports email/password and Google popup authentication
- UI checks auth state using both `useAuthState(auth)` and `auth.onAuthStateChanged(...)`
- Sign-out is handled in `SignedInLinks.jsx`
- Profile updates happen in `UserProfileSection.jsx`

### Firestore collections and document shapes
#### `transactions`
Collection with one document per financial transaction.

Observed fields:
- `userId: string`
- `type: "income" | "expense"`
- `amount: number` stored in NGN as the app's base currency
- `category: string`
- `date: string` in `YYYY-MM-DD`
- `description: string`
- `currency: string` on manually created transactions, now written as `NGN`
- `displayCurrency: string` on manually created transactions for the user's chosen display currency at entry time
- `displayAmount: number` on manually created transactions for the user-entered amount before NGN conversion
- `timestamp: string` ISO timestamp
- `cycleIdentifier: string` for auto-generated recurring income entries only

Notes:
- Sorting usually relies on `timestamp`, with `date` as fallback
- Display values are now converted from stored NGN using client-fetched average exchange rates

#### `userSettings`
Per-user document at `userSettings/{uid}`.

Observed fields:
- `currency: string`
- `exchangeRates` are not stored in Firestore; they are fetched client-side at runtime from a public rates API with NGN as the base
- `incomeCycles.salary.amount: number`
- `incomeCycles.salary.frequency: "monthly" | "weekly"`
- `incomeCycles.salary.day: number | null`
- `incomeCycles.recurring[]`
- `budgetSettings.monthlySavingsGoal: number`
- `budgetSettings.monthlyExpenseLimit: number`
- `analyticsPreferences.preset: "7d" | "30d" | "90d" | "365d" | "all" | "custom"`
- `analyticsPreferences.customStartDate: string`
- `analyticsPreferences.customEndDate: string`
- `notifications.email: boolean`
- `notifications.push: boolean`
- `notifications.budgetAlerts: boolean`
- `notifications.dailyReminder: boolean`
- `notifications.dailyExpenseReport: boolean`
- `notifications.weeklySummary: boolean`
- `notifications.reminderHour: string`

#### `budgets`
Per-user document at `budgets/{uid}`.

Observed shape:
- `budgets: Array<{ category: string, budget: number, actual: number }>`

Important note:
- `actual` is not authoritative persisted business data; it is recomputed client-side from current transactions and then written back during budget mutations

## Expense, Budget, Income-Cycle, and Analytics Logic
### Expense and income creation
- Manual transaction creation happens in `CreateExpense.jsx`
- Type switch controls which category list is shown
- The entered amount is converted into NGN before write
- Data is written directly with `addDoc(collection(db, "transactions"), transactionData)`

### Dashboard summaries
- `summary.totalIncome`: sum of `income` transactions in current filter
- `summary.totalExpenses`: sum of `expense` transactions in current filter
- `summary.monthlySavings`: `totalIncome - totalExpenses` for the active date range

### "Edit total income" behavior
- Dashboard cards no longer edit income directly
- `IncomeAdjustmentSection.jsx` in Settings loads the user's current all-time income total
- Saving a new target total writes a delta `income` transaction under category `Manual Adjustment`

### Budget logic
- Budget categories are added/edited/deleted in `BudgetvsActual.jsx`
- Budgets are stored in one user document under `budgets/{uid}`
- Actual spending is computed by matching budget category names against current expense-category totals from dashboard state

### Recent transactions
- `RecentTransactions.jsx` opens its own transaction subscription, sorts by `timestamp`, inherits the saved app-wide period by default, and supports modal pagination, date-range filtering, edit, and delete

### Analytics logic
- `AnalyticsPage.jsx` subscribes to user transactions, applies the selected dates and other filters, and manages temporary exclusions. Amount filters use the selected display currency and are converted to the NGN base before comparison. Resetting or changing filters restores exclusions.
- `AnalyticsReport.jsx` presents a spending headline, a bounded date-based trend, category distribution, recorded income and conditional net cash flow, a 10% hypothetical category-saving scenario, and spending rhythm. `src/utils/analyticsInsights.js` contains the shared calculations and period comparison; `analyticsInsights.test.js` covers their main edge cases.
- `HistoricalCharts.jsx` adds monthly expenses for the selected end-date's calendar year, four consecutive seven-day expense windows, and 12 monthly recorded net-cash-flow points. Windows end at the selected end date (or today for an open end) and honor active filters and temporary exclusions. Outside-range buckets are blank and partial buckets are labelled in the surrounding copy; months without recorded income are gaps, not verified zero savings. The savings insight describes recorded cash flow, not a confirmed savings balance. Chart axes use compact selected-currency values while tooltips show full amounts.
- A fixed date range is compared with the immediately preceding equally long range using the same non-date filters. Comparison pauses during temporary exclusions. Open-ended ranges have no previous-period comparison. Monthly targets appear only for an unfiltered complete calendar-month selection; recorded net cash flow is not a bank balance or a guarantee of savings. Missing transactions and exchange-rate estimates can affect results.
- `OverviewCharts.jsx` and `DetailedInsights.jsx` remain in the repository but are no longer rendered by the Analytics page.

### Dashboard weekly drill-down logic
- `ExpenseBreakdown.jsx` aggregates expenses into week buckets for the active date range
- If the selected period spans many weeks, the chart pages through up to 10 weeks at a time
- Clicking a week bar drills down into the seven daily totals for that week
- A "Back to Weeks" action returns the user to the paginated weekly overview
- This avoids unreadably wide "all time" weekly charts while preserving detail access

### Income-cycle automation
- `IncomeCycleSection.jsx` stores salary and recurring income schedules in `userSettings`
- `Dashboard.jsx` attempts to materialize those schedules into actual `transactions`
- Stored schedule amounts are saved in NGN even when the user edits them in another display currency
- The logic runs in the browser only, on dashboard mount and then around midnight while the page remains active
- A cycle is considered due only on its exact configured payment day
- Duplicate protection uses `cycleIdentifier`

### Email notification logic
- `NotificationManager.jsx` still evaluates notification timing in the browser
- Push notifications remain browser-native
- Email notifications now call `/api/notifications/email`, which sends through Brevo
- Supported email events currently include budget alerts, daily activity reminders, weekly summaries, and end-of-day expense reports
- Daily reminders only fire when the user has logged neither an expense nor an income for the current day
- Reminder copy explicitly tells users they can ignore the email if they had no money activity that day
- Test email and test push controls are now intended for development mode only
- Delivery remains client-triggered, so emails only send when the app is open after the configured notification time

## State Management Approach
### Global state
The only shared context is `SettingsProvider` in `Context/CurrencyContext.jsx`.

It exposes:
- `currency`
- `currencySymbol`
- `incomeCycles`
- `budgetSettings`
- `notifications`
- `analyticsPreferences`
- `exchangeRates`
- `exchangeRatesUpdatedAt`
- `convertFromBaseCurrency`
- `convertToBaseCurrency`
- `formatDisplayAmount`
- `isInitialized`

### Local state
Most state is local and component-specific:
- forms
- modals
- filters
- loading/error/success states
- derived chart data
- pagination state

### Architectural implication
The app is easy to follow at small scale, but repeated Firestore subscriptions and duplicated derivation logic will become harder to maintain as features grow.

## Strengths
- Clear separation between route-level pages and area-specific component folders
- Firebase setup is simple and easy to trace
- Auth-gated routing is straightforward
- The UI structure is cohesive and visually consistent
- Dashboard and analytics derive meaningful user-facing summaries from raw transactions
- Settings context provides a lightweight way to reuse user preferences
- The app is small enough that most flows can still be understood quickly from code

## Weaknesses and Technical Debt
### Critical
- Authorization and data protection depend entirely on Firestore security rules outside this repository. Client code filters by `userId`, but there is no server-side enforcement in this codebase.

### High
- Profile deletion removes the auth user plus `userSettings` and `budgets`, but does not delete `transactions`, leaving orphaned financial data behind.
- Recurring income automation runs only in the browser while dashboard logic is mounted, so scheduled income is unreliable if the user does not open the app at the expected time.
- Multiple independent real-time listeners read the same user transactions in different components, increasing Firestore reads and making app state harder to reason about.
- Brevo email delivery is now real, but the trigger still depends on the app being open in the browser at the configured time, so reminder/report delivery is not yet truly scheduled or guaranteed.
- Currency conversion uses client-fetched average exchange rates, so displayed USD/EUR/GBP/JPY values are approximations and should not be treated as accounting-grade FX conversions.

### Medium
- Several files contain mojibake text and broken currency symbols such as `â‚¦`, `â‚¬`, `Donâ€™t`, and similar artifacts.
- `App.jsx` uses `class` instead of `className` in loading spinner markup.
- `README.md` describes import/export/reminder capabilities that are not implemented in the codebase.
- No automated tests exist, and lint currently reports a large volume of pre-existing repo issues, so change safety still depends heavily on manual verification.
- Firestore operations are scattered through pages/components instead of being centralized behind services or hooks.
- Some settings components subscribe directly to Firestore even though related data also exists in context, which increases duplication.

### Low
- Error handling is inconsistent across components and often limited to `console.error` or modal alerts.
- Some props such as `error`, `success`, and setter callbacks are passed into settings sections without being fully surfaced in the UI.
- Category definitions are duplicated and not normalized across the app.

## Security Concerns
- Firestore rules are the primary security boundary, but they are not present in this repository. Future agents must treat missing or weak Firestore rules as a release blocker.
- Client-side `userId` filtering is not sufficient protection on its own.
- Account deletion is incomplete because transaction data remains unless external cleanup exists outside the repo.
- Email update and account deletion may require recent authentication in Firebase, but failure handling is user-facing rather than policy-driven.
- The new email server exposes a simple `/api/notifications/email` endpoint without authenticated server-side user verification, so future hardening should add server-side auth or trusted backend orchestration before production use.

## Performance and Scalability Concerns
- The same transaction set is subscribed to in `Dashboard.jsx`, `AnalyticsPage.jsx`, and `RecentTransactions.jsx`, increasing read volume.
- Most filtering, chart aggregation, and reporting are done client-side in memory, which is acceptable for small datasets but will degrade with larger histories.
- Budget actuals are derived on the client by category-name matching, which is fragile and can become expensive or inconsistent as data grows.
- Income-cycle scheduling in the browser does not scale as a reliable automation mechanism.
- Email notification evaluation also runs in the browser, which means more client work and no centralized scheduling guarantees.
- Repeated spinner and modal patterns increase surface area for duplicated UI bugs.

## Testing Status and Recommendations
### Current status
- No unit, integration, or end-to-end tests are present
- No CI configuration is present in the repo
- `npm run build` passes in the current workspace
- `npm run lint` runs but fails on broad pre-existing repo issues, so it is not yet a reliable regression gate

### Recommended testing priorities
1. Add smoke tests for route guards and auth redirects
2. Add component/integration tests for transaction creation, edit, and delete
3. Add tests for dashboard summary calculations and analytics derivations
4. Add tests for settings context hydration and fallback defaults
5. Add regression tests for income-cycle duplicate prevention and date calculation

## Coding Conventions and Repo Patterns
- Files use JSX and ES modules
- Components are mostly function components with React hooks
- Styling is utility-first with Tailwind classes inline in JSX
- Motion behavior is implemented with `framer-motion`
- Pages orchestrate their own Firestore reads and writes
- Shared abstractions are minimal; logic often lives close to the UI that uses it
- Naming is generally descriptive and grouped by feature area
- Firestore writes commonly use `setDoc(..., { merge: true })` for settings-like updates

## Safe Modification Rules for Future Agents
- Read the relevant page and its child components before changing behavior; important logic is often spread across them
- Treat Firestore schema changes as cross-cutting changes and update all readers/writers together
- Do not assume the README is authoritative; verify features against code
- Preserve route protection behavior unless intentionally redesigning auth flow
- Be careful changing transaction field names because summaries, charts, filters, and settings all depend on them
- Do not rely on client-side scheduling for critical financial automation if reliability matters
- If adding new shared behavior, prefer centralizing repeated Firestore logic rather than duplicating another listener
- Verify encoding and typography output when editing text-heavy files because the repo already contains mojibake
- If profile deletion behavior changes, include transaction cleanup and verify Firebase reauthentication requirements

## Troubleshooting Guide
### App will not start locally
- Check whether `node_modules` exists
- Run `npm install`
- Confirm Firebase env vars are defined
- If email notifications are failing, confirm `BREVO_API_KEY`, `BREVO_FROM_EMAIL`, and `BREVO_FROM_NAME` are defined too

### Build or lint fails with "`vite` is not recognized" or "`eslint` is not recognized"
- Dependencies have not been installed in the current workspace
- Run `npm install` before re-running scripts

### Dev app loads but email notifications fail
- Confirm the Express email server is running on the expected port
- Check `BREVO_API_KEY`, `BREVO_FROM_EMAIL`, and `BREVO_FROM_NAME`
- Verify `/api/health` returns `{"ok":true}`
- Check the browser console and server terminal for Brevo errors
- If the UI test button fails immediately, start the app with `npm run dev` so both the web app and email server run together

### Protected pages redirect unexpectedly
- Check Firebase auth initialization and current user state
- Confirm `ProtectedRoute` and `PublicRoute` behavior in `App.jsx`

### Currency symbol looks corrupted
- Check for mojibake in source files, especially `CurrencyContext.jsx`, `CurrencySection.jsx`, and text-heavy pages

### Dashboard numbers do not match expectations
- Verify the current saved default period or active date filter
- Check whether the relevant entries are typed as `income` or `expense`
- Check whether manual income adjustments were inserted as transactions
- Check which display currency is selected; transaction amounts are stored in NGN and converted for presentation

### Recurring income did not appear
- The automation only runs from client dashboard code
- Confirm the user opened the dashboard on the target date
- Confirm the configured payment day exactly matches the current day
- Check whether an existing `cycleIdentifier` prevented duplicate creation

### Profile deletion fails
- Firebase may require recent login for destructive account actions
- Check auth state and reauthentication needs

## Improvement Roadmap
### Immediate fixes
- Correct documentation drift between README and actual features
- Fix `class` to `className` issues in `App.jsx`
- Repair mojibake text and broken currency symbols across the app
- Close the data-retention gap in profile deletion so transactions are handled intentionally
- Document or verify Firestore rules before treating the app as production-safe
- Harden the new email endpoint before treating Brevo delivery as production-safe

### Short-term improvements
- Centralize Firestore transaction access into shared hooks/services
- Consolidate duplicate transaction listeners into a single source of truth per route
- Normalize category definitions and shared business constants
- Improve error handling consistency and surface actionable user feedback
- Add automated tests for auth, transaction CRUD, summaries, analytics, and settings
- Move notification evaluation and daily reporting off the browser and into trusted scheduled backend logic
- Persist or cache exchange-rate metadata more intentionally if multi-currency display becomes a core feature

### Long-term upgrades
- Move recurring income generation to a backend or scheduled cloud function
- Move destructive cleanup workflows, including account data deletion, to trusted backend logic
- Introduce a clearer schema contract and migration strategy for Firestore documents
- Add stronger observability, validation, and CI checks
- Consider introducing a more formal state/data layer if the feature set expands significantly

## Changelog Template
Use this section for future documentation updates.

### Unreleased
- Restored monthly expense, four-week expense and 12-month savings-trend views in Analytics, added a recorded-cash-flow savings insight, and shortened chart-axis numbers. Date filters and exclusions still apply; incomplete months and missing income require careful interpretation.
- Redesigned Analytics around the highest spending category, filtered period, spending trend, category distribution and clearly hypothetical saving opportunities. Historical charts and like-for-like previous-period comparisons use the selected dates; incomplete selections do not claim a net cash flow or compare against monthly goals. No schema or API changes.
- On phone-sized screens (up to 639px), the root font size is 80% of the browser default, scaling rem-based typography and spacing app-wide. Explicit pixel-based dimensions are unchanged. Transaction entry places the category composer directly beneath the category selector and no longer has a separate Dashboard link.
- Transaction entry now uses shadcn-style Field and Input components with the existing controlled save, calculator, category and optional Wealth-account flows. Dashboard greets the user using the first word of the Firebase display name when available, with a generic fallback.
- Home testimonials now use a horizontally scrollable, draggable carousel with previous/next controls, approximately 30% faster autoplay, interaction pauses, and reduced-motion support. Explicit app animation durations and delays were halved, hover lift/scale animations removed, and the footer positioning context corrected.
- Replaced SweetAlert2 with shadcn-style Sonner toasts and Radix Alert Dialog confirmations. Toasts appear below the navigation on desktop and centered on mobile. A shared spinner and blocking busy overlay protect sign-in, sign-up, settings, transaction entry, dashboard mutations and Wealth saves; background listeners do not block the page. `src/utils/feedback.js` retains the existing confirmation return shape for the migrated call sites.
- Early salary permissions: `firestore.rules` contains a proposed, not-yet-deployed snapshot of the rules read from Firebase, with a narrowly scoped `get` rule for nonexistent deterministic cycle transaction IDs owned by the signed-in user. The configured Admin service account could read the deployed rules but Firebase rejected rules testing with HTTP 403; validate against the currently deployed rules and test owner, cross-user and signed-out access before publishing. Check for subsequent changes to live rules before using this snapshot.
- Income-cycle settings now edit inline without the separate edit modal. The salary section can record an early payment for the next valid scheduled payday using saved cycle settings; the transaction is dated on the payment day and uses the scheduled cycle identifier and linked account to avoid an automatic duplicate. Separately entered salary transactions are not automatically matched. Scheduled posting still requires the dashboard to run.
- Wealth record amounts have individual visibility controls persisted per signed-in user and browser in local storage. The master Wealth visibility control clears individual overrides and applies its setting to all records; totals and distribution continue to follow the master setting. These controls are visual privacy only, not access control.
- Manual income and expense entry can optionally link a Wealth asset; unlinked entries remain available. Income cycles have optional deposit accounts, and newly generated cycle entries use deterministic IDs to prevent concurrent duplicate postings. Existing cycles remain unlinked until configured. Automatic posting still requires the dashboard to run on the payment day; changing or removing cycles does not revise past entries. Wealth and Dashboard figure-hiding settings now persist independently in local storage. Dashboard category spending uses a doughnut chart. The calculator paste field was removed; keyboard paste remains available when the calculator is open.
- Linked transaction entry uses a Firestore transaction to atomically create the transaction and adjust the asset balance, storing the exact applied amount and account currency; edits and deletes reverse that effect atomically. Linked assets cannot be deleted or change type/currency. Existing unlinked entries and income adjustments remain unlinked and do not change Wealth balances. Verify owner-only rules permit both operations before deployment; security rules and trusted backend validation must prevent forged cross-account writes.
- Wealth first-time experience shows only the introductory empty state until at least one wealth record is saved; totals, allocation, records and exchange-rate notes appear after that.
- Date: 2026-11-25
- Wealth distribution now uses a doughnut chart and the wealth category composer follows the dashboard pattern. Calculator accepts pasted expressions through desktop paste or the mobile-friendly paste field. Dashboard heading and contextual copy follow the Wealth page style.
- Account deletion remains incomplete: Firestore rules cannot trigger cleanup, and deleting an account or parent document does not remove wealth subcollections. A trusted, retryable backend cleanup must remove wealth entries and other user data before deleting the Auth account.

- Date: 2026-11-25
- Wealth UX: Added custom asset and debt categories under `userSettings/{uid}.wealthCategories`, wealth type/category filters, floating add and calculator controls, figure hiding, and a first-time empty state. Filters change the displayed totals; wealth balances remain manually maintained. Permission-denied errors now identify missing Firestore access separately from an empty account. The wealth subcollection still requires owner-only deployed rules before it can be used.

- Date: 2026-11-25
- Summary: Added a protected manual Wealth page at `/wealth`, with asset and debt records, estimated net worth, liquid cash, investment totals and asset distribution.
- Data: `users/{uid}/wealthEntries/{entryId}` stores name, kind, category, original-currency amount, currency, liquidity flag and valuation timestamp. Values are manually updated and are not linked to transactions. Conversion uses existing exchange rates and is an estimate.
- Deployment prerequisite: Verify and update the live Firestore rules to allow access to `users/{uid}/wealthEntries/{entryId}` only when `request.auth.uid == uid`; rules are not present in this repository and have not been deployed or verified. Existing account deletion does not remove this subcollection; implement trusted recursive cleanup before production rollout. Investment returns and valuation history are not yet implemented.

- Date: 2026-09-09
- Summary: Added a temporary analysis-adjustment mode on Dashboard and Analytics. Users can exclude or include individual transactions from the current filtered analysis without editing, deleting, or persisting any transaction data.
- Files/areas changed: `src/components/TransactionAdjustmentModal.jsx`, `src/components/DashboardComponents/RecentTransactions.jsx`, `src/pages/Dashboard.jsx`, `src/pages/AnalyticsPage.jsx`
- Behavior change: Excluded transactions are removed from Dashboard summary cards, expense breakdowns, budget actuals, Analytics charts and insights, and page-specific calculator shortcuts. On Dashboard, adjustment mode lives inside the existing All Transactions sheet; on Analytics, an options icon opens an adjustment sheet. Both use transparent − and + controls to temporarily remove or restore a row, and show a live expense total while adjustments are made. Tapping the Dashboard adjustment icon again restores all temporarily removed rows before exiting adjustment mode. Exclusions also clear automatically when the page filter or period changes or is reset.
- Schema/API/env change: None. Exclusion identifiers exist only in page-local React state and are never written to Firestore.
- Risks or migration notes: This is intentionally not a reconciliation, archive, or permanent exclusion feature. Refreshing the page also clears the adjustment state.

- Date: 2026-07-13
- Summary: Fixed dashboard budget actual recalculation, added transaction descriptions to dashboard transaction views, improved analytics mobile readability and insight accuracy, expanded saved period preferences into an app-wide default period used by Dashboard, Analytics, and transaction views, moved total-income editing into Settings, added dashboard weekly drill-down with all-time pagination protection, replaced email drafts with a Brevo-backed email server, tightened notification behavior, and converted all stored money values to an NGN-base plus display-currency model.
- Files/areas changed: `src/pages/Dashboard.jsx`, `src/components/DashboardComponents/SummaryCard.jsx`, `src/components/DashboardComponents/ExpenseBreakdown.jsx`, `src/components/DashboardComponents/RecentTransactions.jsx`, `src/pages/AnalyticsPage.jsx`, `src/components/AnalyticsPageComponent/OverviewCharts.jsx`, `src/components/AnalyticsPageComponent/DetailedInsights.jsx`, `src/components/AnalyticsPageComponent/FilterModal.jsx`, `src/pages/SettingsPage.jsx`, `src/components/SettingsPageComponents/AnalyticsPreferencesSection.jsx`, `src/components/SettingsPageComponents/IncomeAdjustmentSection.jsx`, `src/components/SettingsPageComponents/NotificationSettingsSection.jsx`, `src/components/NotificationManager.jsx`, `src/Context/CurrencyContext.jsx`, `src/utils/settingsDefaults.js`, `src/utils/notificationUtils.js`, `src/App.jsx`, `server/emailServer.js`, `vite.config.js`, `package.json`
- Behavior change: Budget rows now recompute `actual` spending from the latest expense-category totals whenever transactions or budgets change. Transaction descriptions now render in dashboard transaction views when present. Dashboard and Analytics now hydrate from the same saved default app period in Settings, their filter resets return to that saved period, and dashboard weekly charts plus recent transaction views now respect the active date range instead of a month-only filter. The dashboard period banner was removed, total-income editing moved into a dedicated Settings section, and the weekly expense chart now drills from weeks into days with a back action and paginated week windows for long ranges such as all time. Notification settings now include real Brevo-backed email sends, daily activity reminders, end-of-day expense reports, browser push permission flow, and development-only test email/push actions. Manual entry, budget targets, and income-cycle settings now display in the selected currency while persisting NGN values under the hood.
- Schema/API/env change: Added `BREVO_API_KEY`, `BREVO_FROM_EMAIL`, `BREVO_FROM_NAME`, optional `EMAIL_SERVER_PORT`, and a local/server-side `/api/notifications/email` endpoint.
- Risks or migration notes: Budgets still use client-side category-name matching, so mismatched category labels will still prevent a budget from tracking a transaction. Analytics recommendations remain heuristic client-side guidance rather than formal financial advice. Push notifications require browser permission and only work while the app can evaluate notification conditions. Brevo email delivery is real now, but it is still client-triggered rather than centrally scheduled, and the new email endpoint should be hardened before production use.

## DOCUMENTATION UPDATE PROTOCOL
All future agents and developers must update `SPENDXP_PROJECT_DOCUMENTATION.md` after every meaningful change to the project.

You must update this document when any of the following changes occur:
- New features
- Refactors
- Bug fixes that change behavior or assumptions
- Dependency additions, removals, or upgrades
- Database or schema changes
- Environment variable changes
- Architecture changes
- API changes
- UI or UX changes
- Route changes
- Auth-flow changes
- Settings, analytics, dashboard, or transaction logic changes

### Required update steps
1. Re-read the affected code paths after making the change
2. Update the relevant sections of this document
3. Add an entry to the changelog section
4. If behavior was only inferred and not executed locally, say so explicitly
5. If a change introduces new risk, call it out in the strengths/weaknesses, security, or performance sections as appropriate

### Documentation quality rule
This file is the canonical onboarding and continuity artifact for SPENDXP. Future agents should treat stale documentation as a bug. If code and documentation disagree, either fix the code or fix the documentation in the same iteration.

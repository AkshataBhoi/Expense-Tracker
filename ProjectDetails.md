# SPEND — Project Analysis & Implementation Status (`ProjectDetails.md`)

**Project Name:** SPEND (Personal Expense Tracker)  
**Architecture:** MERN Stack — MongoDB (Mongoose), Express.js, React 18 + TypeScript (Vite + Tailwind CSS), Node.js  
**Analysis Scope:** Full repository inspection of `backend/`, `frontend/`, `package.json`, and `SPEND_System_Design_Documentation.md`  

---

## 1. Executive Summary

The **SPEND** project has a functional **core MERN foundation** with working JWT authentication, MongoDB/Mongoose persistence, user-scoped REST APIs for five core financial entities (**Transactions, Categories, Accounts, Budgets, Recurring Payments**), and a modern responsive React + TypeScript frontend featuring a live dashboard, charts, filters, and optimistic CRUD updates.

However, the project is **mid-development** and requires targeted fixes and completions before it is production-ready:
- **Several built frontend pages are disabled/commented out** (`CashFlowPage`, `ReportsPage`, `GoalsPage`), while mobile navigation still links to them.
- **Financial Goals** has a UI (`GoalsPage.tsx`) and in-memory state (`DataContext.tsx`) only, with **no backend model, controller, or routes**.
- **Settings & Profile updates** (`SettingsPage.tsx`) are UI-only and do not persist to MongoDB.
- **Critical backend & calculation gaps** exist: `createTransaction` currently uses an unvalidated debug version; transactions do not update account balances; budgets calculate against all-time expenses instead of monthly/yearly periods; trend percentages on dashboard stat cards are hardcoded; and logging in after initial mount does not automatically re-trigger `DataContext` data fetching without a reload.
- **Testing, linting setup, security hardening, and deployment configuration** have not been implemented yet.

---

## 2. Tech Stack & Workspace Structure

### Root Workspace (`package.json`)
- Contains only `@types/react` (`^18.3.31`) and `@types/react-dom` (`^18.3.7`) in `devDependencies`.
- No root orchestration scripts (`dev`, `build`, `test`) exist yet.
- Existing architecture documentation: `SPEND_System_Design_Documentation.md` (1,258 lines — HLD, LLD, schemas, API spec).

### Backend (`backend/`)
- **Runtime & Framework:** Node.js (ESM `"type": "module"`), Express `^4.19.2`
- **Database:** MongoDB `^7.5.0` / Mongoose `^8.4.0`
- **Auth & Security:** `bcryptjs` `^2.4.3`, `jsonwebtoken` `^9.0.2`, `cors` `^2.8.5`, `dotenv` `^16.4.5`
- **Validation (installed, unused):** `express-validator` `^7.1.0`
- **Scripts:** `start` (`node src/server.js`), `dev` (`nodemon src/server.js`)

### Frontend (`frontend/`)
- **Framework & Build:** React `^18.3.1`, TypeScript `^5.9.3`, Vite `^5.2.11` (port `3000`)
- **Styling & Icons:** Tailwind CSS `^3.4.3`, `lucide-react` `^0.378.0`
- **Routing, HTTP & Charts:** `react-router-dom` `^6.23.1`, `axios` `^1.6.8`, `recharts` `^2.12.7`
- **Scripts:** `dev` (`vite`), `build` (`tsc && vite build`), `lint` (configured in `package.json`, though ESLint is not installed in `devDependencies`), `preview` (`vite preview`)

---

## 3. What Is Completed (Done So Far)

### 3.1 Backend Completed Work

| Area | Files | Implemented Capabilities |
|---|---|---|
| **Server & DB Bootstrap** | `backend/src/server.js`, `backend/src/app.js`, `backend/src/config/db.js` | Express app setup, `cors()`, `express.json()`, `dotenv`, MongoDB connection via `connectDB`, health endpoint `GET /api/health`. |
| **Error & Auth Middleware** | `backend/src/middleware/authMiddleware.js`, `backend/src/middleware/errorMiddleware.js` | JWT Bearer verification (`protect`), `isValidObjectId`, `sanitizeUpdateBody`, `handleDbError` (ValidationError, CastError, duplicate key 11000), global `notFound` & `errorHandler`. |
| **Mongoose Models** | `backend/src/models/*.js` | 6 schemas defined: `User` (bcrypt password hashing + `matchPassword`), `Account`, `Category`, `Budget`, `Recurring`, `Transaction` (indexed on `user`, `category`, `date`, and `{ user: 1, date: -1 }`). |
| **Authentication API** | `backend/src/controllers/authController.js`, `backend/src/routes/authRoutes.js` | `POST /api/auth/register` (validates fields, prevents duplicate emails, hashes password, **auto-seeds 13 default categories & 4 default accounts** via `seedDefaultsForUser`), `POST /api/auth/login`, `GET /api/auth/profile` (protected). |
| **Transactions API** | `backend/src/controllers/transactionController.js`, `backend/src/routes/transactionRoutes.js` | User-scoped `GET /api/transactions` (sorted newest first), `POST /api/transactions`, `PUT /api/transactions/:id`, `DELETE /api/transactions/:id`. |
| **Accounts API** | `backend/src/controllers/accountController.js`, `backend/src/routes/accountRoutes.js` | Full user-scoped CRUD: `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`. |
| **Categories API** | `backend/src/controllers/categoryController.js`, `backend/src/routes/categoryRoutes.js` | Full user-scoped CRUD: `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`. |
| **Budgets API** | `backend/src/controllers/budgetController.js`, `backend/src/routes/budgetRoutes.js` | Full user-scoped CRUD: `GET /`, `GET /:id`, `POST /` (upserts by `{ user, category }`), `PUT /:id`, `DELETE /:id`. |
| **Recurring API** | `backend/src/controllers/recurringController.js`, `backend/src/routes/recurringRoutes.js` | Full user-scoped CRUD: `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`. |
| **Dashboard API** | `backend/src/controllers/dashboardController.js`, `backend/src/routes/dashboardRoutes.js` | Protected endpoints `GET /api/dashboard`, `GET /api/dashboard/summary`, `GET /api/dashboard/upcoming-recurring`. |

### 3.2 Frontend Completed Work

| Area | Files | Implemented Capabilities |
|---|---|---|
| **Core App & Routing** | `frontend/src/App.tsx`, `frontend/src/routes/AppRoutes.tsx` | Provider hierarchy (`ToastProvider` -> `AuthProvider` -> `DataProvider`), public `/login` & `/register`, `ProtectedLayout` redirecting unauthenticated users to `/login`. |
| **API Layer & Auth State** | `frontend/src/services/*.ts`, `frontend/src/context/AuthContext.tsx` | Axios instance with `VITE_API_URL` / `http://localhost:5000/api` base URL, automatic Bearer token injection, 401 localStorage cleanup, and service wrappers for `auth`, `transaction`, `account`, `category`, `budget`, `recurring`. |
| **Centralized Data Layer** | `frontend/src/context/DataContext.tsx`, `frontend/src/utils/calculations.ts`, `frontend/src/utils/formatters.ts` | Parallel initial fetch (`Promise.all`) for transactions, categories, accounts, budgets, recurring; optimistic create/update/delete with rollback + toast alerts; `INR` (`₹`) & date formatting; client-side analytics (`summary`, `categorySpending`, `monthlyTrends`, `weeklySpending`, `updatedBudgets`). |
| **Layout & Notifications** | `frontend/src/components/layout/*`, `frontend/src/context/ToastContext.tsx` | Desktop `Sidebar`, mobile `MobileNav` drawer, sticky `Navbar` with date-range selector (`7D`, `30D`, `3M`, `6M`, `1Y`, `ALL`), and `NotificationDropdown` dynamically computing alerts from `recurring` dues (overdue / due within 7 days). |
| **Auth Pages** | `frontend/src/pages/LoginPage.tsx`, `frontend/src/pages/RegisterPage.tsx` | Connected to `/api/auth/login` and `/api/auth/register` with loading and inline error states. |
| **Dashboard Page** | `frontend/src/pages/DashboardPage.tsx`, `components/dashboard/*`, `components/charts/*` | `StatCards`, `MonthlyTrendChart`, `BudgetProgress` (SVG progress ring + top 4 categories), `ExpenseDistributionChart` (donut + legend), `IncomeVsExpensesChart` (bar chart), `TransactionsTable` (latest 6 rows), `QuickInsights`, `UpcomingRecurring`. |
| **Transactions Management** | `frontend/src/pages/TransactionsPage.tsx`, `components/transactions/*` | Filter bar (`TransactionFilters`: search query, type pills, category dropdown, reset), responsive table/cards (`TransactionsTable`) with inline delete confirmation, and global `TransactionFormModal` supporting both Add and Edit. |
| **Accounts Page** | `frontend/src/pages/AccountsPage.tsx` | Liquid assets, credit card liabilities, and net worth summary cards; account cards grid; Add Account modal and Delete Account confirmation. |
| **Budgets Page** | `frontend/src/pages/BudgetsPage.tsx` | Overall monthly budget summary (Total Budget, Already Spent, Remaining/Over Budget, progress bar), per-category budget cards with `On Track` / `Near Limit` / `Exceeded` badges, and Set Category Budget modal. |
| **Recurring Payments Page** | `frontend/src/pages/RecurringPage.tsx` | Summary cards (Total count, Scheduled amount, Attention needed), status-aware recurring payment cards (`Overdue`, `Due Soon`, `Upcoming`, `Scheduled`), and Add Recurring Payment modal. |

---

## 4. Partially Built, Disabled, or Mock-Only Features

| Feature | Current State | What Is Missing / Disconnected |
|---|---|---|
| **Cash Flow Page** | `frontend/src/pages/CashFlowPage.tsx` is built (inflow/outflow/net cards + `IncomeVsExpensesChart` + `MonthlyTrendChart`). | Commented out in `AppRoutes.tsx` and `Sidebar.tsx`, but **still active in `MobileNav.tsx`** (clicking it on mobile redirects to `/dashboard`). |
| **Reports Page** | `frontend/src/pages/ReportsPage.tsx` is built (`ExpenseDistributionChart`, `TopCategoriesChart`, category breakdown table, `window.print()` export). | Commented out in `AppRoutes.tsx` and `Sidebar.tsx`, but **still active in `MobileNav.tsx`**. `Status` column is hardcoded to `Active`. |
| **Financial Goals** | `frontend/src/pages/GoalsPage.tsx` and `DataContext.tsx` (`goals`, `addGoal`) exist in memory only. | Commented out in `AppRoutes.tsx` and `Sidebar.tsx`. **No backend `Goal` model, controller, routes, or `goal.service.ts`**. `goals` starts as `[]`, "+ Add Savings" button has no handler, and there is no edit/delete goal flow. |
| **Settings Page** | `frontend/src/pages/SettingsPage.tsx` renders Name, Email, and Base Currency inputs. | `handleSave` only shows a temporary 2.5s success banner. No backend `PUT /api/auth/profile` or password-change endpoint, no `AuthContext` update, and Base Currency is not wired to `formatCurrency` (hardcoded to `INR` / `₹`). |
| **Categories Management UI** | Backend `/api/categories` CRUD and `DataContext` methods (`addCategory`, `updateCategory`, `deleteCategory`) exist. | No frontend page or modal exists for users to create, edit, or delete custom categories or edit `budgetLimit` / colors. |
| **Edit/Delete UI Gaps on Existing Pages** | Backend + `DataContext` already support `updateAccount`, `updateBudget`, `deleteBudget`, `updateRecurring`, `deleteRecurring`. | `AccountsPage.tsx` has the Edit (`Pencil`) button commented out; `BudgetsPage.tsx` has no Edit/Delete controls; `RecurringPage.tsx` has no Edit/Pause/Mark-Paid/Delete controls and has Payment Method / Auto-pay fields commented out. |
| **Dashboard Extra Charts** | `WeeklySpendingChart.tsx` and `TopCategoriesChart.tsx` are implemented. | Both are commented out in `DashboardPage.tsx`, and the Recurring Payments card in `QuickInsights.tsx` is commented out. |
| **Backend Dashboard Endpoints** | `GET /api/dashboard`, `/summary`, `/upcoming-recurring` exist in `dashboardController.js`. | Frontend never calls them (all calculations are done client-side); `/category-spending` and `/monthly-trends` from `SPEND_System_Design_Documentation.md` are not implemented on the backend. |
| **Unused Template / Debug Files** | `frontend/src/data/mockData.ts`, `backend/test-db.js`, `frontend/src/ambient.d.ts` (0B). | `mockData.ts` is unused dead code; `test-db.js` inserts a dummy `Account` without cleanup. |

---

## 5. Known Bugs, Security Gaps & Technical Debt Observed

### Critical / High Priority
1. **Unvalidated `createTransaction` in `backend/src/controllers/transactionController.js`:**
   - The validated version (lines 23–49) is commented out and replaced (lines 50–75) by a debug handler with `console.log` statements that spreads `...req.body` directly into `Transaction.create({ ...req.body, user: req.user._id })` without `validateRequired`, positive amount checks, or `sanitizeUpdateBody`.
2. **Post-Login / Logout Data Sync Bug (`frontend/src/context/DataContext.tsx` & `api.ts`):**
   - `DataContext` fetches data only on mount (`useEffect(() => { refreshAll(); }, [refreshAll])`) and does **not** observe `isAuthenticated` / `user` from `AuthContext`. Logging in from `/login` without a full page reload does not trigger `refreshAll()`, and `logout()` does not clear in-memory `DataContext` arrays.
   - `api.ts` clears `localStorage` on HTTP 401, but does not sync `AuthContext` state or redirect to `/login`.
3. **Account Balances Disconnected from Transactions:**
   - Adding, updating, or deleting a transaction does not adjust the chosen `Account`'s `balance` on the backend or in `DataContext`.
   - `Transaction`, `Budget`, and `Recurring` link to `Category` and `Account` by string name rather than `ObjectId` references (contrary to `SPEND_System_Design_Documentation.md`), risking orphaned references if a category or account is renamed/deleted.
4. **Budget Period & Filtering Accuracy (`DataContext.tsx`, `BudgetsPage.tsx`, `BudgetProgress.tsx`):**
   - `updatedBudgets` and `totalSpent` sum **all-time** expense transactions instead of filtering by the budget's period (current month for `monthly`, current year for `yearly`).
   - `calculateFinancialSummary` clamps `budgetRemaining` with `Math.max(0, totalBudgetLimit - totalExpense)` instead of surfacing negative over-budget amounts.

### Medium Priority
5. **Hardcoded Dashboard Trends (`calculations.ts` & `StatCards.tsx`):**
   - `calculateFinancialSummary` hardcodes `incomeChangePercentage: 12.5` and `expenseChangePercentage: -8.4`; `StatCards.tsx` hardcodes `+12.4%` on Total Balance rather than comparing current vs. previous period transactions.
6. **Multi-Year Collision in `calculateMonthlyTrends` (`calculations.ts`):**
   - Buckets transactions by 3-letter month name only (`Jan`, `Feb`, ...) without year, so transactions from the same month in different years merge together.
7. **Frontend Form & Auth Polish Bugs:**
   - `LoginPage.tsx` pre-fills `arjun@spend.com` / `password123` and shows `'Registration failed'` as the login error fallback message (lines 29, 34).
   - `BudgetsPage.tsx` and `RecurringPage.tsx` initialize category state before async categories load from the backend, so the selected option and state can diverge on first submit if unchanged.
   - `Navbar.tsx` has unused `location` (`useLocation()`) and commented-out `pageConfig`.
8. **Backend Robustness & Contract Gaps:**
   - `authMiddleware.js` has unreachable lines 72–73 (`req.user = user; return next();`) and no startup check ensuring `process.env.JWT_SECRET` is defined.
   - `transactionRoutes.js` lacks `GET /api/transactions/:id` and server-side filtering/pagination query params (`type`, `category`, `account`, `startDate`, `endDate`, `search`, `page`, `limit`).
   - `Recurring.nextDate` is stored as a `String` instead of `Date`, and there is no mechanism (manual "Mark as Paid" or scheduled job) to generate a `Transaction` and advance `nextDate` when a recurring payment recurs.
   - `express-validator` is installed in `backend/package.json` but unused; security middleware (`helmet`, `express-rate-limit`) and environment templates (`.env.example`) are missing.

---

## 6. Roadmap: What Still Needs To Be Done

### Phase 1 — Stabilize Core Bugs & Security (Immediate)
- [ ] Restore validated & sanitized `createTransaction` in `backend/src/controllers/transactionController.js` and remove debug `console.log` statements.
- [ ] Fix `DataContext.tsx` to watch `isAuthenticated` from `AuthContext` (auto-fetch on login, clear state on logout) and wire 401 handling cleanly.
- [ ] Remove hardcoded credentials and wrong `'Registration failed'` copy in `frontend/src/pages/LoginPage.tsx`.
- [ ] Remove dead code in `backend/src/middleware/authMiddleware.js` (lines 72–73) and add a startup assertion for `JWT_SECRET` & `MONGO_URI`.
- [ ] Align `MobileNav.tsx` with `AppRoutes.tsx` / `Sidebar.tsx` (either re-enable `/cash-flow`, `/reports`, `/goals` routes or remove dead mobile links).

### Phase 2 — Financial Data Integrity & Calculation Fixes
- [ ] Sync `Account.balance` when completed transactions are created, updated, or deleted (using MongoDB transactions/atomic `$inc` updates where appropriate).
- [ ] Fix `updatedBudgets` and `BudgetsPage` / `BudgetProgress` to scope expense totals to the active budget period (current month/year) rather than all-time history.
- [ ] Replace hardcoded trend percentages in `calculations.ts` and `StatCards.tsx` with real period-over-period calculations.
- [ ] Key `calculateMonthlyTrends` by `YYYY-MM` before formatting display labels so multi-year data does not collide.
- [ ] Consider migrating string-based `category` / `account` links (or adding cascade/rename sync) to prevent orphaned records.

### Phase 3 — Complete Pending & Partial Modules
- [ ] **Goals Module (Full-Stack):** Create `backend/src/models/Goal.js`, `goalController.js`, `goalRoutes.js`, `frontend/src/services/goal.service.ts`, wire CRUD + "+ Add Savings" in `DataContext.tsx` & `GoalsPage.tsx`, and re-enable `/goals` route & sidebar item.
- [ ] **Settings & Profile Persistence:** Implement `PUT /api/auth/profile` and `PUT /api/auth/password` on the backend; persist user profile updates and preferred currency in MongoDB + `AuthContext`; make `formatCurrency` respect the user's selected currency.
- [ ] **Categories Management:** Add a Categories view or modal (leveraging existing `/api/categories` endpoints) so users can add/edit/delete custom categories and colors.
- [ ] **Complete CRUD UI on Accounts, Budgets & Recurring:**
  - Enable Edit Account modal in `AccountsPage.tsx`.
  - Add Edit/Delete actions to budget cards in `BudgetsPage.tsx`.
  - Add Edit/Pause/Delete/Mark-as-Paid actions (plus Payment Method & Auto-pay fields) in `RecurringPage.tsx`, advancing `nextDate` and optionally creating a `Transaction` when paid.
- [ ] **Re-enable Analytics Pages:** Review and re-enable `CashFlowPage` and `ReportsPage` in `AppRoutes.tsx` and `Sidebar.tsx` (and decide whether to enable `WeeklySpendingChart` / `TopCategoriesChart` on `DashboardPage.tsx`), plus add CSV/JSON export alongside `window.print()`.

### Phase 4 — API Completeness, Validation & Performance
- [ ] Add `GET /api/transactions/:id` and server-side query filtering, sorting, and pagination (`page`, `limit`, `startDate`, `endDate`, `type`, `category`, `search`) on `GET /api/transactions`.
- [ ] Wire `express-validator` schemas across all routes, plus `helmet` and `express-rate-limit` (especially on `/api/auth/*`).
- [ ] Align or utilize `dashboardController.js` aggregation endpoints (`/api/dashboard/category-spending`, `/monthly-trends`) if moving heavy analytics server-side.
- [ ] Clean up leftover files (`frontend/src/data/mockData.ts`, `backend/test-db.js`, empty `frontend/src/ambient.d.ts`).

### Phase 5 — Testing, Tooling & Deployment Readiness
- [ ] Install and configure ESLint in `frontend/` so `npm run lint` works, and add root `package.json` scripts (e.g., `concurrently` for running backend + frontend together).
- [ ] Add backend integration tests (Jest/Vitest + Supertest + in-memory MongoDB) covering auth isolation, validation, and financial calculations.
- [ ] Add frontend unit/component tests (Vitest + React Testing Library) and end-to-end tests (Playwright/Cypress).
- [ ] Add `.env.example` files for both `backend/` and `frontend/`, tighten CORS `origin` allowlist for production, and add deployment configs (e.g., Vercel for `frontend/`, Render/Railway/Fly for `backend/`, MongoDB Atlas).

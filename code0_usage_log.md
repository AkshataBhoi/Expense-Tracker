# Code0 (VS Code Extension) Usage Log

**Project:** Expense Tracker (MERN Stack)  
**Project Path:** `F:\Expense-Tracker`  
**Extension Used:** [Code0](https://marketplace.visualstudio.com/items?itemName=frigga.code0)  
**Mode:** Strictly Read-Only Analysis (No source code files were modified, created, or deleted by Code0)

---

## Activity 1: Application Understanding & Data Flow Audit

### Problem / Goal
Analyze the Expense Tracker MERN project structure and trace the complete data flow for adding and displaying an expense—from React form submission to the Express API route, MongoDB/Mongoose schema, and UI state update—while identifying weak spots without altering source code.

### How Code0 Helped
- Located and inspected the local project structure at `F:/Expense-Tracker` (`frontend` and `backend`).
- Traced the end-to-end transaction data flow: `TransactionFormModal.tsx` → `transaction.service.ts` → `transactionController.js` → `Transaction` Mongoose model.
- Reviewed state management inside `DataContext.tsx` and supporting backend middleware (`app.js`, `authMiddleware.js`, `errorMiddleware.js`, `accountBalance.js`).
- Compiled a structured verification checklist covering validation, endpoints, indexing, optimistic updates, error handling, and balance calculations.

### What I Independently Verified
- [x] Frontend form validation in `TransactionFormModal` handles required fields and type validation.
- [x] Backend API endpoints exist and match: `GET /transactions`, `POST /transactions`, `PUT /transactions/:id`, and `DELETE /transactions/:id`.
- [x] `Transaction` model includes required fields with validation rules (`description`, `amount > 0`, valid `type`).
- [x] Mongoose schema has proper indexing on `user`, `date`, and `category` fields.
- [x] `DataContext` manages optimistic UI updates with rollback on API failure.
- [x] Error handling includes status code checks and appropriate error messages.
- [x] Account balance calculations are integrated with transaction creation and updates.
- [x] UI state stays synchronized with the backend via `refreshAll()` and individual operation callbacks.

### Final Outcome
Read-only audit completed with zero modifications to any source files. Gained a clear map of the full request lifecycle and state synchronization flow.

---

## Activity 2: API Validation & Database Edge Cases Review

### Problem / Goal
Identify missing validation checks or edge cases across the Express backend routes/controllers and the Mongoose `Transaction` schema.

### How Code0 Helped
Highlighted three concrete backend validation gaps:
1. **Unverified Category Reference:** The `Transaction` schema only requires `category` to be a non-empty string; it does not verify that the category exists in the `Category` collection or restrict it to known values.
2. **Loose Amount Coercion:** `createTransaction` coerces `amount` using `Number(req.body.amount)`, meaning unexpected inputs like `true` or `[5]` can pass as finite positive numbers instead of being rejected.
3. **Implicit Update Validation:** `updateTransaction` does not explicitly validate optional fields (`description`, `category`, `merchant`, `date`, or `account`); invalid values are only caught indirectly by Mongoose validation during `save()`.

### What I Independently Verified
- Checked `createTransaction` and `updateTransaction` handlers in `transactionController.js`.
- Reviewed the `Transaction` Mongoose schema constraints to confirm how `category` and `amount` are typed and validated.

### Final Outcome
Documented all three edge cases as actionable hardening recommendations for future API improvements without modifying working backend files.

---

## Activity 3: Debugging UI Dropdown Rendering (`Category` & `Account Type`)

### Problem / Goal
Diagnose why the `"Category"` and `"Account Type"` fields in the Expense Tracker form were not rendering as populated `<select>` dropdowns with their code-defined default values on initial load.

### How Code0 Helped
Pinpointed three root causes in the React form component:
1. **Empty Initial Option Lists:** The `<select>` options are built from `filteredCategories` and `availableAccounts`, which derive from backend collections and are still empty on the first render.
2. **Delayed Default Assignment:** Default values (`"Food & Dining"`, `"HDFC Salary Account"`) are only applied inside a `useEffect` after the async data refresh, while the `<select>` value is bound to local state—so the defaults aren't displayed until that effect runs.
3. **Missing Existence Validation:** The form relies on local state and dynamic option lists without verifying that the selected category or account exists in the database, allowing stale or invalid selections to render silently.

### What I Independently Verified
- Inspected the `<select>` binding, `filteredCategories` / `availableAccounts` derivation, and `useEffect` initialization inside `TransactionFormModal.tsx`.
- Checked how initial render behaves before async backend data arrives.

### Final Outcome
Root cause clearly isolated in read-only mode, enabling a targeted fix without breaking existing styling, form state, or submit logic.

---

## Activity 4: API Test Case Generation (`POST /api/transactions`)

### Problem / Goal
Generate quick, concrete test payloads (one valid and one invalid) with expected HTTP status codes to verify the `POST /api/transactions` endpoint.

### How Code0 Helped
Generated two ready-to-use JSON test payloads:

**1. Valid Payload — `POST /api/transactions`** *(Expected: `201 Created`, requires `Authorization: Bearer <token>`)*
```json
{
  "description": "Grocery shopping",
  "amount": 45.50,
  "type": "expense",
  "category": "Food & Dining",
  "account": "HDFC Salary Account",
  "paymentMethod": "UPI",
  "date": "2024-01-15",
  "merchant": "Local Grocery",
  "status": "completed"
}
```

**2. Invalid Payload — `POST /api/transactions`** *(Expected: `400 Bad Request` — missing required fields / non-positive amount / invalid category)*
```json
{
  "description": "",
  "amount": -10,
  "type": "expense",
  "category": ""
}
```

### What I Independently Verified
- Verified the payload keys match the `Transaction` schema fields and controller expectations.
- Ready to test both payloads directly via Postman / Thunder Client against the running backend to confirm `201` and `400` responses.

### Final Outcome
Obtained clear, repeatable test cases to validate API input handling and authorization without editing any project code.
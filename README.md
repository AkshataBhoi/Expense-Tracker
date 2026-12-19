# Expense Tracker (MERN Stack)

A full-stack Expense Tracker application built with **React (TypeScript)**, **Node.js**, **Express**, and **MongoDB (Mongoose)**. It allows users to securely record, categorize, update, and monitor their income and expenses with real-time account balance synchronization.

---

## Features

- **Transaction Management:** Create, view, edit, and delete income and expense transactions (`TransactionFormModal.tsx`).
- **Categorized & Account-Based Tracking:** Organize transactions by category (e.g., *Food & Dining*) and account (e.g., *HDFC Salary Account*) with payment method support (e.g., *UPI*).
- **Optimistic UI & State Sync:** Managed via React `DataContext` with rollback support on API failure and `refreshAll()` synchronization.
- **Automated Account Balance Updates:** Backend balance calculation utility keeps account totals aligned with every transaction change.
- **Authentication & Error Handling:** Secured API routes with JWT middleware (`authMiddleware.js`) and centralized error handling (`errorMiddleware.js`).

---

## Tech Stack

- **Frontend:** React, TypeScript, Context API
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **Development Assistance:** [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)

---

## Project Structure

```text
Expense-Tracker/
├── backend/
│   ├── app.js
│   ├── controllers/
│   │   └── transactionController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   └── Transaction.js
│   └── utils/
│       └── accountBalance.js
├── frontend/
│   └── src/
│       ├── components/
│       │   └── TransactionFormModal.tsx
│       ├── context/
│       │   └── DataContext.tsx
│       └── services/
│           └── transaction.service.ts
├── CODE0_USAGE_LOG.md
└── README.md
```

---

## Core API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/transactions` | Fetch all user transactions | Yes |
| `POST` | `/api/transactions` | Create a new transaction | Yes |
| `PUT` | `/api/transactions/:id` | Update an existing transaction | Yes |
| `DELETE` | `/api/transactions/:id` | Delete a transaction | Yes |

### Sample Request (`POST /api/transactions`)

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

---

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/Expense-Tracker.git
cd Expense-Tracker
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in `backend/` with your environment variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```
Start the backend server:
```bash
npm start
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

---

## Code0 (VS Code Extension) Usage Log

As part of the development and review process, [Code0](https://marketplace.visualstudio.com/items?itemName=frigga.code0) was used in **strictly read-only mode** across 4 activities:

1. **Application Understanding & Data Flow Audit** — Mapped the full lifecycle from `TransactionFormModal.tsx` through `DataContext`, Express routes, and the Mongoose `Transaction` model.
2. **API Validation & Database Edge Cases Review** — Identified validation gaps around category references, strict `amount` coercion, and optional update fields.
3. **Debugging UI Dropdown Rendering** — Diagnosed initial render timing issues with `filteredCategories`, `availableAccounts`, and `useEffect` defaults.
4. **API Test Case Generation** — Generated valid (`201 Created`) and invalid (`400 Bad Request`) JSON payloads for verifying `POST /api/transactions`.

For the complete breakdown—including how Code0 helped, what was independently verified, and the final outcome—see **[`CODE0_USAGE_LOG.md`](./CODE0_USAGE_LOG.md)**.

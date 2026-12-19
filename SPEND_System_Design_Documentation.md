# SPEND — System Design & API Documentation

**Project:** SPEND  
**Project Type:** Full-Stack Personal Expense Tracker  
**Architecture:** MERN-style web application with a centralized frontend data layer and REST API backend  
**Document Version:** 1.0  
**Status:** Working API endpoints / active development

---

# 1. Project Overview

SPEND is a personal expense-tracking application designed to help users record, organize, analyze, and manage their finances from a single dashboard.

The application focuses on:

- Expense and income tracking
- Category-based spending analysis
- Budget management
- Recurring payments
- Accounts
- Dashboard analytics
- Transaction history
- Notifications for upcoming recurring payments
- Responsive financial dashboard

The application is designed around real financial data rather than static dashboard values.

---

# 2. Core Modules

SPEND currently revolves around the following modules:

1. Authentication
2. Dashboard
3. Transactions
4. Categories
5. Accounts
6. Budgets
7. Recurring Transactions
8. Notifications
9. Analytics / Reports

---

# 3. High-Level Design (HLD)

## 3.1 Architecture

SPEND follows a modular full-stack architecture:

```text
                    +----------------------+
                    |      SPEND UI       |
                    | React + TypeScript  |
                    +----------+-----------+
                               |
                         HTTP / REST
                               |
                    +----------v-----------+
                    |    API / Backend     |
                    | Node.js + Express    |
                    +----------+-----------+
                               |
              +----------------+----------------+
              |                |                |
        Authentication     Business Logic    Validation
              |                |                |
              +----------------+----------------+
                               |
                    +----------v-----------+
                    |      MongoDB          |
                    |   Persistent Data     |
                    +----------------------+
```

The frontend is responsible for presentation and user interaction.

The backend is responsible for:

- Authentication
- Authorization
- Validation
- Business rules
- CRUD operations
- Financial calculations where applicable
- Persistence

MongoDB is the persistent data store.

---

# 4. HLD Module Architecture

## 4.1 Authentication Module

Responsibilities:

- User registration
- Login
- Logout
- Authentication state
- Protected application access

---

## 4.2 Dashboard Module

The Dashboard is the primary overview page.

Responsibilities:

- Display total income
- Display total expenses
- Display current balance
- Display budget status
- Display spending distribution
- Display recent transactions
- Display upcoming recurring payments
- Display relevant notifications
- Display financial trends

The dashboard should consume real application data.

---

## 4.3 Transaction Module

Responsibilities:

- Create transaction
- Read transactions
- Update transaction
- Delete transaction
- Track income
- Track expenses
- Associate transactions with categories
- Associate transactions with accounts
- Filter and search transactions

Transaction data is the primary source for expense analytics.

---

## 4.4 Category Module

Responsibilities:

- Create category
- Read categories
- Update category
- Delete category
- Associate transactions with categories
- Calculate category-wise spending

Example categories:

```text
Food & Dining
Shopping
Bills & Utilities
Transport
Entertainment
Healthcare
Education
Travel
```

---

## 4.5 Account Module

Responsibilities:

- Create account
- Read accounts
- Update account
- Delete/archive account
- Track account balance
- Associate transactions with accounts

Examples:

```text
Cash
Bank Account
Savings
Credit Card
Wallet
```

---

## 4.6 Budget Module

Responsibilities:

- Create budget
- Read budget
- Update budget
- Delete budget
- Track allocated budget
- Calculate amount spent
- Calculate remaining budget
- Display utilization

Core calculation:

```text
remainingBudget = allocatedBudget - totalSpent
```

Important business rule:

```text
Adding an expense MUST NOT increase the allocated budget.
```

Example:

```text
Allocated Budget = ₹20,000
Expenses         = ₹5,000
Remaining        = ₹15,000
```

After another ₹2,000 expense:

```text
Allocated Budget = ₹20,000
Expenses         = ₹7,000
Remaining        = ₹13,000
```

If expenses exceed the budget, SPEND should show the user as over budget rather than artificially increasing the budget.

---

## 4.7 Recurring Transaction Module

Responsibilities:

- Create recurring payment
- Read recurring payments
- Update recurring payment
- Delete recurring payment
- Track frequency
- Track next due date
- Surface upcoming payments

The Dashboard can show payments approaching their due date.

Examples:

```text
Netflix Subscription
Electricity Bill
Rent
Internet Bill
Insurance
```

---

## 4.9 Notification Module

Notifications are intended to surface important financial events.

Current primary use case:

```text
Upcoming recurring payment
```

Examples:

```text
Netflix payment is due tomorrow.
Electricity bill is due in 2 days.
Rent payment is due today.
```

Notifications should be generated from real recurring-payment data.

---

# 5. Main Request Flow

```text
User
  |
  v
React Component
  |
  v
DataContext / API Service
  |
  v
REST API
  |
  v
Express Route
  |
  v
Authentication / Validation Middleware
  |
  v
Controller
  |
  v
Business Logic / Service
  |
  v
Mongoose Model
  |
  v
MongoDB
  |
  v
JSON Response
  |
  v
Frontend State Update
  |
  v
UI
```

---

# 6. Frontend Architecture

The frontend uses a component-based architecture.

Conceptual structure:

```text
src/
│
├── components/
│   ├── dashboard/
│   ├── transactions/
│   ├── budgets/
│   ├── recurring/
│   ├── accounts/│
│   └── common/
│
├── pages/
│   ├── Dashboard
│   ├── Transactions
│   ├── Budget
│   ├── Recurring
│   ├── Accounts
│   └── Categories
│
├── context/
│   └── DataContext
│
├── services/
│   └── API services
│
├── utils/
│   ├── formatters
│   └── calculations
│
└── types/
```

The existing centralized data layer exposes financial entities such as:

```text
Transaction[]
Category[]
Account[]
Budget[]
RecurringTransaction[]
Goal[]
```

Derived dashboard values include:

```text
summary
categorySpending
monthlyTrends
weeklySpending
```

---

# 7. Database Design

## 7.1 Database

**Database:** MongoDB  
**ODM:** Mongoose

MongoDB is suitable for SPEND because financial entities have different attributes and can evolve independently while still being connected through ObjectId references.

---

# 8. Collections

The primary collections are:

```text
users
transactions
categories
accounts
budgets
recurringTransactions
```

A notification collection may be introduced if persistent server-side notifications are required. The current lightweight upcoming-payment notification behavior can remain derived from recurring transaction data.

---

# 9. Users Collection

```text
users
```

Purpose:

Stores authentication and user profile information.

Suggested fields:

| Field | Type | Required | Description |
|---|---|---:|---|
| _id | ObjectId | Yes | Primary key |
| fullName | String | Yes | User name |
| email | String | Yes | Unique email |
| password | String | Yes | Hashed password |
| createdAt | Date | Yes | Creation timestamp |
| updatedAt | Date | Yes | Last update |

Indexes:

```text
email: unique
```

---

# 10. Transactions Collection

```text
transactions
```

Purpose:

Stores income and expense records.

| Field | Type | Required | Description |
|---|---|---:|---|
| _id | ObjectId | Yes | Primary key |
| userId | ObjectId | Yes | Transaction owner |
| amount | Number | Yes | Transaction amount |
| type | String | Yes | income / expense |
| title | String | Yes | Transaction title |
| description | String | No | Optional description |
| categoryId | ObjectId | Yes | Category reference |
| accountId | ObjectId | Yes | Account reference |
| date | Date | Yes | Transaction date |
| createdAt | Date | Yes | Creation timestamp |
| updatedAt | Date | Yes | Last update |

Recommended indexes:

```text
userId
userId + date
userId + categoryId
userId + accountId
userId + type
```

---

# 11. Categories Collection

```text
categories
```

Purpose:

Stores user-specific spending categories.

| Field | Type | Required | Description |
|---|---|---:|---|
| _id | ObjectId | Yes | Primary key |
| userId | ObjectId | Yes | Category owner |
| name | String | Yes | Category name |
| icon | String | No | Category icon |
| color | String | No | UI color |
| createdAt | Date | Yes | Creation timestamp |
| updatedAt | Date | Yes | Last update |

Recommended constraint:

```text
(userId + name) should be unique
```

---

# 12. Accounts Collection

```text
accounts
```

Purpose:

Stores financial accounts used for transactions.

| Field | Type | Required | Description |
|---|---|---:|---|
| _id | ObjectId | Yes | Primary key |
| userId | ObjectId | Yes | Account owner |
| name | String | Yes | Account name |
| type | String | Yes | Account type |
| balance | Number | Yes | Current balance |
| createdAt | Date | Yes | Creation timestamp |
| updatedAt | Date | Yes | Last update |

Examples:

```text
Cash
Bank
Savings
Credit Card
Wallet
```

Recommended indexes:

```text
userId
userId + type
```

---

# 13. Budgets Collection

```text
budgets
```

Purpose:

Stores user-defined spending limits.

| Field | Type | Required | Description |
|---|---|---:|---|
| _id | ObjectId | Yes | Primary key |
| userId | ObjectId | Yes | Budget owner |
| categoryId | ObjectId | No | Optional category budget |
| amount | Number | Yes | Allocated budget |
| period | String | Yes | Monthly / Weekly / Custom |
| startDate | Date | Yes | Budget start |
| endDate | Date | Yes | Budget end |
| createdAt | Date | Yes | Creation timestamp |
| updatedAt | Date | Yes | Last update |

Important:

`spent` should preferably be derived from transactions rather than treated as an independent source of truth.

```text
spent = sum(expenses matching budget scope and period)

remaining = amount - spent
```

This prevents budget values from becoming inconsistent.

---

# 14. Recurring Transactions Collection

```text
recurringTransactions
```

Purpose:

Stores recurring financial commitments.

| Field | Type | Required | Description |
|---|---|---:|---|
| _id | ObjectId | Yes | Primary key |
| userId | ObjectId | Yes | Owner |
| title | String | Yes | Payment name |
| amount | Number | Yes | Payment amount |
| categoryId | ObjectId | No | Category |
| accountId | ObjectId | No | Account |
| frequency | String | Yes | Recurrence frequency |
| nextDueDate | Date | Yes | Next payment date |
| isActive | Boolean | Yes | Active status |
| createdAt | Date | Yes | Creation timestamp |
| updatedAt | Date | Yes | Last update |

Possible frequencies:

```text
daily
weekly
monthly
yearly
```

Recommended indexes:

```text
userId
userId + nextDueDate
userId + isActive
```

---

# 16. Database Relationships

```text
USER
 |
 +----< TRANSACTIONS
 |
 +----< CATEGORIES
 |
 +----< ACCOUNTS
 |
 +----< BUDGETS
 |
 +----< RECURRING TRANSACTIONS


CATEGORY
 |
 +----< TRANSACTIONS

ACCOUNT
 |
 +----< TRANSACTIONS

CATEGORY
 |
 +----< RECURRING TRANSACTIONS

ACCOUNT
 |
 +----< RECURRING TRANSACTIONS
```

---

# 17. ER-Style Mermaid Diagram

```mermaid
erDiagram

    USER ||--o{ TRANSACTION : owns
    USER ||--o{ CATEGORY : creates
    USER ||--o{ ACCOUNT : owns
    USER ||--o{ BUDGET : creates
    USER ||--o{ RECURRING_TRANSACTION : creates
    USER ||--o{ GOAL : creates

    CATEGORY ||--o{ TRANSACTION : categorizes
    ACCOUNT ||--o{ TRANSACTION : records

    CATEGORY ||--o{ RECURRING_TRANSACTION : categorizes
    ACCOUNT ||--o{ RECURRING_TRANSACTION : charges

    USER {
        ObjectId id
        string fullName
        string email
        string password
    }

    TRANSACTION {
        ObjectId id
        ObjectId userId
        number amount
        string type
        string title
        ObjectId categoryId
        ObjectId accountId
        date date
    }

    CATEGORY {
        ObjectId id
        ObjectId userId
        string name
        string icon
        string color
    }

    ACCOUNT {
        ObjectId id
        ObjectId userId
        string name
        string type
        number balance
    }

    BUDGET {
        ObjectId id
        ObjectId userId
        ObjectId categoryId
        number amount
        string period
        date startDate
        date endDate
    }

    RECURRING_TRANSACTION {
        ObjectId id
        ObjectId userId
        string title
        number amount
        string frequency
        date nextDueDate
        boolean isActive
    }

    GOAL {
        ObjectId id
        ObjectId userId
        string name
        number targetAmount
        number currentAmount
        date deadline
    }
```

---

# 18. API Design

**API Style:** REST  
**Response Format:** JSON  
**Authentication:** JWT / existing project authentication mechanism

Base API:

```text
/api
```

All protected financial resources must be scoped to the authenticated user.

A client must never be able to access another user's transactions, accounts, budgets, categories, recurring payments by changing an ObjectId.

---

# 19. Authentication Endpoints

## Register

```http
POST /api/auth/register
```

Request:

```json
{
  "fullName": "User",
  "email": "user@example.com",
  "password": "Password@123"
}
```

---

## Login

```http
POST /api/auth/login
```

Request:

```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```

---

## Current User

```http
GET /api/auth/me
```

Authorization:

```text
Bearer <token>
```

---

# 20. Transaction Endpoints

## Create Transaction

```http
POST /api/transactions
```

---

## Get Transactions

```http
GET /api/transactions
```

Possible query parameters:

```text
type
category
account
startDate
endDate
search
page
limit
sort
```

Example:

```http
GET /api/transactions?type=expense&category=food
```

---

## Get Transaction

```http
GET /api/transactions/:id
```

---

## Update Transaction

```http
PUT /api/transactions/:id
```

---

## Delete Transaction

```http
DELETE /api/transactions/:id
```

---

# 21. Category Endpoints

```http
GET    /api/categories
POST   /api/categories
GET    /api/categories/:id
PUT    /api/categories/:id
DELETE /api/categories/:id
```

---

# 22. Account Endpoints

```http
GET    /api/accounts
POST   /api/accounts
GET    /api/accounts/:id
PUT    /api/accounts/:id
DELETE /api/accounts/:id
```

If the existing implementation uses archive/soft-delete instead of physical deletion, preserve that behavior.

---

# 23. Budget Endpoints

```http
GET    /api/budgets
POST   /api/budgets
GET    /api/budgets/:id
PUT    /api/budgets/:id
DELETE /api/budgets/:id
```

Budget responses should expose or derive:

```text
allocated amount
spent amount
remaining amount
utilization percentage
```

---

# 24. Recurring Transaction Endpoints

```http
GET    /api/recurring
POST   /api/recurring
GET    /api/recurring/:id
PUT    /api/recurring/:id
DELETE /api/recurring/:id
```

The exact existing route names should remain the source of truth for the implemented API.

---

# 26. Dashboard Endpoints

The Dashboard requires aggregated financial information.

Conceptual endpoints:

```http
GET /api/dashboard
GET /api/dashboard/summary
GET /api/dashboard/category-spending
GET /api/dashboard/monthly-trends
GET /api/dashboard/upcoming-recurring
```

A dashboard response may contain:

```json
{
  "summary": {
    "totalIncome": 0,
    "totalExpense": 0,
    "balance": 0
  },
  "categorySpending": [],
  "monthlyTrends": [],
  "upcomingRecurring": []
}
```

Use the existing working endpoint contract when the implementation already provides these values.

---

# 27. Notification Behavior

Current notification requirement:

```text
Recurring payment approaching due date
```

The application can derive notifications from:

```text
recurringTransactions.nextDueDate
```

Examples:

```text
Due today
Due tomorrow
Due within a few days
```

The frontend should avoid repeatedly displaying identical notifications during the same session.

Persistent notification storage is not required unless the application later needs:

- read/unread state across devices
- notification history
- server-generated notifications
- email/push notifications

---

# 28. Standard API Response

Successful response:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Something went wrong",
  "error": {}
}
```

---

# 29. HTTP Status Codes

| Code | Meaning |
|---:|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 422 | Validation error |
| 500 | Internal server error |

---

# 30. Validation Rules

## Transaction

- Amount must be greater than zero.
- Type must be `income` or `expense`.
- Title is required.
- Category must belong to the authenticated user.
- Account must belong to the authenticated user.
- Date must be valid.

## Budget

- Amount must be greater than zero.
- Start date must be valid.
- End date must not precede start date.
- Budget calculations must use actual expenses.

## Recurring Transaction

- Title is required.
- Amount must be greater than zero.
- Frequency must be valid.
- Next due date must be valid.

## Goal

- Target amount must be greater than zero.
- Current amount cannot be negative.
- Deadline must be valid when provided.

---

# 31. Security Design

SPEND should enforce:

- Password hashing
- JWT authentication
- Protected financial routes
- User ownership checks
- Input validation
- Environment variables for secrets
- CORS configuration
- MongoDB/Mongoose query safety
- No exposure of passwords in API responses

Most importantly:

```text
Authenticated User A
        |
        X
        |
User B's financial data
```

must never be accessible.

Every financial query should be scoped by the authenticated user's ID.

---

# 32. Financial Data Integrity

Financial calculations must use a single source of truth.

For expenses:

```text
totalExpense = SUM(transaction.amount WHERE type = expense)
```

For income:

```text
totalIncome = SUM(transaction.amount WHERE type = income)
```

For balance:

```text
balance = totalIncome - totalExpense
```

For budget:

```text
remaining = allocatedBudget - applicableExpenses
```

Do not mutate the allocated budget when an expense is recorded.

---

# 33. Important Edge Cases

SPEND should safely handle:

- No transactions
- No categories
- No accounts
- No budgets
- No recurring payments
- Zero budget
- Expense greater than budget
- Deleted transaction
- Edited transaction
- Duplicate category names
- Invalid ObjectId
- Unauthorized resource access
- Recurring payment due today
- Recurring payment overdue

---

# 34. Scalability Considerations

The current architecture is suitable for a personal finance application and can be extended with:

```text
notifications
attachments
recurring transaction history
reports
export/import
bank integrations
shared budgets
multi-user households
financial insights
```

Potential future improvements:

- Pagination for transactions
- Compound indexes
- Aggregation pipelines for analytics
- Server-side dashboard aggregation
- Background jobs for recurring transaction generation
- Persistent notification storage
- Caching for expensive analytics
- Audit logging

These are future extensions and should not be added unless required by the current implementation.

---

# 35. Deployment Architecture

Conceptually:

```text
                  Internet
                     |
          +----------+----------+
          |                     |
       Vercel                 Backend
     React App             Node + Express
                                |
                                |
                         MongoDB Atlas
```

The frontend communicates with the backend through HTTPS REST APIs.

Environment-specific configuration should be stored using environment variables.

---

# 36. Final Architecture Summary

SPEND follows a modular architecture centered around financial transactions.

```text
                         SPEND
                           |
        +------------------+------------------+
        |                  |                  |
    Dashboard          Financial Data     Automation
        |                  |                  |
   Analytics         +----+----+        Recurring
   Insights          |         |        Payments
   Notifications   Expenses  Income        |
                    |         |             |
                 Categories Accounts     Due Dates
                    |
                  Budgets
```

The most important architectural principle is:

```text
Transactions → Source of Financial Truth
```

Dashboard analytics, category spending, budget usage, and account activity should be derived from actual financial transactions wherever appropriate.

This keeps SPEND consistent, maintainable, and extensible.

---

# 37. Document Status

**Project:** SPEND  
**Architecture:** MERN-style modular architecture  
**Database:** MongoDB / Mongoose  
**API:** REST  
**Frontend:** React + TypeScript  
**Primary Data Layer:** Centralized DataContext + API services  
**Core Entities:** Transactions, Categories, Accounts, Budgets, Recurring Transactions  
**Documentation:** HLD + LLD/SLD + Database Schema + API Design

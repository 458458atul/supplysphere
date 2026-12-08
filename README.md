# SupplySphere

**Procurement, Warehouse, Production Planning & Quality Management Platform**

## 🚀 Features
- **Authentication:** Secure JWT-based login and role-based access control (RBAC).
- **Suppliers & Items:** Manage supplier directory and inventory master data.
- **Purchase Orders:** Create and track POs.
- **Production & Work Orders:** BOM validation, material reservation, and over-allocation prevention (Capstone Challenge).
- **Dockerized:** Fully containerized with Frontend, Backend, Database, and Redis.
- **CI/CD:** Automated testing via GitHub Actions.

## 🛠️ Tech Stack
- **Frontend:** Next.js 14, React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express.js, TypeScript
- **Database:** PostgreSQL 16 (with Prisma ORM)
- **Cache/Queue:** Redis 7
- **DevOps:** Docker, Docker Compose, GitHub Actions

## 📦 Project Structure
```text
supplysphere/
├── apps/
│   ├── web/          # Next.js frontend
│   ├── api/          # Express backend
├── packages/
│   ├── db/           # Prisma schema & migrations
├── docs/             # API docs, ER diagram, architecture
├── docker-compose.yml
└── .github/workflows/ci.yml


## 🧠 Capstone Challenge: Over-Allocation Prevention

The system prevents multiple production orders from over-allocating limited raw materials. 

**How it works:**
1. When a Work Order is created, the system calculates the total material required using the BOM (Bill of Materials).
2. It checks the current stock in the `Inventory Ledger` using an aggregate query.
3. It uses a **Prisma Transaction (`$transaction`)** to ensure data integrity.
4. If the available stock is less than the required quantity, the transaction is rolled back, and an `Insufficient stock` error is returned.

**Evidence:**
- Automated tests in `apps/api/src/tests/production.test.ts` prove this behavior.
- The test expects an HTTP 500 error with the message "Insufficient stock" when trying to allocate more than available.
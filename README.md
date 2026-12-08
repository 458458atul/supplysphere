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
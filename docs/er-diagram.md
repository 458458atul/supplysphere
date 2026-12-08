\# SupplySphere ER Diagram



```mermaid

erDiagram

&#x20;   USERS ||--o{ PURCHASE\_ORDERS : creates

&#x20;   USERS ||--o{ WORK\_ORDERS : creates

&#x20;   PLANTS ||--o{ WAREHOUSES : has

&#x20;   PLANTS ||--o{ PURCHASE\_ORDERS : generates

&#x20;   WAREHOUSES ||--o{ BINS : contains

&#x20;   SUPPLIERS ||--o{ PURCHASE\_ORDERS : receives

&#x20;   PURCHASE\_ORDERS ||--|{ PURCHASE\_ORDER\_LINES : contains

&#x20;   ITEMS ||--o{ PURCHASE\_ORDER\_LINES : in

&#x20;   ITEMS ||--o{ INVENTORY\_LEDGERS : tracked\_in

&#x20;   WAREHOUSES ||--o{ INVENTORY\_LEDGERS : stores

&#x20;   ITEMS ||--o{ BOMS : has

&#x20;   BOMS ||--|{ BOM\_LINES : contains

&#x20;   WORK\_ORDERS ||--o{ MATERIAL\_RESERVATIONS : requires

&#x20;   WORK\_ORDERS ||--o{ PRODUCTION\_BATCHES : produces

&#x20;   PRODUCTION\_BATCHES ||--o{ QUALITY\_INSPECTIONS : inspected\_by





\*\*Ctrl+S\*\* dabayein → \*\*Alt+F4\*\*.



\---



\### 🚦 STEP 3: Architecture Diagram



CMD mein ye run karein:

```cmd

notepad docs\\architecture.md





\# SupplySphere System Architecture



```mermaid

graph TD

&#x20;   Client\[Next.js Frontend\\nPort: 3000] -->|HTTP REST API| API\[Node.js Express API\\nPort: 8080]

&#x20;   API -->|Prisma ORM| DB\[(PostgreSQL Database\\nPort: 5432)]

&#x20;   API -->|BullMQ| Redis\[(Redis Cache/Queue\\nPort: 6379)]

&#x20;   

&#x20;   subgraph Docker Environment

&#x20;       Client

&#x20;       API

&#x20;       DB

&#x20;       Redis

&#x20;   end









\*\*Ctrl+S\*\* dabayein → \*\*Alt+F4\*\*.



\---



\### 🚦 STEP 4: Professional README



CMD mein ye run karein:

```cmd









\# SupplySphere



\*\*Procurement, Warehouse, Production Planning \& Quality Management Platform\*\*



\## 🚀 Features

\- \*\*Authentication:\*\* Secure JWT-based login and role-based access control (RBAC).

\- \*\*Suppliers \& Items:\*\* Manage supplier directory and inventory master data.

\- \*\*Purchase Orders:\*\* Create and track POs.

\- \*\*Production \& Work Orders:\*\* BOM validation, material reservation, and over-allocation prevention (Capstone Challenge).

\- \*\*Dockerized:\*\* Fully containerized with Frontend, Backend, Database, and Redis.

\- \*\*CI/CD:\*\* Automated testing via GitHub Actions.



\## 🛠️ Tech Stack

\- \*\*Frontend:\*\* Next.js 14, React, TypeScript, Tailwind CSS

\- \*\*Backend:\*\* Node.js, Express.js, TypeScript

\- \*\*Database:\*\* PostgreSQL 16 (with Prisma ORM)

\- \*\*Cache/Queue:\*\* Redis 7

\- \*\*DevOps:\*\* Docker, Docker Compose, GitHub Actions



\## 📦 Project Structure

```text

supplysphere/

├── apps/

│   ├── web/          # Next.js frontend

│   ├── api/          # Express backend

├── packages/

│   ├── db/           # Prisma schema \& migrations

├── docs/             # API docs, ER diagram, architecture

├── docker-compose.yml

└── .github/workflows/ci.yml

notepad README.md


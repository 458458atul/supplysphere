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


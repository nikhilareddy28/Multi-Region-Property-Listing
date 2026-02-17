Distributed Property Listing Backend
Multi-Region High-Availability System with Kafka Replication
📖 Overview

This project implements a distributed property listing backend that simulates two geographic regions:

🇺🇸 US Region

🇪🇺 EU Region

The system demonstrates:

Multi-region architecture

NGINX reverse proxy routing

Automatic failover

Asynchronous replication using Kafka

Optimistic locking for concurrency control

Idempotent API handling

Replication lag monitoring

This architecture models real-world distributed systems used in production environments.

🏗 Architecture
 Client
   ↓
NGINX Reverse Proxy (Path-based routing + Failover)
   ↓
Regional Backend (US / EU)
   ↓
PostgreSQL Database
   ↓
Kafka Producer
   ↓
Kafka Topic (property-updates)
   ↓
Kafka Consumer (Other Region)
   ↓
Cross-region Database Update
🚀 Features Implemented
✅ Multi-Region Backend

Separate backend services for US and EU

Separate PostgreSQL databases per region

✅ NGINX Reverse Proxy

Routes /us/* to US backend

Routes /eu/* to EU backend

Automatic failover if primary backend is down

✅ Optimistic Locking

Each property has a version number

Concurrent updates detected

Outdated updates rejected with 409 Conflict

✅ Idempotency

Uses X-Request-ID header

Duplicate requests rejected

Prevents duplicate writes

✅ Kafka Event-Driven Replication

Updates publish events to property-updates topic

Other region consumes event

Database synchronized asynchronously

✅ Replication Lag Monitoring

Endpoint:
GET /:region/replication-lag
Returns time difference between last consumed event and current time

🛠 Technologies Used

Node.js

Express.js

PostgreSQL

Apache Kafka

NGINX

Docker & Docker Compose

📂 Project Structure
distributed-property-backend/
│
├── backend-us/
├── backend-eu/
├── nginx/
│   └── nginx.conf
├── seeds/
│   └── init.sql
├── tests/
│   ├── demonstrate_failover.sh
│   └── optimistic_lock_test.js
├── docker-compose.yml
├── .env.example
└── README.md
⚙️ How to Run the Project
1️⃣ Start All Services
docker-compose up -d --build


Wait 1–2 minutes for all containers to become healthy.

2️⃣ Test Health Endpoints
curl http://localhost:8090/us/health
curl http://localhost:8090/eu/health


Expected:

OK

🔁 Property Update Endpoint
Endpoint
PUT /:region/properties/:id


Example:

PUT http://localhost:8090/us/properties/1

Request Body
{
  "price": 600000,
  "version": 1
}

Required Header
X-Request-ID: unique-id

🔐 Optimistic Locking Behavior

If version matches → update succeeds

If version outdated → 409 Conflict

Prevents race conditions

🔄 Idempotency Behavior

First request with X-Request-ID → processed normally

Duplicate request → rejected with 422 Duplicate request

🔁 Kafka Replication

After successful update:

Event is published to property-updates topic

Other region consumes event

Database synchronized automatically

📊 Replication Lag Endpoint
GET http://localhost:8090/eu/replication-lag


Example response:

{
  "lag_seconds": 2.3
}

🔥 Failover Demonstration

To simulate backend failure:

docker stop backend-us


Then test:

curl http://localhost:8090/us/health


Expected result:

OK


Request is automatically routed to EU backend.

🧪 Automated Tests
Failover Test Script
tests/demonstrate_failover.sh


Simulates:

Starting containers

Stopping US backend

Verifying failover

Restarting backend

Concurrent Update Test
tests/optimistic_lock_test.js


Simulates:

Two concurrent updates

One succeeds

One fails with version conflict

🧠 Key Distributed Systems Concepts Demonstrated

Reverse proxy routing

High availability design

Event-driven architecture

Asynchronous replication

Data consistency management

Conflict detection

Idempotent API design

🏆 Learning Outcomes

Through this project:

Implemented a real distributed backend system

Understood race conditions and conflict handling

Built high-availability failover architecture

Designed event-driven replication with Kafka

Simulated multi-region deployment locally

📌 Conclusion

This project demonstrates a production-style distributed system architecture with:

Multi-region services

Automatic failover

Event-driven replication

Concurrency control

Idempotent API design

The system is fully containerized and can be run locally using Docker Compose.


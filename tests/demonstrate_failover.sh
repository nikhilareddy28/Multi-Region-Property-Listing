#!/bin/bash

echo "Starting containers..."
docker-compose up -d

sleep 10

echo "Stopping backend-us..."
docker stop backend-us

sleep 5

echo "Testing /us/health endpoint (should failover to EU)..."
curl http://localhost:8090/us/health

echo "Restarting backend-us..."
docker start backend-us

echo "Failover test complete."

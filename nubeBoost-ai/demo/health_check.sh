#!/usr/bin/env bash
set -e

echo "Checking services..."

# Postgres
PG_COUNT=$(docker exec -i $(docker ps --filter "ancestor=postgres:15" --format "{{.ID}}") bash -c "psql -U $POSTGRES_USER -d $POSTGRES_DB -t -c \"SELECT COUNT(*) FROM raw_orders;\"" || echo "0")
if [ "$PG_COUNT" = "0" ]; then echo "Postgres: may have 0 records or unreachable"; else echo "Postgres: $PG_COUNT records"; fi

# Redis
REDIS_ID=$(docker ps --filter "ancestor=redis:7" --format "{{.ID}}")
if [ -n "$REDIS_ID" ]; then docker exec -i $REDIS_ID redis-cli ping; else echo "Redis not running"; fi

# Analytics
curl -sS http://localhost:8000/health || echo "Analytics not responding"
# API Gateway
curl -sS http://localhost:3000/health || echo "API Gateway not responding"
# N8N
curl -sS http://localhost:5678 || echo "N8N not responding"

echo "Health check finished"

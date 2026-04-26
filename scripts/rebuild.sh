#!/bin/bash
echo "Rebuilding LWMS from scratch..."
docker-compose down
docker-compose build --no-cache
docker-compose up -d
echo "Done. Running at http://localhost"

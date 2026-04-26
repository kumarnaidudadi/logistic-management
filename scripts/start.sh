#!/bin/bash
echo "Starting LWMS..."
docker-compose up --build -d
echo "LWMS is running at http://localhost"
echo "API is running at http://localhost:5000/api"

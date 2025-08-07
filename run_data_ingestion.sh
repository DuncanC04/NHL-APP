#!/bin/bash

# NHL Data Ingestion Script for Docker Environment
# This script runs the data ingestion process within the Docker environment

echo "Starting NHL data ingestion process..."

# Check if we're in a Docker environment
if [ -f /.dockerenv ]; then
    echo "Running in Docker environment"
    python3 docker_data_ingestion.py
else
    echo "Running in local environment"
    python3 data_ingestion.py
fi

echo "Data ingestion process completed!"

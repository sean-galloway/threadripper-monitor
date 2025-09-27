#!/bin/bash
cd "$(dirname "$0")"

# Activate the correct virtual environment
source trpmonVenv/bin/activate

# Add src directory to Python path so monitor module can be found
export PYTHONPATH="${PYTHONPATH}:$(pwd)/src"

# Start the web server
python -m monitor.web_server
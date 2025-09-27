#!/bin/bash
set -e

echo "🚀 Installing Threadripper Beast Monitor..."

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   echo "❌ Don't run as root! Use sudo when needed."
   exit 1
fi

# Install system dependencies
echo "📦 Installing system dependencies..."
sudo apt update
sudo apt install -y lm-sensors python3-pip python3-venv git

# Configure sensors
echo "🌡️ Configuring sensors..."
sudo sensors-detect --auto

# Activate and install dependencies
echo "📚 Installing Python dependencies..."
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

# Copy config
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "✅ Configuration created (.env)"
fi

echo "🎉 Installation complete!"
echo "Start with: ./start.sh"

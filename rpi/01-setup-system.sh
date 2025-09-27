#!/bin/bash
# Raspberry Pi 5 System Setup for Threadripper Beast Monitor Kiosk
# Run this script first to set up the basic system
#
# This script installs:
# - System updates and required packages
# - Chromium browser and X11 components
# - Minimal desktop environment for Pi 5
# - Auto-login configuration
# - Screen blanking prevention
#
# No customization needed - this script works for all Pi 5 setups

set -e

echo "🔧 Setting up Raspberry Pi 5 for Threadripper Beast Monitor Kiosk..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install required packages for kiosk mode
echo "📦 Installing kiosk requirements..."
sudo apt install -y \
    chromium-browser \
    xorg \
    openbox \
    lightdm \
    git \
    python3-pip \
    unclutter \
    x11-xserver-utils

# Install minimal desktop environment for Pi 5
echo "📦 Installing minimal desktop environment..."
sudo apt install -y raspberry-pi-ui-mods

# Configure auto-login to desktop
echo "⚙️ Configuring auto-login..."
sudo raspi-config nonint do_boot_behaviour B4  # Desktop autologin

# Disable screen blanking and power management
echo "⚙️ Disabling screen blanking..."
sudo tee /etc/X11/xorg.conf.d/10-monitor.conf > /dev/null << 'EOF'
Section "ServerLayout"
    Identifier "ServerLayout0"
    Option "BlankTime" "0"
    Option "StandbyTime" "0"
    Option "SuspendTime" "0"
    Option "OffTime" "0"
EndSection

Section "Extensions"
    Option "DPMS" "Disable"
EndSection
EOF

# Create kiosk user directories
echo "📁 Creating kiosk directories..."
mkdir -p /home/pi/kiosk
mkdir -p /home/pi/.config/openbox

echo "✅ System setup complete!"
echo "📋 Next steps:"
echo "   1. Run 02-configure-kiosk.sh"
echo "   2. Edit 03-kiosk-config.sh with your Threadripper IP"
echo "   3. Run 03-kiosk-config.sh"
echo "   4. Reboot to test"
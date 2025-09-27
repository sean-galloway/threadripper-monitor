#!/bin/bash
# Final Kiosk Configuration - EDIT THIS FILE FIRST!
# Set your Threadripper system's IP address below

# ============================================
# CONFIGURATION - EDIT THESE VALUES
# ============================================

# Your Threadripper system's IP address (REQUIRED)
THREADRIPPER_IP="http://192.168.1.100:8080"

# Optional: Static IP configuration for Pi
USE_STATIC_IP=false
PI_STATIC_IP="192.168.1.200/24"
ROUTER_IP="192.168.1.1"
DNS_SERVERS="8.8.8.8 8.8.4.4"

# Display configuration (adjust for your monitor)
DISPLAY_WIDTH=1920
DISPLAY_HEIGHT=1200
DISPLAY_REFRESH=60

# ============================================
# END CONFIGURATION
# ============================================

set -e

echo "🔧 Applying final kiosk configuration..."

# Validate IP address
if [[ "$THREADRIPPER_IP" == "http://192.168.1.100:8080" ]]; then
    echo "❌ ERROR: Please edit this file and set your actual Threadripper IP address!"
    echo "   Edit the THREADRIPPER_IP variable at the top of this file."
    exit 1
fi

# Update the kiosk script with the correct IP
echo "📝 Setting Threadripper IP to: $THREADRIPPER_IP"
sed -i "s|\$THREADRIPPER_IP|$THREADRIPPER_IP|g" /home/pi/kiosk/start-kiosk.sh

# Configure static IP if requested
if [ "$USE_STATIC_IP" = true ]; then
    echo "📝 Configuring static IP: $PI_STATIC_IP"

    # Backup existing config
    sudo cp /etc/dhcpcd.conf /etc/dhcpcd.conf.backup

    # Add static IP configuration
    sudo tee -a /etc/dhcpcd.conf > /dev/null << EOF

# Static IP configuration for kiosk
interface wlan0
static ip_address=$PI_STATIC_IP
static routers=$ROUTER_IP
static domain_name_servers=$DNS_SERVERS

interface eth0
static ip_address=$PI_STATIC_IP
static routers=$ROUTER_IP
static domain_name_servers=$DNS_SERVERS
EOF
    echo "✅ Static IP configured"
fi

# Configure display resolution for Pi 5
echo "📝 Configuring display resolution..."
if ! grep -q "hdmi_mode" /boot/firmware/config.txt; then
    sudo tee -a /boot/firmware/config.txt > /dev/null << EOF

# Display configuration for Threadripper Monitor
hdmi_force_hotplug=1
hdmi_drive=2
hdmi_cvt=$DISPLAY_WIDTH $DISPLAY_HEIGHT $DISPLAY_REFRESH 6 0 0 0
hdmi_mode=87
disable_overscan=1
EOF
    echo "✅ Display configuration added to config.txt"
fi

# Optimize GPU memory for display
if ! grep -q "gpu_mem" /boot/firmware/config.txt; then
    echo "gpu_mem=128" | sudo tee -a /boot/firmware/config.txt > /dev/null
    echo "✅ GPU memory optimized"
fi

# Create a test connection script
cat > /home/pi/kiosk/test-connection.sh << EOF
#!/bin/bash
echo "🧪 Testing connection to Threadripper system..."
echo "Target: $THREADRIPPER_IP"
echo ""

if curl -s --connect-timeout 5 "$THREADRIPPER_IP" > /dev/null; then
    echo "✅ SUCCESS: Can connect to Threadripper monitor!"
    echo "🎯 Dashboard should load properly in kiosk mode"
else
    echo "❌ FAILED: Cannot connect to $THREADRIPPER_IP"
    echo "💡 Check:"
    echo "   - Threadripper system is running the monitor (./start.sh)"
    echo "   - IP address is correct"
    echo "   - Both systems are on same network"
    echo "   - Firewall allows port 8080"
fi
EOF
chmod +x /home/pi/kiosk/test-connection.sh

echo ""
echo "✅ Kiosk configuration complete!"
echo ""
echo "📋 Final steps:"
echo "   1. Test connection: /home/pi/kiosk/test-connection.sh"
echo "   2. Reboot the Pi: sudo reboot"
echo "   3. The kiosk should start automatically after reboot"
echo ""
echo "🔧 Troubleshooting:"
echo "   - Check connection: /home/pi/kiosk/test-connection.sh"
echo "   - View kiosk logs: journalctl -u kiosk-monitor.service -f"
echo "   - Manual start: /home/pi/kiosk/start-kiosk.sh"
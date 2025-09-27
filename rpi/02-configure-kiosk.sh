#!/bin/bash
# Configure Raspberry Pi 5 Kiosk Mode for Threadripper Monitor
# Run this after 01-setup-system.sh
#
# This script configures:
# - Chromium kiosk startup script with optimized Pi 5 settings
# - OpenBox autostart configuration
# - Systemd service for automatic recovery if Chromium crashes
#
# No customization needed - all user settings are in 03-kiosk-config.sh

set -e

echo "🖥️ Configuring Raspberry Pi 5 kiosk mode..."

# Create the main kiosk startup script
echo "📝 Creating kiosk startup script..."
cat > /home/pi/kiosk/start-kiosk.sh << 'EOF'
#!/bin/bash
# Threadripper Beast Monitor Kiosk Startup Script
# Optimized for Raspberry Pi 5

# Wait for network connectivity
echo "⏳ Waiting for network..."
for i in {1..30}; do
    if ping -c 1 8.8.8.8 &> /dev/null; then
        echo "✅ Network connected"
        break
    fi
    sleep 1
done

# Additional wait for system stability
sleep 5

# Set display configuration for Pi 5 (adjust for your monitor)
echo "🖥️ Configuring display..."
xset -dpms
xset s off
xset s noblank

# Hide cursor
unclutter -idle 1 &

# Start Chromium in kiosk mode
echo "🚀 Starting Threadripper Monitor..."
chromium-browser \
    --kiosk \
    --no-first-run \
    --disable-infobars \
    --disable-session-crashed-bubble \
    --disable-translate \
    --disable-features=TranslateUI \
    --disable-ipc-flooding-protection \
    --incognito \
    --window-size=1920,1200 \
    --start-fullscreen \
    --enable-features=OverlayScrollbar \
    --force-device-scale-factor=1 \
    --disable-dev-shm-usage \
    --no-sandbox \
    "$THREADRIPPER_IP"
EOF

chmod +x /home/pi/kiosk/start-kiosk.sh

# Create openbox autostart configuration
echo "📝 Creating openbox autostart..."
cat > /home/pi/.config/openbox/autostart << 'EOF'
# Disable screen blanking and power management
@xset -dpms &
@xset s off &
@xset s noblank &

# Set background color to black
@xsetroot -solid "#000000" &

# Start the kiosk after a short delay
@bash -c 'sleep 3 && /home/pi/kiosk/start-kiosk.sh' &
EOF

# Create systemd service for automatic recovery
echo "📝 Creating recovery service..."
sudo tee /etc/systemd/system/kiosk-monitor.service > /dev/null << 'EOF'
[Unit]
Description=Kiosk Monitor Watchdog
After=graphical-session.target

[Service]
Type=simple
User=pi
ExecStart=/bin/bash -c 'while true; do sleep 30; if ! pgrep chromium > /dev/null; then echo "Chromium crashed, restarting..."; DISPLAY=:0 /home/pi/kiosk/start-kiosk.sh; fi; done'
Restart=always
RestartSec=10

[Install]
WantedBy=graphical-session.target
EOF

# Enable the recovery service
sudo systemctl enable kiosk-monitor.service

echo "✅ Kiosk configuration complete!"
echo "📋 Next step: Edit and run 03-kiosk-config.sh with your Threadripper IP"
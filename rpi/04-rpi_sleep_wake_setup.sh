#!/bin/bash
# Raspberry Pi Sleep/Wake Configuration
# Run as: sudo ./setup_rpi_sleep_wake.sh

echo "😴 Setting up Raspberry Pi sleep/wake functionality..."

# Install required packages
echo "📦 Installing required packages..."
sudo apt update
sudo apt install -y xscreensaver xinput

# Create screen blanking script
echo "📝 Creating screen management scripts..."

# Screen off script
sudo tee /usr/local/bin/screen-off.sh << 'EOF'
#!/bin/bash
# Turn off display after 15 minutes of inactivity

export DISPLAY=:0
export XAUTHORITY=/home/pi/.Xauthority

# Blank the screen
xset dpms force off

# Turn off backlight if supported
if [ -e /sys/class/backlight/rpi_backlight/brightness ]; then
    echo 0 | sudo tee /sys/class/backlight/rpi_backlight/brightness > /dev/null
fi

echo "$(date): Display turned off" >> /var/log/display-power.log
EOF

# Screen on script
sudo tee /usr/local/bin/screen-on.sh << 'EOF'
#!/bin/bash
# Turn on display

export DISPLAY=:0
export XAUTHORITY=/home/pi/.Xauthority

# Turn on display
xset dpms force on

# Turn on backlight if supported
if [ -e /sys/class/backlight/rpi_backlight/brightness ]; then
    echo 255 | sudo tee /sys/class/backlight/rpi_backlight/brightness > /dev/null
fi

# Reset screensaver timer
xset s reset

echo "$(date): Display turned on" >> /var/log/display-power.log
EOF

# Make scripts executable
sudo chmod +x /usr/local/bin/screen-off.sh
sudo chmod +x /usr/local/bin/screen-on.sh

# Create touch wake detection script
sudo tee /usr/local/bin/touch-wake-monitor.sh << 'EOF'
#!/bin/bash
# Monitor for touch events to wake the display

export DISPLAY=:0
export XAUTHORITY=/home/pi/.Xauthority

# Find the touch device
TOUCH_DEVICE=$(xinput list | grep -i touch | head -1 | grep -o 'id=[0-9]*' | cut -d'=' -f2)

if [ -z "$TOUCH_DEVICE" ]; then
    echo "No touch device found, trying mouse events..."
    TOUCH_DEVICE=$(xinput list | grep -i mouse | head -1 | grep -o 'id=[0-9]*' | cut -d'=' -f2)
fi

if [ -z "$TOUCH_DEVICE" ]; then
    echo "No input device found!"
    exit 1
fi

echo "Monitoring touch device ID: $TOUCH_DEVICE"

# Monitor for touch/click events
xinput test $TOUCH_DEVICE | while read line; do
    if echo "$line" | grep -q "button press\|motion"; then
        # Check if screen is currently off
        if xset q | grep -q "Monitor is Off"; then
            /usr/local/bin/screen-on.sh
        fi
    fi
done
EOF

sudo chmod +x /usr/local/bin/touch-wake-monitor.sh

# Create systemd service for touch wake monitoring
sudo tee /etc/systemd/system/touch-wake.service << 'EOF'
[Unit]
Description=Touch Wake Monitor
After=graphical-session.target
Wants=graphical-session.target

[Service]
Type=simple
User=pi
Environment=DISPLAY=:0
Environment=XAUTHORITY=/home/pi/.Xauthority
ExecStart=/usr/local/bin/touch-wake-monitor.sh
Restart=always
RestartSec=5

[Install]
WantedBy=graphical-session.target
EOF

# Enable the service
sudo systemctl enable touch-wake.service

# Update the autostart script to include screen management
echo "⚙️ Updating kiosk autostart script..."

cat > ~/start_kiosk.sh << 'EOF'
#!/bin/bash

# Wait for network
sleep 10

# Hide cursor after 5 seconds of inactivity
unclutter -idle 5 -root &

# Start touch wake monitor
/usr/local/bin/touch-wake-monitor.sh &

# Configure screen power management
export DISPLAY=:0
export XAUTHORITY=/home/pi/.Xauthority

# Set screen to blank after 15 minutes (900 seconds)
xset s 900 900
xset dpms 900 900 900

# Enable screen saver
xset s on
xset +dpms

# Set screen saver to blank (not just a pattern)
xset s blank

# Start chromium in kiosk mode
chromium-browser \
  --noerrdialogs \
  --disable-infobars \
  --kiosk \
  --disable-restore-session-state \
  --disable-session-crashed-bubble \
  --disable-dev-shm-usage \
  --memory-pressure-off \
  --max_old_space_size=100 \
  --aggressive-cache-discard \
  --disable-background-timer-throttling \
  --disable-backgrounding-occluded-windows \
  --disable-renderer-backgrounding \
  http://192.168.1.15:8080

EOF

chmod +x ~/start_kiosk.sh

# Create log directory
sudo mkdir -p /var/log
sudo touch /var/log/display-power.log
sudo chown pi:pi /var/log/display-power.log

# Start the touch wake service
sudo systemctl start touch-wake.service

echo "✅ Sleep/wake configuration complete!"
echo ""
echo "📋 Configuration Summary:"
echo "• Display will sleep after 15 minutes of inactivity"
echo "• Touch screen will wake the display"
echo "• Touch wake monitoring service is running"
echo "• Log file: /var/log/display-power.log"
echo ""
echo "🔧 Manual commands:"
echo "• Turn off display: /usr/local/bin/screen-off.sh"
echo "• Turn on display: /usr/local/bin/screen-on.sh"
echo "• Check service status: sudo systemctl status touch-wake.service"
echo "• View logs: tail -f /var/log/display-power.log"
echo ""
echo "🔄 Reboot recommended to ensure all changes take effect."
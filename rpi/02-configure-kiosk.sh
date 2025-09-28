#!/bin/bash
# 02-configure-kiosk.sh - Complete Pi 5 Kiosk Setup Script

set -e

echo "🖥️ Starting Raspberry Pi 5 Kiosk Configuration..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt full-upgrade -y

# Install required packages
echo "📦 Installing required packages..."
sudo apt install -y chromium-browser unclutter xdotool unclutter-xfixes curl ca-certificates

# Configure automatic desktop login
echo "🔧 Configuring auto-login..."
sudo raspi-config nonint do_boot_behaviour B2  # Desktop GUI with autologin

# Create kiosk user directories (THIS FIXES THE FILE CREATION ISSUE)
echo "📁 Creating kiosk directories..."
mkdir -p /home/seang/.config/systemd/user
mkdir -p /home/seang/kiosk

# Create the main kiosk startup script
echo "📝 Creating kiosk startup script..."
cat > /home/seang/kiosk/start-kiosk.sh << 'EOF'
#!/bin/bash
# Pi 5 Kiosk Startup Script

# Wait for system to fully initialize
sleep 10

# Disable screen blanking and power management
xset s noblank
xset s off  
xset -dpms

# Hide mouse cursor after 1 second of inactivity
unclutter -idle 1 -root &

# Fix Chromium crash recovery issue
sed -i 's/"exited_cleanly":false/"exited_cleanly":true/' ~/.config/chromium/Default/Preferences 2>/dev/null || true
sed -i 's/"exit_type":"Crashed"/"exit_type":"Normal"/' ~/.config/chromium/Default/Preferences 2>/dev/null || true

# Launch Chromium in kiosk mode
chromium-browser \
    --kiosk \
    --incognito \
    --noerrdialogs \
    --disable-infobars \
    --disable-translate \
    --disable-features=TranslateUI \
    --no-first-run \
    --fast \
    --fast-start \
    --disable-default-apps \
    --disable-popup-blocking \
    --disable-prompt-on-repost \
    --no-message-box \
    --disable-background-timer-throttling \
    --disable-renderer-backgrounding \
    --disable-backgrounding-occluded-windows \
    --disable-background-networking \
    --autoplay-policy=no-user-gesture-required \
    --start-fullscreen \
    --start-maximized \
    --force-device-scale-factor=1.0 \
    --ozone-platform=x11 \
    http://192.168.0.109:8080

EOF

# Make startup script executable
chmod +x /home/seang/kiosk/start-kiosk.sh

# Create systemd service file
echo "🔧 Creating systemd service..."
sudo tee /etc/systemd/system/kiosk.service > /dev/null << 'EOF'
[Unit]
Description=Chromium Kiosk for Pi 5
After=graphical.target display-manager.service
Wants=graphical.target

[Service]
Type=simple
User=seang
Group=seang
Environment=DISPLAY=:0
Environment=XAUTHORITY=/home/seang/.Xauthority
ExecStartPre=/bin/sleep 10
ExecStart=/home/seang/kiosk/start-kiosk.sh
Restart=always
RestartSec=10
KillMode=process
TimeoutSec=30

[Install]
WantedBy=graphical.target
EOF

# Enable the service
echo "⚙️ Enabling kiosk service..."
sudo systemctl daemon-reload
sudo systemctl enable kiosk.service

# Disable unnecessary services for performance
echo "🚀 Optimizing performance..."
sudo systemctl disable apt-daily.timer 2>/dev/null || true
sudo systemctl disable apt-daily-upgrade.timer 2>/dev/null || true
sudo systemctl mask xscreensaver.service 2>/dev/null || true

echo "✅ Kiosk configuration completed successfully!"
echo ""
echo "Next steps:"
echo "1. Edit /home/seang/kiosk/start-kiosk.sh to change the target URL if needed"
echo "2. Run 'sudo reboot' to test the kiosk mode"
echo "3. The Pi will automatically boot to your monitoring dashboard"
echo ""
echo "To check status: sudo systemctl status kiosk.service"
echo "To view logs: journalctl -u kiosk.service -f"
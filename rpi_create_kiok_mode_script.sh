# Create the autostart directory
mkdir -p ~/.config/autostart

# Create the kiosk launcher
cat > ~/.config/autostart/beast-monitor.desktop << 'EOF'
[Desktop Entry]
Type=Application
Name=Beast Monitor Kiosk
Comment=Launch Threadripper Beast Monitor in kiosk mode
Exec=/home/pi/start_kiosk.sh
Hidden=false
NoDisplay=false
X-GNOME-Autostart-enabled=true
EOF

# Create the startup script
cat > ~/start_kiosk.sh << 'EOF'
#!/bin/bash

# Wait for network
sleep 10

# Hide cursor
unclutter -idle 0.5 -root &

# Disable screen blanking
xset s noblank
xset s off
xset -dpms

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
  http://192.168.1.15:8080

EOF

chmod +x ~/start_kiosk.sh

# Raspberry Pi 5 Kiosk Troubleshooting Guide

## 🚨 Common Issues and Solutions

### Dashboard Won't Load

**Problem**: Black screen or "This site can't be reached"
```bash
# Test connection to Threadripper
/home/pi/kiosk/test-connection.sh

# Check if Threadripper monitor is running
ping YOUR_THREADRIPPER_IP
curl http://YOUR_THREADRIPPER_IP:8080
```

**Solutions**:
1. Ensure Threadripper system is running `./start.sh`
2. Verify IP address in `/home/pi/kiosk/start-kiosk.sh`
3. Check firewall on Threadripper system
4. Ensure both systems on same network

### Chromium Crashes or Exits

**Problem**: Kiosk exits to desktop
```bash
# Check kiosk monitor service
sudo systemctl status kiosk-monitor.service

# View real-time logs
journalctl -u kiosk-monitor.service -f

# Restart service
sudo systemctl restart kiosk-monitor.service
```

**Solutions**:
1. Service should auto-restart Chromium
2. Check for memory issues: `free -h`
3. Increase GPU memory in `/boot/firmware/config.txt`: `gpu_mem=256`

### Display Issues

**Problem**: Wrong resolution or overscan
```bash
# Check current resolution
xrandr

# Edit display config
sudo nano /boot/firmware/config.txt
```

**Solutions**:
1. Adjust `hdmi_cvt` values in config.txt
2. Set `disable_overscan=1`
3. Try different `hdmi_group` and `hdmi_mode` values

### Network Connectivity

**Problem**: Pi can't reach Threadripper
```bash
# Check network status
ip addr show
ping 8.8.8.8
ping YOUR_THREADRIPPER_IP

# Check routing
ip route show
```

**Solutions**:
1. Verify static IP configuration in `/etc/dhcpcd.conf`
2. Check WiFi/Ethernet connection
3. Restart networking: `sudo systemctl restart dhcpcd`

### Performance Issues

**Problem**: Slow loading or choppy display
```bash
# Check system resources
htop
free -h
vcgencmd measure_temp
vcgencmd get_throttled
```

**Solutions**:
1. Ensure adequate cooling for Pi 5
2. Use quality power supply (5V 5A recommended)
3. Increase GPU memory: `gpu_mem=256`
4. Disable unnecessary services

## 🔧 Manual Controls

### Start Kiosk Manually
```bash
/home/pi/kiosk/start-kiosk.sh
```

### Stop Kiosk
```bash
pkill chromium
```

### Restart Kiosk Service
```bash
sudo systemctl restart kiosk-monitor.service
```

### Access Desktop
- Press `Ctrl+Alt+F2` to switch to console
- Press `Ctrl+Alt+F7` to return to kiosk

### Emergency Desktop Access
```bash
# Disable kiosk service temporarily
sudo systemctl stop kiosk-monitor.service
pkill chromium

# Re-enable later
sudo systemctl start kiosk-monitor.service
```

## 📊 System Monitoring

### Check System Health
```bash
# Temperature
vcgencmd measure_temp

# Throttling status
vcgencmd get_throttled

# GPU memory
vcgencmd get_mem gpu

# System load
uptime
```

### View System Logs
```bash
# Kiosk service logs
journalctl -u kiosk-monitor.service -n 50

# System logs
dmesg | tail -20

# X server logs
cat ~/.local/share/xorg/Xorg.0.log
```

## 🔄 Reset to Defaults

### Reset Kiosk Configuration
```bash
# Stop services
sudo systemctl stop kiosk-monitor.service
sudo systemctl disable kiosk-monitor.service

# Remove kiosk files
rm -rf /home/pi/kiosk
rm -f /home/pi/.config/openbox/autostart

# Restore DHCP
sudo cp /etc/dhcpcd.conf.backup /etc/dhcpcd.conf

# Remove display config
sudo nano /boot/firmware/config.txt  # Remove custom settings
```

### Factory Reset Pi
```bash
# Complete reset (nuclear option)
sudo apt install --reinstall raspberrypi-bootloader raspberrypi-kernel
sudo reboot

# Or reflash SD card with fresh Raspberry Pi OS
```

## 📞 Getting Help

### Collect Debug Information
```bash
# Create debug report
cat > /home/pi/debug-report.txt << EOF
Date: $(date)
Pi Model: $(cat /proc/device-tree/model)
OS Version: $(cat /etc/os-release | head -1)
Kernel: $(uname -a)
Memory: $(free -h)
Temperature: $(vcgencmd measure_temp)
Throttling: $(vcgencmd get_throttled)
Network: $(ip addr show)
Kiosk Service: $(sudo systemctl status kiosk-monitor.service)
Last 10 Kiosk Logs:
$(journalctl -u kiosk-monitor.service -n 10)
EOF

echo "Debug report saved to /home/pi/debug-report.txt"
```

### Support Checklist
Before asking for help, ensure you have:
- [ ] Tried the solutions above
- [ ] Generated debug report
- [ ] Verified Threadripper monitor works from another device
- [ ] Confirmed Pi 5 has adequate power and cooling
- [ ] Checked network connectivity between devices
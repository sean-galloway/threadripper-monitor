# Threadripper Beast Monitor

A **Vault-Tec inspired system monitoring dashboard** designed for AMD Threadripper workstations. Features real-time CPU performance monitoring with individual thread visualization, GPU metrics, thermal management, and memory usage tracking in a retro-futuristic terminal interface.

![Vault-Tec Threadripper Monitor](docs/image0.jpeg)

## 🎯 Features

### 📊 **Real-Time System Monitoring**
- **CPU Performance Matrix**: 4 round gauges (Load, Frequency, Power, Cache Hit) + 48-thread activity matrix
- **GPU Status**: Load, VRAM usage, clock speeds, and power consumption
- **Thermal Control**: 6 temperature sensors (CPU, GPU, Ambient, VRM, NVMe, Case)
- **Memory Subsystem**: Live usage history with mountain chart visualization
- **System Status**: Core component health indicators with color-coded status

### 🎨 **Vault-Tec Aesthetic**
- Retro-futuristic green terminal styling
- Vault Boy mascot integration
- Authentic Fallout-inspired UI elements
- Fixed 1920x1200 kiosk layout optimized for dedicated displays

### 🔌 **Data Sources**
- **WebSocket**: Real-time streaming metrics (preferred)
- **REST API**: HTTP fallback for metrics access
- **Demo Mode**: Simulated data when hardware monitoring unavailable

## 🏗️ Architecture

```
threadripper-beast-monitor/
├── src/
│   ├── monitor/
│   │   ├── system_collector.py    # Hardware metrics collection
│   │   └── web_server.py          # Tornado web server + WebSocket
│   └── static/                    # Frontend dashboard
│       ├── css/                   # Modular CSS components
│       ├── js/                    # JavaScript gauges & components
│       └── index.html             # Main dashboard
├── start.sh                       # Quick start script
└── requirements.txt               # Python dependencies
```

## 🚀 Quick Start

### Prerequisites
- **Python 3.8+** (tested up to Python 3.12)
- **AMD Threadripper CPU** (tested on 24-core/48-thread systems)
- **NVIDIA GPU** (optional, for GPU monitoring)
- **Linux** (Ubuntu 20.04+ recommended)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/threadripper-beast-monitor.git
   cd threadripper-beast-monitor
   ```

2. **Set up Python environment:**
   ```bash
   python3 -m venv trpmonVenv
   source trpmonVenv/bin/activate
   pip install -r requirements.txt
   ```
   
   > **Note**: Python 3.12+ compatibility is ensured through automatic setuptools installation for GPUtil support.

3. **Install system monitoring dependencies:**
   ```bash
   # For GPU monitoring (NVIDIA)
   sudo apt install nvidia-smi

   # For CPU/system monitoring
   sudo apt install lm-sensors
   sudo sensors-detect
   ```

4. **Start the server:**
   ```bash
   ./start.sh
   ```

5. **Open dashboard:**
   Navigate to `http://localhost:8080` in your web browser.

## 🖥️ Raspberry Pi Kiosk Setup

Transform a Raspberry Pi into a dedicated monitoring kiosk display:

### Hardware Requirements
- **Raspberry Pi 5** (8GB recommended, 4GB minimum)
- **1920x1200+ display** (for optimal 1920x1200 layout)
- **HDMI cable**
- **16GB+ microSD card**
- **Network connection** to your Threadripper system

### Automated Setup Scripts

The `/rpi` directory contains organized setup scripts for Raspberry Pi 5:

1. **`01-setup-system.sh`** - Initial system setup
   - Updates packages and installs required software
   - Configures auto-login and minimal desktop environment
   - Installs Chromium, X11, and OpenBox for kiosk mode
   - Sets up basic directory structure

2. **`02-configure-kiosk.sh`** - Kiosk mode configuration
   - Creates optimized startup script for Pi 5
   - Configures Chromium with proper kiosk flags
   - Sets up systemd service for automatic recovery
   - Disables screen blanking and power management

3. **`03-kiosk-config.sh`** - Final configuration (EDIT FIRST!)
   - **REQUIRED**: Set your Threadripper system's IP address
   - Optional static IP configuration for the Pi
   - Display resolution settings (1920x1200 default)
   - Creates connection test script for troubleshooting

4. **`troubleshooting.md`** - Comprehensive troubleshooting guide
   - Common issues and solutions
   - Manual control commands
   - System monitoring tools
   - Debug information collection

### Quick Setup Process

1. **Prepare SD card:**
   - Flash Raspberry Pi OS to SD card using Raspberry Pi Imager
   - Enable SSH and configure Wi-Fi during imaging process

2. **Copy setup files:**
   - Transfer the `/rpi` directory from your Threadripper system to the Pi
   - All scripts are located in the `/rpi` directory of this repository

3. **Configure your settings:**
   - **CRITICAL**: Edit `03-kiosk-config.sh` first to set your Threadripper system's IP address
   - Review display resolution settings if using non-standard monitor
   - Adjust network configuration if static IP is desired

4. **Run setup scripts in sequence:**
   - Execute `01-setup-system.sh` for initial system configuration
   - Execute `02-configure-kiosk.sh` for kiosk mode setup
   - Execute `03-kiosk-config.sh` for final configuration (after editing)

5. **Test and activate:**
   - Use the generated test script to verify connection to your Threadripper system
   - Reboot the Pi to activate kiosk mode
   - The dashboard should load automatically and display your system metrics

### Manual Configuration (if needed)

If the automated scripts don't work for your setup, see the troubleshooting guide in `/rpi/troubleshooting.md` for manual configuration steps and debugging tools.

## 🛠️ Development

### Running in Development Mode
```bash
# Enable debug mode
export DEBUG=true
python -m monitor.web_server
```

### API Endpoints
- **WebSocket**: `ws://localhost:8080/ws` - Real-time metrics stream
- **REST API**: `http://localhost:8080/api/metrics` - HTTP metrics endpoint
- **Dashboard**: `http://localhost:8080/` - Main interface

### Metrics Data Format
```json
{
  "cpu": {
    "usage": 45.2,
    "frequency": 3800,
    "power": 125.5,
    "per_core_usage": [23.1, 67.8, ...] // 48 values for Threadripper
  },
  "gpu": {
    "usage": 78.5,
    "memory_used": 8192,
    "memory_total": 24576,
    "clock": 1935,
    "power": 320
  },
  "temperatures": {
    "cpu": 62.0,
    "gpu": 74.0
  },
  "memory": {
    "used_gb": 45.2,
    "total_gb": 128.0,
    "percent": 35.3
  }
}
```

### Adding New Gauges
1. Create CSS in `src/static/css/gauges/`
2. Create JavaScript component in `src/static/js/components/`
3. Add to dashboard layout in `index.html`
4. Update WebSocket data handler

## 📊 Supported Hardware

### ✅ Tested Systems
- **AMD Threadripper 3970X** (32-core/64-thread)
- **AMD Threadripper 3960X** (24-core/48-thread)
- **NVIDIA RTX 4090, 4080, 3090 Series**

### 🔧 Requirements
- **CPU**: AMD Threadripper (any generation)
- **GPU**: NVIDIA with `nvidia-smi` support (optional)
- **Sensors**: `lm-sensors` compatible motherboard
- **OS**: Linux (Ubuntu, Debian, Arch, etc.)

## 🎨 Customization

### Color Themes
Edit CSS variables in `src/static/css/base.css`:
```css
:root {
  --vault-green: #00ff41;    /* Primary accent */
  --vault-amber: #ffd700;    /* Warnings/titles */
  --bg-panel: rgba(0, 20, 0, 0.8);  /* Panel backgrounds */
}
```

### Layout Modifications
- **Resolution**: Modify grid in `src/static/css/kiosk-layout.css`
- **Panel sizes**: Adjust `grid-template-columns` and `grid-template-rows`
- **Component placement**: Update grid positioning classes

### Thread Count Adjustment
For non-48 thread systems, modify thread count in `src/static/index.html`:
```javascript
// Change from 48 to your thread count
for (let i = 0; i < YOUR_THREAD_COUNT; i++) {
```

## 🚦 Status Indicators

- 🟢 **Normal**: System operating within safe parameters
- 🟡 **Warning**: Elevated temperatures or usage (caution)
- 🔴 **Error**: Critical temperatures or system stress

### Thresholds
- **CPU Warning**: >70°C or >70% usage
- **CPU Critical**: >80°C or >90% usage
- **GPU Warning**: >75°C or >80% usage
- **GPU Critical**: >85°C or >95% usage

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Development Guidelines
- Follow existing CSS/JS structure
- Test on actual Threadripper hardware when possible
- Maintain Vault-Tec visual consistency
- Update README for new features

## 🐛 Known Issues

- **Cache Hit Rate**: Currently estimated (no reliable hardware metric)
- **VRM/Case Temps**: May require additional sensor configuration
- **Non-NVIDIA GPUs**: Limited GPU monitoring support
- **Windows**: Untested (Linux recommended)

## 🔮 Roadmap

- [ ] Intel CPU support
- [ ] AMD GPU monitoring
- [ ] Historical data persistence
- [ ] Mobile-responsive layout
- [ ] Custom alert thresholds
- [ ] Sound notifications
- [ ] Multiple system monitoring

## 📞 Support

- **Issues**: GitHub Issues tab
- **Discussions**: GitHub Discussions
- **Hardware compatibility**: Include system specs in issue reports

---

**Built for AMD Threadripper enthusiasts who want to monitor their beast in style.** 🔥

*Inspired by the Fallout universe - "The future is now, thanks to Vault-Tec!"*

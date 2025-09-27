/**
 * Simple Gauge System - Clean Implementation
 * Using gauge.js library for robust, reliable gauges
 */

class SimpleGaugeSystem {
  constructor() {
    this.gauges = {};
    this.defaultOptions = {
      lines: 12,
      angle: 0.5,
      lineWidth: 0.3,
      radiusScale: 0.9,
      pointer: {
        length: 0.35,
        strokeWidth: 0.02,
        color: '#00ff41',
        iconPath: null,
        iconScale: 1,
        iconAngle: 0
      },
      limitMax: true,
      limitMin: true,
      colorStart: '#00ff41',
      colorStop: '#00ff41',
      strokeColor: 'rgba(0, 255, 65, 0.2)',
      generateGradient: false,
      highDpiSupport: true,
      animationSpeed: 32, // Reasonable animation speed for visible movement
      staticZones: [
        {strokeStyle: '#00ff41', min: 0, max: 70},      // Normal (green)
        {strokeStyle: '#ff9900', min: 70, max: 85},     // Warning (amber)
        {strokeStyle: '#ff4444', min: 85, max: 100}     // Danger (red)
      ]
    };
  }

  /**
   * Create retro SVG overlay with tick marks
   * @param {HTMLElement} mountPoint - Mount point element
   * @param {string} containerId - Container ID for unique labeling
   * @param {Object} options - Gauge options
   */
  createRetroOverlay(mountPoint, containerId, options) {
    const scale = options.scale || 1.0;
    const baseSize = 160;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('gauge-overlay');
    const size = baseSize * scale;
    svg.setAttribute('viewBox', `${-size*0.2} ${size*0.35} ${size*1.4} ${size*0.8}`);
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';
    svg.style.width = '100%';
    svg.style.height = '100%';
    svg.style.pointerEvents = 'none';
    svg.style.zIndex = '10';

    // Create tick marks group
    const tickGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    tickGroup.classList.add('tick-marks');

    // Tick mark positions for true semicircle - scaled properly
    const centerX = size / 2;
    const centerY = size;
    const majorInnerRadius = (size / 2) * 0.78;
    const majorOuterRadius = (size / 2) * 0.87;
    const minorInnerRadius = (size / 2) * 0.81;
    const minorOuterRadius = (size / 2) * 0.85;
    const textRadius = (size / 2) * 1.15;

    // Generate major tick marks (5 total) and minor tick marks (4 between each major)
    for (let i = 0; i < 17; i++) { // 5 major + 12 minor = 17 total
      // Angle from 180° to 360° (bottom semicircle, 180-degree sweep)
      const angle = 180 + (i / 16) * 180;
      const radians = (angle * Math.PI) / 180;

      // Determine if this is a major tick (every 4th tick)
      const isMajor = i % 4 === 0;

      const innerRadius = isMajor ? majorInnerRadius : minorInnerRadius;
      const outerRadius = isMajor ? majorOuterRadius : minorOuterRadius;

      const innerX = centerX + Math.cos(radians) * innerRadius;
      const innerY = centerY + Math.sin(radians) * innerRadius;
      const outerX = centerX + Math.cos(radians) * outerRadius;
      const outerY = centerY + Math.sin(radians) * outerRadius;

      // Create tick line
      const tickLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      tickLine.setAttribute('x1', innerX);
      tickLine.setAttribute('y1', innerY);
      tickLine.setAttribute('x2', outerX);
      tickLine.setAttribute('y2', outerY);
      tickLine.classList.add(isMajor ? 'tick-line-major' : 'tick-line-minor');

      tickGroup.appendChild(tickLine);

      // Add text labels only for major ticks
      if (isMajor) {
        const textX = centerX + Math.cos(radians) * textRadius;
        const textY = centerY + Math.sin(radians) * textRadius;

        // Calculate tick value based on gauge type
        let tickValue = this.calculateTickValue(containerId, i / 4, options);

        // Create text label
        const tickText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        tickText.setAttribute('x', textX);
        tickText.setAttribute('y', textY);
        tickText.setAttribute('text-anchor', 'middle');
        tickText.setAttribute('dominant-baseline', 'central');
        tickText.classList.add('tick-text');
        tickText.textContent = tickValue;

        tickGroup.appendChild(tickText);
      }
    }

    svg.appendChild(tickGroup);
    mountPoint.appendChild(svg);

    return svg;
  }

  /**
   * Calculate appropriate tick value for each position
   * @param {string} containerId - Container ID
   * @param {number} tickIndex - Index (0-4)
   * @param {Object} options - Gauge options
   */
  calculateTickValue(containerId, tickIndex, options) {
    const min = options.minValue || 0;
    const max = options.maxValue || 100;
    const value = min + (tickIndex / 4) * (max - min);

    // Format based on gauge type
    if (containerId.includes('freq')) {
      return (value / 1000).toFixed(1); // Convert MHz to GHz
    } else if (containerId.includes('power')) {
      return Math.round(value);
    } else if (containerId.includes('cache')) {
      return Math.round(value);
    } else {
      return Math.round(value);
    }
  }

  /**
   * Create a temperature gauge (vertical elliptical bar)
   * @param {string} containerId - DOM element ID
   * @param {Object} options - Gauge configuration
   */
  createTemperatureGauge(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.error(`Container ${containerId} not found`);
      return null;
    }

    const mountPoint = container.querySelector('.temp-gauge-mount');
    if (!mountPoint) {
      console.error(`Temperature gauge mount point not found in ${containerId}`);
      return null;
    }

    const gaugeOptions = {
      ...this.defaultOptions,
      ...options
    };

    try {
      const canvas = document.createElement('canvas');
      const width = 60; // Even thinner
      const height = 130; // Same height as dial gauges (approx)
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';

      mountPoint.style.width = width + 'px';
      mountPoint.style.height = height + 'px';
      mountPoint.appendChild(canvas);

      const ctx = canvas.getContext('2d');

      const tempGauge = {
        canvas: canvas,
        ctx: ctx,
        value: 0,
        minValue: gaugeOptions.minValue || 0,
        maxValue: gaugeOptions.maxValue || 100,
        width: width,
        height: height,
        centerX: width / 2,
        gaugeWidth: 14, // Thinner gauge width
        gaugeTop: 15,
        gaugeHeight: height - 30,

        draw() {
          this.ctx.clearRect(0, 0, this.width, this.height);
          this.drawBackground();
          this.drawTicks();
          this.drawFill();
          this.drawBorder();
        },

        drawBackground() {
          // Draw rounded rectangle (pill shape) background
          this.ctx.fillStyle = 'rgba(0, 20, 0, 0.8)';
          this.ctx.beginPath();

          const x = this.centerX - this.gaugeWidth/2;
          const y = this.gaugeTop;
          const width = this.gaugeWidth;
          const height = this.gaugeHeight;
          const radius = this.gaugeWidth/2; // Semi-circular ends

          this.ctx.roundRect(x, y, width, height, radius);
          this.ctx.fill();
        },

        drawTicks() {
          // Draw 3 major ticks and 2 minor ticks between each major tick
          const totalTicks = 9; // 3 major + 6 minor

          for (let i = 0; i <= totalTicks; i++) {
            const isMajor = i % 3 === 0; // Major ticks at positions 0, 3, 6, 9
            const tickY = this.gaugeTop + (i / totalTicks) * this.gaugeHeight;

            // Tick line length
            const tickLength = isMajor ? 8 : 4;
            const tickX1 = this.centerX + this.gaugeWidth/2 + 2;
            const tickX2 = tickX1 + tickLength;

            // Draw tick line
            this.ctx.strokeStyle = '#00ff41';
            this.ctx.lineWidth = isMajor ? 2 : 1;
            this.ctx.beginPath();
            this.ctx.moveTo(tickX1, tickY);
            this.ctx.lineTo(tickX2, tickY);
            this.ctx.stroke();

            // Add labels for major ticks
            if (isMajor) {
              const value = this.maxValue - (i / totalTicks) * (this.maxValue - this.minValue);
              this.ctx.fillStyle = '#00ff41';
              this.ctx.font = '10px Orbitron, monospace';
              this.ctx.textAlign = 'left';
              this.ctx.textBaseline = 'middle';
              this.ctx.fillText(Math.round(value), tickX2 + 3, tickY);
            }
          }
        },

        drawFill() {
          const normalizedValue = (this.value - this.minValue) / (this.maxValue - this.minValue);
          const fillHeight = this.gaugeHeight * normalizedValue;
          const fillTop = this.gaugeTop + this.gaugeHeight - fillHeight;

          // Determine color based on value (generic thresholds)
          let fillColor;
          const percentage = normalizedValue * 100;
          if (percentage < 60) {
            fillColor = '#00ff41'; // Green
          } else if (percentage < 80) {
            fillColor = '#ff9900'; // Amber
          } else {
            fillColor = '#ff4444'; // Red
          }

          // Create clipping path for rounded rectangle fill
          this.ctx.save();
          this.ctx.beginPath();

          const x = this.centerX - this.gaugeWidth/2 + 1;
          const y = this.gaugeTop + 1;
          const width = this.gaugeWidth - 2;
          const height = this.gaugeHeight - 2;
          const radius = this.gaugeWidth/2 - 1; // Semi-circular ends, slightly smaller

          this.ctx.roundRect(x, y, width, height, radius);
          this.ctx.clip();

          // Draw fill
          this.ctx.fillStyle = fillColor;
          this.ctx.fillRect(this.centerX - this.gaugeWidth/2, fillTop, this.gaugeWidth, fillHeight);

          // Add glow effect
          this.ctx.shadowColor = fillColor;
          this.ctx.shadowBlur = 8;
          this.ctx.fillRect(this.centerX - this.gaugeWidth/2, fillTop, this.gaugeWidth, fillHeight);
          this.ctx.shadowBlur = 0;

          this.ctx.restore();
        },

        drawBorder() {
          // Draw rounded rectangle border
          this.ctx.strokeStyle = 'rgba(0, 255, 65, 0.6)';
          this.ctx.lineWidth = 2;
          this.ctx.beginPath();

          const x = this.centerX - this.gaugeWidth/2;
          const y = this.gaugeTop;
          const width = this.gaugeWidth;
          const height = this.gaugeHeight;
          const radius = this.gaugeWidth/2; // Semi-circular ends

          this.ctx.roundRect(x, y, width, height, radius);
          this.ctx.stroke();
        },

        set(value) {
          this.value = Math.max(this.minValue, Math.min(this.maxValue, value));
          this.draw();
        }
      };

      console.log(`Temperature gauge created for ${containerId}`);
      tempGauge.set(0);

      this.gauges[containerId] = {
        gauge: tempGauge,
        canvas: canvas,
        container: container,
        options: gaugeOptions,
        currentValue: 0,
        isTemperature: true
      };

      return tempGauge;
    } catch (error) {
      console.error(`Failed to create temperature gauge for ${containerId}:`, error);
      return null;
    }
  }

  /**
   * Create a new gauge
   * @param {string} containerId - DOM element ID
   * @param {Object} options - Gauge configuration
   */
  createGauge(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.error(`Container ${containerId} not found`);
      return null;
    }

    // Find the gauge mount point within the container
    const mountPoint = container.querySelector('.gauge-mount');
    if (!mountPoint) {
      console.error(`Gauge mount point not found in ${containerId}`);
      return null;
    }

    // Merge options with defaults
    const gaugeOptions = {
      ...this.defaultOptions,
      ...options
    };

    // Get scale factor from options (default 1.0)
    const scale = options.scale || 1.0;
    const baseSize = 160; // Increased size to accommodate spaced numbers
    const size = baseSize * scale;

    try {
      // Create custom semicircle gauge with extra space for numbers
      const canvas = document.createElement('canvas');
      const canvasHeight = (size / 2) + 30; // Extra height for numbers
      const canvasWidth = size + 40; // Extra width for side numbers
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      canvas.style.width = canvasWidth + 'px';
      canvas.style.height = canvasHeight + 'px';

      mountPoint.style.width = canvasWidth + 'px';
      mountPoint.style.height = canvasHeight + 'px';
      mountPoint.appendChild(canvas);

      const ctx = canvas.getContext('2d');

      // Create simple gauge object
      const gauge = {
        canvas: canvas,
        ctx: ctx,
        value: 0,
        minValue: gaugeOptions.minValue || 0,
        maxValue: gaugeOptions.maxValue || 100,
        size: size,
        centerX: canvasWidth / 2, // Center horizontally in wider canvas
        centerY: (size / 2) + 10, // Move dial down slightly
        radius: (size / 2) * 0.8,

        draw() {
          this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
          this.drawArc();
          this.drawTicks();
          this.drawNeedle();
        },

        drawArc() {
          // Draw background arc
          this.ctx.beginPath();
          this.ctx.arc(this.centerX, this.centerY, this.radius, Math.PI, 2 * Math.PI);
          this.ctx.strokeStyle = 'rgba(0, 255, 65, 0.3)';
          this.ctx.lineWidth = 2;
          this.ctx.stroke();
        },

        drawTicks() {
          // Draw 5 major ticks with numbers
          for (let i = 0; i < 5; i++) {
            const angle = Math.PI + (i / 4) * Math.PI;
            const innerRadius = this.radius * 0.9;
            const outerRadius = this.radius * 1.05;
            const textRadius = this.radius * 1.25;

            const x1 = this.centerX + Math.cos(angle) * innerRadius;
            const y1 = this.centerY + Math.sin(angle) * innerRadius;
            const x2 = this.centerX + Math.cos(angle) * outerRadius;
            const y2 = this.centerY + Math.sin(angle) * outerRadius;
            const textX = this.centerX + Math.cos(angle) * textRadius;
            const textY = this.centerY + Math.sin(angle) * textRadius;

            // Draw tick line
            this.ctx.beginPath();
            this.ctx.moveTo(x1, y1);
            this.ctx.lineTo(x2, y2);
            this.ctx.strokeStyle = '#00ff41';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            // Calculate and draw tick value
            const value = this.minValue + (i / 4) * (this.maxValue - this.minValue);
            const displayValue = this.formatTickValue(value);

            this.ctx.fillStyle = '#00ff41';
            this.ctx.font = '14px Orbitron, monospace';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(displayValue, textX, textY);
          }
        },

        formatTickValue(value) {
          // Format based on gauge range
          if (this.maxValue === 5000) { // CPU Freq
            return (value / 1000).toFixed(1);
          } else if (this.maxValue === 3) { // GPU Clock (GHz)
            return value.toFixed(1);
          } else if (this.maxValue === 180 || this.maxValue === 600) { // Power
            return Math.round(value);
          } else if (this.maxValue === 100) { // Load or Cache Hit
            return Math.round(value);
          } else if (this.maxValue === 32) { // VRAM
            return Math.round(value);
          } else {
            return Math.round(value);
          }
        },

        drawNeedle() {
          const normalizedValue = (this.value - this.minValue) / (this.maxValue - this.minValue);
          const angle = Math.PI + normalizedValue * Math.PI;

          const needleLength = this.radius * 0.7;
          const needleX = this.centerX + Math.cos(angle) * needleLength;
          const needleY = this.centerY + Math.sin(angle) * needleLength;

          // Draw needle
          this.ctx.beginPath();
          this.ctx.moveTo(this.centerX, this.centerY);
          this.ctx.lineTo(needleX, needleY);
          this.ctx.strokeStyle = '#00ff41';
          this.ctx.lineWidth = 3;
          this.ctx.stroke();

          // Draw center dot
          this.ctx.beginPath();
          this.ctx.arc(this.centerX, this.centerY, 4, 0, 2 * Math.PI);
          this.ctx.fillStyle = '#00ff41';
          this.ctx.fill();
        },

        set(value) {
          this.value = value;
          this.draw();
        }
      };

      // Initialize gauge
      console.log(`Initializing ${containerId} custom gauge at 0`);
      gauge.set(0);

      // Store gauge reference
      this.gauges[containerId] = {
        gauge: gauge,
        canvas: canvas,
        container: container,
        options: gaugeOptions,
        currentValue: 0
      };

      console.log(`Gauge created for ${containerId}`);
      return gauge;
    } catch (error) {
      console.error(`Failed to create gauge for ${containerId}:`, error);
      return null;
    }
  }

  /**
   * Update gauge value
   * @param {string} containerId - Gauge container ID
   * @param {number} value - New value
   */
  setValue(containerId, value) {
    const gaugeData = this.gauges[containerId];
    if (!gaugeData) {
      console.warn(`Gauge ${containerId} not found`);
      return;
    }

    try {
      // Get min/max values for this gauge
      const minValue = gaugeData.options.minValue || 0;
      const maxValue = gaugeData.options.maxValue || 100;

      console.log(`${containerId}: Setting value ${value} (range: ${minValue}-${maxValue})`);

      // Update gauge with raw value - our custom gauge handles normalization
      gaugeData.gauge.set(value);

      gaugeData.currentValue = value; // Store the actual value

      // Update text reading
      this.updateReading(containerId, value);

      // Update container state
      this.updateContainerState(containerId, value);

    } catch (error) {
      console.error(`Failed to update gauge ${containerId}:`, error);
    }
  }

  /**
   * Update text reading display
   * @param {string} containerId - Container ID
   * @param {number} value - Current value
   */
  updateReading(containerId, value) {
    const gaugeData = this.gauges[containerId];
    if (!gaugeData) return;

    const readingElement = gaugeData.container.querySelector('.gauge-reading');
    if (!readingElement) return;

    // Format value based on gauge type
    let formattedValue = value.toFixed(1);
    let unit = '';

    // Determine unit based on container ID
    if (containerId.includes('load') || containerId.includes('cache')) {
      unit = '%';
      formattedValue = Math.round(value);
    } else if (containerId.includes('freq')) {
      unit = ' GHz';
      formattedValue = (value / 1000).toFixed(1);
    } else if (containerId.includes('power')) {
      unit = ' W';
      formattedValue = Math.round(value);
    } else if (containerId.includes('temp')) {
      unit = '°C';
      formattedValue = Math.round(value);
    } else if (containerId.includes('vram')) {
      unit = 'GB';
      formattedValue = `${Math.round(value)}/32`;
    } else if (containerId.includes('clock')) {
      unit = ' GHz';
      formattedValue = value.toFixed(2);
    }

    readingElement.textContent = formattedValue + unit;
  }

  /**
   * Update container visual state based on value
   * @param {string} containerId - Container ID
   * @param {number} value - Current value
   */
  updateContainerState(containerId, value) {
    const gaugeData = this.gauges[containerId];
    if (!gaugeData) return;

    const container = gaugeData.container;

    // Remove existing state classes
    container.classList.remove('normal', 'warning', 'danger');

    // Determine thresholds (can be customized per gauge)
    let warningThreshold = 70;
    let dangerThreshold = 85;

    // Custom thresholds for specific gauges
    if (containerId.includes('cache')) {
      // Cache hit rate - lower is worse
      warningThreshold = 90;
      dangerThreshold = 85;

      if (value >= warningThreshold) {
        container.classList.add('normal');
      } else if (value >= dangerThreshold) {
        container.classList.add('warning');
      } else {
        container.classList.add('danger');
      }
    } else {
      // Standard gauges - higher is worse
      if (value < warningThreshold) {
        container.classList.add('normal');
      } else if (value < dangerThreshold) {
        container.classList.add('warning');
      } else {
        container.classList.add('danger');
      }
    }
  }

  /**
   * Get current gauge value
   * @param {string} containerId - Container ID
   * @returns {number} Current value
   */
  getValue(containerId) {
    const gaugeData = this.gauges[containerId];
    return gaugeData ? gaugeData.currentValue : 0;
  }

  /**
   * Remove a gauge
   * @param {string} containerId - Container ID
   */
  removeGauge(containerId) {
    const gaugeData = this.gauges[containerId];
    if (!gaugeData) return;

    // Clean up canvas
    if (gaugeData.canvas && gaugeData.canvas.parentNode) {
      gaugeData.canvas.parentNode.removeChild(gaugeData.canvas);
    }

    delete this.gauges[containerId];
    console.log(`Gauge ${containerId} removed`);
  }

  /**
   * Get all gauge IDs
   * @returns {Array} Array of gauge container IDs
   */
  getGaugeIds() {
    return Object.keys(this.gauges);
  }

  /**
   * Test function - animate a gauge with demo values
   * @param {string} containerId - Container ID
   */
  testAnimate(containerId) {
    let value = 0;
    const interval = setInterval(() => {
      this.setValue(containerId, value);
      value += 5;
      if (value > 100) {
        clearInterval(interval);
        console.log(`Test animation completed for ${containerId}`);
      }
    }, 200);
  }
}

// Create global instance
window.gaugeSystem = new SimpleGaugeSystem();

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SimpleGaugeSystem;
}
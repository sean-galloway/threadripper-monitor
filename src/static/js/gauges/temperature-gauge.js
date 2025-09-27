/**
 * Temperature Gauge - Isolated Component
 * Simple, standalone temperature gauge with canvas rendering
 */

class TemperatureGauge {
  constructor(containerId, options = {}) {
    this.containerId = containerId;
    this.container = document.getElementById(containerId);

    if (!this.container) {
      console.error(`Temperature gauge container ${containerId} not found`);
      return null;
    }

    // Configuration
    this.minValue = options.minValue || 0;
    this.maxValue = options.maxValue || 100;
    this.value = options.initialValue || 0;

    // Canvas dimensions - controlled by this component only
    this.canvasWidth = 65; // Wider to accommodate tick numbers
    this.canvasHeight = 110;
    this.gaugeWidth = 12; // Back to good size
    this.gaugeTop = 8;
    this.gaugeHeight = this.canvasHeight - 16;

    this.init();
  }

  init() {
    // Find the mount point
    this.mountPoint = this.container.querySelector('.temp-gauge-mount');
    if (!this.mountPoint) {
      console.error('Temperature gauge mount point not found');
      return;
    }

    // Create canvas
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvasWidth;
    this.canvas.height = this.canvasHeight;
    this.canvas.style.width = this.canvasWidth + 'px';
    this.canvas.style.height = this.canvasHeight + 'px';

    // Set mount point size
    this.mountPoint.style.width = this.canvasWidth + 'px';
    this.mountPoint.style.height = this.canvasHeight + 'px';
    this.mountPoint.appendChild(this.canvas);

    // Get context
    this.ctx = this.canvas.getContext('2d');
    this.centerX = this.canvasWidth / 2;

    // Initial draw
    this.draw();
  }

  draw() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

    // Draw components
    this.drawBackground();
    this.drawTicks();
    this.drawFill();
    this.drawBorder();
  }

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
  }

  drawTicks() {
    // Draw 3 major ticks and 2 minor ticks between each major tick
    const totalTicks = 9; // 3 major + 6 minor

    for (let i = 0; i <= totalTicks; i++) {
      const isMajor = i % 3 === 0; // Major ticks at positions 0, 3, 6, 9
      const tickY = this.gaugeTop + (i / totalTicks) * this.gaugeHeight;

      // Tick line length
      const tickLength = isMajor ? 6 : 3;
      const tickX1 = this.centerX + this.gaugeWidth/2 + 1;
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
        this.ctx.font = '9px Orbitron, monospace';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'middle';
        // Position text closer to avoid clipping
        this.ctx.fillText(Math.round(value), tickX2 + 2, tickY);
      }
    }
  }

  drawFill() {
    const normalizedValue = (this.value - this.minValue) / (this.maxValue - this.minValue);
    const fillHeight = this.gaugeHeight * normalizedValue;
    const fillTop = this.gaugeTop + this.gaugeHeight - fillHeight;

    // Determine color based on value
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
    const radius = this.gaugeWidth/2 - 1;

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

    // Update container state class
    this.updateContainerState(percentage);
  }

  drawBorder() {
    // Draw rounded rectangle border
    this.ctx.strokeStyle = 'rgba(0, 255, 65, 0.6)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();

    const x = this.centerX - this.gaugeWidth/2;
    const y = this.gaugeTop;
    const width = this.gaugeWidth;
    const height = this.gaugeHeight;
    const radius = this.gaugeWidth/2;

    this.ctx.roundRect(x, y, width, height, radius);
    this.ctx.stroke();
  }

  updateContainerState(percentage) {
    // Remove existing state classes
    this.container.classList.remove('normal', 'warning', 'danger');

    // Add appropriate state class
    if (percentage < 60) {
      this.container.classList.add('normal');
    } else if (percentage < 80) {
      this.container.classList.add('warning');
    } else {
      this.container.classList.add('danger');
    }
  }

  setValue(newValue) {
    this.value = Math.max(this.minValue, Math.min(this.maxValue, newValue));

    // Update reading display
    const readingElement = this.container.querySelector('.gauge-reading');
    if (readingElement) {
      readingElement.textContent = Math.round(this.value) + '°C';
    }

    // Redraw gauge
    this.draw();
  }

  getValue() {
    return this.value;
  }
}

// Export for use
window.TemperatureGauge = TemperatureGauge;
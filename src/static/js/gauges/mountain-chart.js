/**
 * Mountain Chart Gauge - Isolated Component
 * SVG-based time-series chart with gradient fill
 */

class MountainChart {
  constructor(containerId, options = {}) {
    this.containerId = containerId;
    this.container = document.getElementById(containerId);

    if (!this.container) {
      console.error(`Mountain chart container ${containerId} not found`);
      return null;
    }

    // Configuration
    this.title = options.title || 'Memory Usage (GB)';
    this.minValue = options.minValue || 0;
    this.maxValue = options.maxValue || 256;
    this.unit = options.unit || 'GB';
    this.maxDataPoints = options.maxDataPoints || 60;

    // Chart dimensions
    this.chartWidth = 400;
    this.chartHeight = 120;
    this.padding = { top: 10, right: 30, bottom: 20, left: 50 };

    // Data storage
    this.dataHistory = [];

    this.init();
  }

  init() {
    // Create the chart structure
    this.container.innerHTML = `
      <div class="gauge-title">${this.title}</div>
      <div class="chart-area">
        <svg class="mountain-svg" viewBox="0 0 ${this.chartWidth} ${this.chartHeight}" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="mountainGradient-${this.containerId}" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style="stop-color:#00ff41;stop-opacity:0.8"/>
              <stop offset="100%" style="stop-color:#00ff41;stop-opacity:0.1"/>
            </linearGradient>
          </defs>

          <!-- Origin line (left edge) -->
          <line class="origin-line" x1="${this.padding.left}" y1="${this.padding.top}" x2="${this.padding.left}" y2="${this.chartHeight - this.padding.bottom}" stroke="#00ff41" stroke-width="2"/>

          <!-- Grid lines -->
          <g class="mountain-grid-lines">
            ${this.createGridLines()}
          </g>

          <!-- Y-axis labels -->
          <g class="mountain-y-labels">
            ${this.createYAxisLabels()}
          </g>

          <!-- Mountain area and line -->
          <path class="mountain-area" id="${this.containerId}-area" fill="url(#mountainGradient-${this.containerId})" d=""/>
          <path class="mountain-line" id="${this.containerId}-line" d=""/>
        </svg>
      </div>
      <div class="time-labels">
        ${this.createTimeLabels()}
      </div>
    `;

    // Get SVG elements
    this.areaPath = document.getElementById(`${this.containerId}-area`);
    this.linePath = document.getElementById(`${this.containerId}-line`);

    // Initialize with baseline data
    this.initializeBaselineData();

    console.log(`Mountain chart initialized for ${this.containerId}`);
  }

  createGridLines() {
    let lines = '';

    // Horizontal grid lines (4 lines)
    for (let i = 1; i < 4; i++) {
      const y = (i * this.chartHeight) / 4;
      lines += `<line x1="${this.padding.left}" y1="${y}" x2="${this.chartWidth - this.padding.right}" y2="${y}"/>`;
    }

    // Vertical grid lines (5 lines)
    for (let i = 1; i < 5; i++) {
      const x = this.padding.left + (i * (this.chartWidth - this.padding.left - this.padding.right)) / 5;
      lines += `<line x1="${x}" y1="${this.padding.top}" x2="${x}" y2="${this.chartHeight - this.padding.bottom}"/>`;
    }

    return lines;
  }

  createYAxisLabels() {
    let labels = '';
    const values = [256, 192, 128, 64, 0]; // Specific values as requested

    values.forEach((value, i) => {
      const y = this.padding.top + (i * (this.chartHeight - this.padding.top - this.padding.bottom)) / (values.length - 1);
      // Right-aligned, slightly spaced off origin line
      labels += `<text x="${this.padding.left - 8}" y="${y + 4}" font-size="10" text-anchor="end">${value}</text>`;
    });

    return labels;
  }

  createTimeLabels() {
    let labels = '';

    // Left = 0m (now), Right = 5m (5 minutes ago)
    // Data flows left to right (new data appears on left, scrolls right)
    const timeValues = ['0m', '1m', '2m', '3m', '4m', '5m'];

    timeValues.forEach((timeLabel, index) => {
      // Calculate exact position to match vertical grid lines
      // Grid lines are at: padding.left + (i * chartAreaWidth / 5)
      // Convert to percentage of total time labels container width
      const chartAreaWidth = this.chartWidth - this.padding.left - this.padding.right;
      const gridLineX = this.padding.left + (index * chartAreaWidth / 5);
      const percentPosition = (gridLineX / this.chartWidth) * 100;
      labels += `<span style="left: ${percentPosition}%;">${timeLabel}</span>`;
    });

    return labels;
  }

  initializeBaselineData() {
    // Initialize with 60 data points (5 minutes of history)
    // Left=0m (newest), Right=5m (oldest)
    const now = Date.now();
    this.dataHistory = [];

    for (let i = 0; i < this.maxDataPoints; i++) {
      // i=0 is newest (leftmost/0m), i=maxDataPoints-1 is oldest (rightmost/5m)
      const timeAgo = i * 5000; // 5 seconds per point
      const baseValue = this.maxValue * 0.3 + Math.sin((this.maxDataPoints - 1 - i) * 0.1) * (this.maxValue * 0.2);
      const noise = (Math.random() - 0.5) * (this.maxValue * 0.1);
      const value = Math.max(this.minValue, Math.min(this.maxValue, baseValue + noise));

      this.dataHistory.push({
        timestamp: now - timeAgo,
        value: value
      });
    }

    this.updateChart();
  }

  addDataPoint(value) {
    // New data goes to the beginning (leftmost/0m position)
    this.dataHistory.unshift({
      timestamp: Date.now(),
      value: Math.max(this.minValue, Math.min(this.maxValue, value))
    });

    // Keep only the last maxDataPoints - remove from the end (right side)
    if (this.dataHistory.length > this.maxDataPoints) {
      this.dataHistory.pop(); // Remove oldest (rightmost) point
    }

    this.updateChart();
  }

  updateChart() {
    if (!this.dataHistory.length || !this.areaPath || !this.linePath) return;

    const chartAreaWidth = this.chartWidth - this.padding.left - this.padding.right;
    const chartAreaHeight = this.chartHeight - this.padding.top - this.padding.bottom;

    let areaPath = '';
    let linePath = '';

    // Data flows: index 0 = newest (0m, leftmost), index n = oldest (5m, rightmost)
    // NO reverse needed - dataHistory[0] should be at leftmost position
    this.dataHistory.forEach((point, index) => {
      const x = this.padding.left + (index / (this.dataHistory.length - 1)) * chartAreaWidth;
      const normalizedValue = (point.value - this.minValue) / (this.maxValue - this.minValue);
      const y = this.padding.top + chartAreaHeight - (normalizedValue * chartAreaHeight);

      if (index === 0) {
        // Start area path from bottom left (origin)
        areaPath = `M${this.padding.left},${this.chartHeight - this.padding.bottom} L${x},${y}`;
        linePath = `M${x},${y}`;
      } else {
        areaPath += ` L${x},${y}`;
        linePath += ` L${x},${y}`;
      }
    });

    // Close area path back to bottom right, then bottom left
    const lastX = this.padding.left + chartAreaWidth;
    areaPath += ` L${lastX},${this.chartHeight - this.padding.bottom} L${this.padding.left},${this.chartHeight - this.padding.bottom} Z`;

    this.areaPath.setAttribute('d', areaPath);
    this.linePath.setAttribute('d', linePath);
  }

  // Method to update with new data (for demo purposes)
  updateWithValue(value) {
    this.addDataPoint(value);
  }

  // Get current value
  getCurrentValue() {
    if (this.dataHistory.length === 0) return 0;
    return this.dataHistory[this.dataHistory.length - 1].value;
  }

  // Clear all data
  clearData() {
    this.dataHistory = [];
    this.areaPath.setAttribute('d', '');
    this.linePath.setAttribute('d', '');
  }
}

// Export for use
window.MountainChart = MountainChart;
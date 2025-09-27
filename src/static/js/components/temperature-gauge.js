/**
 * Retro Temperature Gauge Component - Updated with 30% Larger Defaults
 * Vault-Tec inspired thermometer-style gauge with standardized sizing
 */

// UPDATED DEFAULTS - 30% larger and auto-calculated thresholds
const TEMP_GAUGE_DEFAULTS = {
    title: 'Temperature',
    min: 0,
    max: 100,
    unit: '°C',
    size: 'medium',        // Now 156px instead of 120px (30% larger)
    showScale: true,
    animationSpeed: 800,

    // AUTO-CALCULATED THRESHOLDS (as percentages of max)
    warningThreshold: 0.7,  // 70% of max
    dangerThreshold: 0.85,  // 85% of max
    warningLevel: null,     // Will be auto-calculated
    dangerLevel: null       // Will be auto-calculated
};

export class RetroTemperatureGauge {
    constructor(containerId, options = {}) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);

        if (!this.container) {
            console.error(`Container element '${containerId}' not found`);
            return;
        }

        // MERGE: Global defaults -> User options
        this.options = {
            ...TEMP_GAUGE_DEFAULTS,
            ...options
        };

        // AUTO-CALCULATE thresholds if not provided
        if (this.options.warningLevel === null) {
            this.options.warningLevel = this.options.max * this.options.warningThreshold;
        }
        if (this.options.dangerLevel === null) {
            this.options.dangerLevel = this.options.max * this.options.dangerThreshold;
        }

        this.currentValue = 0;
        this.render();

        console.log(`RetroTemperatureGauge '${this.options.title}' initialized (30% larger defaults)`);
    }

    render() {
        const sizeClass = `retro-temp-gauge--${this.options.size}`;
        const scaleHTML = this.options.showScale ? this.generateScale() : '';

        this.container.innerHTML = `
            <div class="retro-temp-gauge ${sizeClass}">
                <div class="temp-gauge-header">
                    <div class="temp-gauge-title">${this.options.title}</div>
                </div>
                <div class="temp-gauge-body">
                    <div class="temp-display">
                        ${scaleHTML}
                        <div class="thermometer-container">
                            <div class="thermometer-tube">
                                <div class="temp-fill" id="${this.containerId}-fill"></div>
                                <div class="temp-bulb"></div>
                            </div>
                        </div>
                    </div>
                    <div class="temp-reading" id="${this.containerId}-text">
                        ${this.currentValue}${this.options.unit}
                    </div>
                </div>
            </div>
        `;

        this.fillElement = document.getElementById(`${this.containerId}-fill`);
        this.textElement = document.getElementById(`${this.containerId}-text`);

        this.updateStyling();
    }

    generateScale() {
        const steps = 5;
        const stepValue = this.options.max / (steps - 1);
        let scaleHTML = '<div class="temp-scale">';

        for (let i = steps - 1; i >= 0; i--) {
            const value = Math.round(stepValue * i);
            scaleHTML += `<div class="temp-mark">${value}°</div>`;
        }

        scaleHTML += '</div>';
        return scaleHTML;
    }

    setValue(temperature) {
        this.currentValue = Math.max(this.options.min, Math.min(this.options.max, temperature));
        this.updateFill();
        this.updateText();
        this.updateStyling();
    }

    updateFill() {
        if (!this.fillElement) return;

        const range = this.options.max - this.options.min;
        const normalizedValue = (this.currentValue - this.options.min) / range;
        const fillPercent = Math.max(0, Math.min(100, normalizedValue * 100));

        this.fillElement.style.height = fillPercent + '%';
        this.fillElement.style.transition = `height ${this.options.animationSpeed}ms ease`;
    }

    updateText() {
        if (!this.textElement) return;
        this.textElement.textContent = `${Math.round(this.currentValue)}${this.options.unit}`;
    }

    updateStyling() {
        if (!this.textElement || !this.fillElement) return;

        const gaugeContainer = this.container.querySelector('.retro-temp-gauge');

        // Remove existing threshold classes
        this.textElement.classList.remove('gauge-normal', 'gauge-warning', 'gauge-danger');
        this.fillElement.classList.remove('gauge-normal', 'gauge-warning', 'gauge-danger');
        if (gaugeContainer) {
            gaugeContainer.classList.remove('gauge-normal', 'gauge-warning', 'gauge-danger');
        }

        // STANDARDIZED THRESHOLD CALCULATION (percentage-based)
        const tempPercent = (this.currentValue / this.options.max) * 100;
        const warningPercent = (this.options.warningLevel / this.options.max) * 100;
        const dangerPercent = (this.options.dangerLevel / this.options.max) * 100;

        let thresholdClass = 'gauge-normal';
        if (tempPercent >= dangerPercent) {
            thresholdClass = 'gauge-danger';
        } else if (tempPercent >= warningPercent) {
            thresholdClass = 'gauge-warning';
        }

        // Apply standardized CSS classes
        if (gaugeContainer) {
            gaugeContainer.classList.add(thresholdClass);
        }
        this.textElement.classList.add(thresholdClass);
        this.fillElement.classList.add(thresholdClass);
    }

    getValue() {
        return this.currentValue;
    }

    destroy() {
        if (this.container) {
            this.container.innerHTML = '';
        }
        this.fillElement = null;
        this.textElement = null;
    }
}

// EASY GLOBAL CUSTOMIZATION
export function setTempGaugeDefaults(newDefaults) {
    Object.assign(TEMP_GAUGE_DEFAULTS, newDefaults);
    console.log('Temperature gauge defaults updated:', newDefaults);
}

// COMMON PRESETS
export const TEMP_GAUGE_PRESETS = {
    STANDARD: {},
    SMALL: { size: 'small' },
    LARGE: { size: 'large' },
    HIGH_TEMP: { max: 120, warningThreshold: 0.6, dangerThreshold: 0.75 },
    LOW_TEMP: { max: 60, warningThreshold: 0.8, dangerThreshold: 0.9 },
    AMBIENT: { max: 40, warningThreshold: 0.75, dangerThreshold: 0.9 }
};
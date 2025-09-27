/**
 * Retro Round Gauge Component - Updated with 30% Larger Defaults
 * Vault-Tec inspired needle-style gauge with standardized sizing
 */

// UPDATED DEFAULTS - 30% larger and auto-calculated thresholds
const ROUND_GAUGE_DEFAULTS = {
    title: 'Gauge',
    min: 0,
    max: 100,
    unit: '%',
    size: 'medium',        // Now 156px instead of 120px (30% larger)
    showScale: true,
    animationSpeed: 800,
    decimals: 0,

    // AUTO-CALCULATED THRESHOLDS (as percentages of max)
    warningThreshold: 0.7,  // 70% of max
    dangerThreshold: 0.85,  // 85% of max
    warningLevel: null,     // Will be auto-calculated
    dangerLevel: null       // Will be auto-calculated
};

export class RetroRoundGauge {
    constructor(containerId, options = {}) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);

        if (!this.container) {
            console.error(`Container element '${containerId}' not found`);
            return;
        }

        // Simple merge with defaults
        this.options = {
            ...ROUND_GAUGE_DEFAULTS,
            ...options
        };

        // Auto-calculate thresholds if not provided
        if (this.options.warningLevel === null) {
            this.options.warningLevel = this.options.max * this.options.warningThreshold;
        }
        if (this.options.dangerLevel === null) {
            this.options.dangerLevel = this.options.max * this.options.dangerThreshold;
        }

        this.currentValue = 0;
        this.render();
    }

    render() {
        const sizeClass = `retro-round-gauge--${this.options.size}`;

        this.container.innerHTML = `
            <div class="retro-round-gauge ${sizeClass}">
                <div class="gauge-header">
                    <div class="gauge-title">${this.options.title}</div>
                </div>
                <div class="gauge-body">
                    <div class="gauge-display">
                        <svg class="gauge-svg" viewBox="0 0 240 140">
                            <!-- FIXED: Arc path that matches tick mark positioning -->
                            <path class="gauge-bg-arc"
                                d="M 40 120 A 80 80 0 0 1 200 120"
                                fill="none"
                                stroke="rgba(0, 255, 65, 0.2)"
                                stroke-width="8"/>

                            <g class="gauge-marks" id="${this.containerId}-marks">
                                ${this.generateScaleMarks()}
                            </g>

                            <!-- Needle starts at far left (180 degrees) -->
                            <g class="gauge-needle" id="${this.containerId}-needle">
                                <line x1="120" y1="120" x2="120" y2="50"
                                    stroke="var(--gauge-primary-color, #00ff41)"
                                    stroke-width="3"
                                    stroke-linecap="round"/>
                                <circle cx="120" cy="120" r="6"
                                        fill="var(--gauge-primary-color, #00ff41)"
                                        stroke="var(--gauge-needle-center, rgba(0, 0, 0, 0.8))"
                                        stroke-width="2"/>
                            </g>
                        </svg>
                    </div>
                    <div class="gauge-reading" id="${this.containerId}-text">
                        ${this.formatValue(this.currentValue)}${this.options.unit}
                    </div>
                </div>
            </div>
        `;

        this.needleElement = document.getElementById(`${this.containerId}-needle`);
        this.textElement = document.getElementById(`${this.containerId}-text`);

        this.updateStyling();
    }

    generateScaleMarks() {
        if (!this.options.showScale) return '';

        let marksHTML = '';
        const numTicks = 5;
        const centerX = 120;
        const centerY = 120;
        const innerRadius = 68;
        const outerRadius = 78;
        const textRadius = 95;

        for (let i = 0; i < numTicks; i++) {
            const angle = 180 + (i / (numTicks - 1)) * 180;
            const radians = (angle * Math.PI) / 180;
            const value = this.options.min + (i / (numTicks - 1)) * (this.options.max - this.options.min);

            const innerX = centerX + Math.cos(radians) * innerRadius;
            const innerY = centerY + Math.sin(radians) * innerRadius;
            const outerX = centerX + Math.cos(radians) * outerRadius;
            const outerY = centerY + Math.sin(radians) * outerRadius;
            const textX = centerX + Math.cos(radians) * textRadius;
            const textY = centerY + Math.sin(radians) * textRadius;

            let textAnchor = 'middle';
            if (i === 0) textAnchor = 'start';
            else if (i === numTicks - 1) textAnchor = 'end';

            const displayValue = this.options.title === 'GPU Clock' ?
                (value / 1000).toFixed(1) : Math.round(value);

            marksHTML += `<line x1="${innerX}" y1="${innerY}" x2="${outerX}" y2="${outerY}" stroke="rgba(0, 255, 65, 0.8)" stroke-width="2"/>`;
            marksHTML += `<text x="${textX}" y="${textY}" text-anchor="${textAnchor}" dominant-baseline="central" fill="rgba(0, 255, 65, 1)" font-size="12" font-weight="bold" font-family="Orbitron, monospace">${displayValue}</text>`;
        }

        return marksHTML;
    }

    formatValue(value) {
        if (this.options.title === 'VRAM') {
            return `${this.formatDecimal(value)}/32GB`;
        } else if (this.options.title === 'GPU Clock' && value > 1000) {
            return `${this.formatDecimal(value / 1000)}GHz`;
        }
        return this.formatDecimal(value);
    }

    formatDecimal(value) {
        return this.options.decimals > 0 ? value.toFixed(this.options.decimals) : Math.round(value);
    }

    setValue(value) {
        this.currentValue = Math.max(this.options.min, Math.min(this.options.max, value));
        this.updateNeedle();
        this.updateText();
        this.updateStyling();
    }

    updateNeedle() {
        if (!this.needleElement) return;

        const range = this.options.max - this.options.min;
        const normalizedValue = (this.currentValue - this.options.min) / range;

        // SVG coordinate system: 180° = left (0%), 360° = right (100%)
        // But CSS transforms: 180° is upside down, so we need to adjust
        const svgAngle = 180 + (normalizedValue * 180);  // 180° to 360°

        // Convert SVG angle to CSS transform angle
        // CSS: 0° = up, 90° = right, 180° = down, 270° = left
        // We need: -90° = left (0%), +90° = right (100%)
        const cssAngle = svgAngle - 270; // Convert SVG to CSS coordinate system

        console.log(`Needle update: value=${this.currentValue}, normalized=${normalizedValue.toFixed(3)}, svgAngle=${svgAngle}°, cssAngle=${cssAngle}°`);

        // Clear any existing transform attribute first
        this.needleElement.removeAttribute('transform');

        // Use CSS transform with proper transform-origin
        this.needleElement.style.transform = `rotate(${cssAngle}deg)`;
        this.needleElement.style.transformOrigin = '120px 120px';
        this.needleElement.style.transition = `transform ${this.options.animationSpeed}ms ease`;
    }

    updateText() {
        if (!this.textElement) return;
        const displayText = this.options.title === 'VRAM' ?
            `${this.formatDecimal(this.currentValue)}/32GB` :
            this.options.title === 'GPU Clock' && this.currentValue > 1000 ?
                `${this.formatDecimal(this.currentValue / 1000)}GHz` :
                `${this.formatDecimal(this.currentValue)}${this.options.unit}`;
        this.textElement.textContent = displayText;
    }


    updateStyling() {
        if (!this.textElement || !this.needleElement) return;

        const gaugeContainer = this.container.querySelector('.retro-round-gauge');
        this.textElement.classList.remove('gauge-normal', 'gauge-warning', 'gauge-danger');
        if (gaugeContainer) {
            gaugeContainer.classList.remove('gauge-normal', 'gauge-warning', 'gauge-danger');
        }

        const valuePercent = (this.currentValue / this.options.max) * 100;
        const warningPercent = (this.options.warningLevel / this.options.max) * 100;
        const dangerPercent = (this.options.dangerLevel / this.options.max) * 100;

        const thresholdClass = valuePercent >= dangerPercent ? 'gauge-danger' :
            valuePercent >= warningPercent ? 'gauge-warning' : 'gauge-normal';

        if (gaugeContainer) gaugeContainer.classList.add(thresholdClass);
        this.textElement.classList.add(thresholdClass);
    }

    getValue() {
        return this.currentValue;
    }

    destroy() {
        if (this.container) {
            this.container.innerHTML = '';
        }
        this.needleElement = null;
        this.textElement = null;
    }
}

export function setRoundGaugeDefaults(newDefaults) {
    Object.assign(ROUND_GAUGE_DEFAULTS, newDefaults);
}
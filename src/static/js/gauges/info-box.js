/**
 * Info Box Component
 * Isolated component for rectangular info boxes (NVME, NET, HEALTH, SPACE, etc.)
 * Takes title and value as parameters
 */

class InfoBox {
  constructor(containerId, title, initialValue = '') {
    this.containerId = containerId;
    this.title = title;
    this.value = initialValue;
    this.container = null;
    this.status = 'healthy';
    this.initialized = false;
  }

  /**
   * Initialize the info box component
   * @param {HTMLElement} container - Container element to mount the box
   */
  initialize(container = null) {
    if (container) {
      this.container = container;
    } else {
      this.container = document.getElementById(this.containerId);
    }

    if (!this.container) {
      console.error(`Info box container ${this.containerId} not found`);
      return false;
    }

    // Create the box structure
    this.container.className = 'info-box';
    this.container.innerHTML = `
      <div class="box-title">${this.title}</div>
      <div class="box-value">${this.value}</div>
    `;

    this.initialized = true;
    console.log(`Info box ${this.title} initialized`);
    return true;
  }

  /**
   * Update the value of the info box
   * @param {string|Array} value - Value to display (string or array of strings for multi-line)
   * @param {string} status - Status: 'healthy', 'warning', 'critical'
   */
  updateValue(value, status = 'healthy') {
    if (!this.initialized) return;

    const validStatuses = ['healthy', 'warning', 'critical'];
    if (!validStatuses.includes(status)) {
      console.warn(`Invalid status: ${status}. Using 'healthy'`);
      status = 'healthy';
    }

    // Update value
    this.value = value;
    const valueElement = this.container.querySelector('.box-value');

    if (Array.isArray(value)) {
      // Multi-line value
      valueElement.innerHTML = value.map(line => `<div>${line}</div>`).join('');
    } else {
      // Single line value
      valueElement.textContent = value;
    }

    // Update status
    this.container.classList.remove('healthy', 'warning', 'critical');
    this.container.classList.add(status);
    this.status = status;
  }

  /**
   * Get current value
   * @returns {string|Array} Current value
   */
  getValue() {
    return this.value;
  }

  /**
   * Get current status
   * @returns {string} Current status
   */
  getStatus() {
    return this.status;
  }

  /**
   * Set the title of the box
   * @param {string} title - New title
   */
  setTitle(title) {
    this.title = title;
    if (this.initialized) {
      const titleElement = this.container.querySelector('.box-title');
      if (titleElement) {
        titleElement.textContent = title;
      }
    }
  }

  /**
   * Get the title of the box
   * @returns {string} Current title
   */
  getTitle() {
    return this.title;
  }

  /**
   * Destroy the component
   */
  destroy() {
    if (this.container) {
      this.container.innerHTML = '';
      this.container.className = '';
    }
    this.initialized = false;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = InfoBox;
}

// Global access for direct use
window.InfoBox = InfoBox;
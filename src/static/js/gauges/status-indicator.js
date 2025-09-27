/**
 * Status Indicator Component
 * Isolated component for pulsating status LEDs
 * Takes title and status as parameters
 */

class StatusIndicator {
  constructor(containerId, title) {
    this.containerId = containerId;
    this.title = title;
    this.container = null;
    this.status = 'normal';
    this.initialized = false;
  }

  /**
   * Initialize the status indicator component
   * @param {HTMLElement} container - Container element to mount the indicator
   */
  initialize(container = null) {
    if (container) {
      this.container = container;
    } else {
      this.container = document.getElementById(this.containerId);
    }

    if (!this.container) {
      console.error(`Status indicator container ${this.containerId} not found`);
      return false;
    }

    // Create the indicator structure
    this.container.className = 'status-indicator';
    this.container.innerHTML = `
      <div class="status-led"></div>
      <div class="status-label">${this.title}</div>
    `;

    this.initialized = true;
    console.log(`Status indicator ${this.title} initialized`);
    return true;
  }

  /**
   * Update the status of the indicator
   * @param {string} status - Status: 'normal', 'warning', 'error'
   */
  updateStatus(status) {
    if (!this.initialized) return;

    const validStatuses = ['normal', 'warning', 'error'];
    if (!validStatuses.includes(status)) {
      console.warn(`Invalid status: ${status}. Using 'normal'`);
      status = 'normal';
    }

    // Remove existing status classes
    this.container.classList.remove('warning', 'error');

    // Add new status class if not normal
    if (status !== 'normal') {
      this.container.classList.add(status);
    }

    this.status = status;
  }

  /**
   * Get current status
   * @returns {string} Current status
   */
  getStatus() {
    return this.status;
  }

  /**
   * Set the title/label of the indicator
   * @param {string} title - New title
   */
  setTitle(title) {
    this.title = title;
    if (this.initialized) {
      const label = this.container.querySelector('.status-label');
      if (label) {
        label.textContent = title;
      }
    }
  }

  /**
   * Get the title/label of the indicator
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
  module.exports = StatusIndicator;
}

// Global access for direct use
window.StatusIndicator = StatusIndicator;
class BaseProvider {
  constructor(options = {}) {
    this.name = this.constructor.name.replace('Provider', '').toLowerCase();
    this.enabled = options.enabled !== undefined ? options.enabled : true;
    this.timeout = options.timeout || 30000; // 30 seconds default
    this.maxRetries = options.maxRetries || 3;
  }

  async generateMessage(diff) {
    throw new Error('generateMessage method must be implemented by subclass');
  }

  isAvailable() {
    return this.enabled;
  }
}

module.exports = BaseProvider;
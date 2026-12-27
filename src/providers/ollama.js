const BaseProvider = require('./base');
const axios = require('axios');
const { retryOperation } = require('../utils/retry');
const { withTimeoutAndRetry } = require('../utils/timeout');

class OllamaProvider extends BaseProvider {
  constructor(options = {}) {
    super(options);
    this.endpoint = options.endpoint || 'http://127.0.0.1:11434/api/generate';
    this.model = options.model || 'qwen3:4b';
    this.temperature = options.temperature || 0.3;
  }

  async generateMessage(diff) {
    const operation = async (attempt) => {
      try {
        const response = await axios.post(
          this.endpoint,
          {
            model: this.model,
            prompt: `\nGenerate a git commit message.\n\nRules:\n- Conventional Commit format\n- One line only\n- Maximum 72 characters\n- Return ONLY commit message\n\nGit Diff:\n\n${diff.slice(0, 12000)}\n`,
            stream: false,
            options: {
              temperature: this.temperature
            }
          },
          {
            timeout: this.timeout
          }
        );

        const text = response.data?.response?.trim()?.split('\\n')[0] || null;
        
        if (!text) {
          return null;
        }

        return text;
      } catch (error) {
        // Handle connection errors and timeouts
        if (error.code === 'ECONNREFUSED' || 
            error.code === 'ETIMEDOUT' ||
            error.code === 'ENOTFOUND' ||
            error.code === 'ECONNRESET' ||
            error.response?.status === 429 ||
            error.response?.status === 500 ||
            error.response?.status === 503) {
          return null;
        }
        return null;
      }
    };

    // Apply timeout and retry logic
    const timedOperation = withTimeoutAndRetry(operation, this.timeout);
    return await retryOperation(timedOperation, {
      maxAttempts: this.maxRetries,
      retryableErrors: [503, 502, 504, 429, 'ETIMEDOUT', 'ECONNRESET', 'ENOTFOUND']
    });
  }
}

module.exports = OllamaProvider;
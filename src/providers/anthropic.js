const BaseProvider = require('./base');
const axios = require('axios');
const { retryOperation } = require('../utils/retry');
const { withTimeoutAndRetry } = require('../utils/timeout');

class AnthropicProvider extends BaseProvider {
  constructor(options = {}) {
    super(options);
    this.endpoint = options.endpoint || 'https://api.anthropic.com/v1/messages';
    this.model = options.model || 'claude-3-haiku-20240307';
    this.temperature = options.temperature || 0.3;
    this.maxTokens = options.maxTokens || 100;
  }

  isAvailable() {
    return this.enabled && Boolean(process.env.ANTHROPIC_API_KEY);
  }

  async generateMessage(diff) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    
    if (!apiKey) {
      return null;
    }

    const operation = async (attempt) => {
      try {
        const response = await axios.post(
          this.endpoint,
          {
            model: this.model,
            max_tokens: this.maxTokens,
            temperature: this.temperature,
            system: 'You are a helpful assistant that generates git commit messages following the Conventional Commits specification.',
            messages: [
              {
                role: 'user',
                content: `\\nGenerate a git commit message.\\n\\nRules:\\n- Conventional Commit format\\n- One line only\\n- Maximum 72 characters\\n- Return ONLY commit message\\n\\nGit Diff:\\n\\n${diff.slice(0, 12000)}\\n`
              }
            ]
          },
          {
            timeout: this.timeout,
            headers: {
              'x-api-key': apiKey,
              'anthropic-version': '2023-06-01',
              'Content-Type': 'application/json'
            }
          }
        );

        const text = response.data?.content?.[0]?.text?.trim()?.split('\\\\n')[0] || null;
        
        if (!text) {
          return null;
        }

        return text;
      } catch (error) {
        // Handle HTTP errors and connection issues
        if (error.response?.status === 429 || 
            error.response?.status === 500 || 
            error.response?.status === 502 || 
            error.response?.status === 503 || 
            error.response?.status === 504 ||
            error.code === 'ECONNREFUSED' ||
            error.code === 'ETIMEDOUT' ||
            error.code === 'ENOTFOUND' ||
            error.code === 'ECONNRESET') {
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

module.exports = AnthropicProvider;
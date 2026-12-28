const BaseProvider = require('./base');
const { GoogleGenAI } = require('@google/genai');
const { retryOperation } = require('../utils/retry');
const { withTimeoutAndRetry } = require('../utils/timeout');

class GeminiProvider extends BaseProvider {
  constructor(options = {}) {
    super(options);
    this.model = options.model || 'gemini-2.0-flash';
    this.maxOutputTokens = options.maxOutputTokens || 100;
    this.temperature = options.temperature || 0.3;
  }

  isAvailable() {
    return this.enabled && Boolean(process.env.GEMINI_API_KEY);
  }

  async generateMessage(diff) {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return null;
    }

    const ai = new GoogleGenAI({ apiKey });

    const operation = async (attempt) => {
      try {
        const result = await ai.models.generateContent({
          model: this.model,
          contents: `\nGenerate a git commit message.\n\nRules:\n- Conventional Commit format\n- One line only\n- Maximum 72 characters\n- Return ONLY commit message\n\nGit Diff:\n\n${diff.slice(0, 12000)}\n`
        });

        const text = result.text?.trim()?.split('\\n')[0] || null;
        
        if (!text) {
          return null;
        }

        return text;
      } catch (error) {
        // Handle HTTP 429/500/503 and other errors
        if (error.status === 429 || error.status === 500 || error.status === 503) {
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

module.exports = GeminiProvider;
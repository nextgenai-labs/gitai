const GeminiProvider = require('./gemini');
const OllamaProvider = require('./ollama');
const OpenAIProvider = require('./openai');
const AnthropicProvider = require('./anthropic');
const FallbackProvider = require('./fallback');

class ProviderManager {
  constructor(options = {}) {
    this.providers = [];
    this.fallback = new FallbackProvider(options.fallback);
    this.logger = options.logger;
    
    // Initialize providers based on configuration
    if (options.gemini !== false) {
      this.providers.push(new GeminiProvider(options.gemini));
    }
    
    if (options.ollama !== false) {
      this.providers.push(new OllamaProvider(options.ollama));
    }
    
    if (options.openai !== false) {
      this.providers.push(new OpenAIProvider(options.openai));
    }
    
    if (options.anthropic !== false) {
      this.providers.push(new AnthropicProvider(options.anthropic));
    }
  }

  async generateMessage(diff) {
    if (!this.providers.length) {
      this.logger?.debug('No AI providers available, using fallback');
      return await this.fallback.generateMessage(diff);
    }

    // Try each provider in order
    for (const provider of this.providers) {
      if (!provider.isAvailable()) {
        this.logger?.debug(`Provider ${provider.name} is not available`);
        continue;
      }

      try {
        this.logger?.debug(`Attempting to generate message with ${provider.name}`);
        const message = await provider.generateMessage(diff);
        
        if (message && message.trim()) {
          this.logger?.info(`Successfully generated message with ${provider.name}: ${message}`);
          return message;
        }
      } catch (error) {
        this.logger?.warn(`Provider ${provider.name} failed: ${error.message}`);
        continue;
      }
    }

    this.logger?.info('All AI providers failed, falling back to rule-based generation');
    return await this.fallback.generateMessage(diff);
  }

  getAvailableProviders() {
    return this.providers.filter(p => p.isAvailable()).map(p => p.name);
  }

  isProviderAvailable(name) {
    return this.providers.some(p => p.name === name && p.isAvailable());
  }
}

module.exports = ProviderManager;
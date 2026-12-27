class InteractiveMode {
  constructor(options = {}) {
    this.prompt = options.prompt || this.defaultPrompt.bind(this);
    this.logger = options.logger;
  }

  async run(gitAnalyzer, providerManager) {
    try {
      this.logger?.info('Starting interactive mode...');
      
      // Analyze changes
      const { status, diff, analysis } = await gitAnalyzer.analyzeChanges();
      
      if (status.files.length === 0) {
        console.log('No changes detected.');
        return;
      }
      
      console.log(`\nDetected ${status.files.length} changed file(s):`);
      status.files.forEach((file, index) => {
        console.log(`  ${index + 1}. ${file.path} (${file.index || 'unknown'})`);
      });
      
      // Generate multiple suggestions
      const suggestions = await this.generateSuggestions(diff, providerManager);
      
      if (suggestions.length === 0) {
        console.log('Unable to generate commit suggestions.');
        return;
      }
      
      console.log('\nGenerated commit suggestions:');
      suggestions.forEach((suggestion, index) => {
        console.log(`  ${index + 1}. ${suggestion}`);
      });
      
      // Get user selection
      const choice = await this.getUserChoice(suggestions.length);
      
      if (choice === null) {
        console.log('Operation cancelled.');
        return;
      }
      
      const selectedMessage = suggestions[choice];
      console.log(`\nSelected: ${selectedMessage}`);
      
      // Confirm before committing
      const confirm = await this.confirmAction('Commit this change? (y/N): ');
      
      if (confirm.toLowerCase() === 'y' || confirm.toLowerCase() === 'yes') {
        // TODO: Implement actual commit functionality
        console.log('✓ Commit would be created here');
        console.log(`Message: ${selectedMessage}`);
      } else {
        console.log('Commit cancelled.');
      }
    } catch (error) {
      this.logger?.error(`Error in interactive mode: ${error.message}`);
      throw error;
    }
  }

  async generateSuggestions(diff, providerManager) {
    const suggestions = [];
    
    try {
      // Get primary suggestion from AI providers
      const primarySuggestion = await providerManager.generateMessage(diff);
      if (primarySuggestion) {
        suggestions.push(primarySuggestion);
      }
    } catch (error) {
      this.logger?.warn(`Failed to generate primary suggestion: ${error.message}`);
    }
    
    // Generate alternative suggestions by modifying the primary one
    if (suggestions.length > 0) {
      const base = suggestions[0];
      suggestions.push(
        this.modifyScope(base, 'core'),
        this.modifyScope(base, 'api'),
        this.modifyType(base, 'fix'),
        this.modifyType(base, 'docs')
      );
    }
    
    // Remove duplicates and empty suggestions
    return [...new Set(suggestions.filter(s => s && s.trim()))].slice(0, 3);
  }

  modifyScope(message, newScope) {
    // Replace or add scope
    const match = message.match(/^(\w+)(?:\(([^)]+)\))?:\s*(.+)$/);
    if (match) {
      const [, type, oldScope, description] = match;
      return `${type}${newScope ? `(${newScope})` : ''}: ${description}`;
    }
    return message;
  }

  modifyType(message, newType) {
    // Change the type
    const match = message.match(/^(\w+)(?:\(([^)]+)\))?:\s*(.+)$/);
    if (match) {
      const [, oldType, scope, description] = match;
      const scopePart = scope ? `(${scope})` : '';
      return `${newType}${scopePart}: ${description}`;
    }
    return message;
  }

  async getUserChoice(maxOptions) {
    // Simple implementation - in a real scenario, this would use a proper prompt library
    console.log(`\nSelect an option (1-${maxOptions}) or press Enter to cancel:`);
    
    // For now, we'll simulate user input - in practice, this would use readline
    return 0; // Select first option by default for demo
  }

  async confirmAction(message) {
    console.log(message);
    // For now, return 'y' for demo - in practice, this would use readline
    return 'y';
  }

  defaultPrompt(question) {
    // This would be implemented with readline in a real implementation
    return '';
  }
}

module.exports = InteractiveMode;
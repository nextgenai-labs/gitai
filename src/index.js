#!/usr/bin/env node

require('dotenv').config({ quiet: true });

const { program } = require('./cli/commands');
const Logger = require('./utils/logger');
const GitAnalyzer = require('./git/analyzer');
const GitCommitter = require('./git/committer');
const ProviderManager = require('./providers');
const InteractiveMode = require('./cli/interactive');

// Initialize logger
const logger = new Logger({
  enabled: process.env.GITAI_DEBUG === 'true',
  level: process.env.GITAI_LOG_LEVEL || 'info',
  prefix: 'GitAI'
});

// Initialize components
const gitAnalyzer = new GitAnalyzer({ logger });
const gitCommitter = new GitCommitter({ logger });
const providerManager = new ProviderManager({
  logger,
  gemini: {
    timeout: parseInt(process.env.GITAI_GEMINI_TIMEOUT) || 30000,
    maxRetries: parseInt(process.env.GITAI_GEMINI_RETRIES) || 3
  },
  ollama: {
    timeout: parseInt(process.env.GITAI_OLLAMA_TIMEOUT) || 30000,
    maxRetries: parseInt(process.env.GITAI_OLLAMA_RETRIES) || 3
  },
  openai: {
    timeout: parseInt(process.env.GITAI_OPENAI_TIMEOUT) || 30000,
    maxRetries: parseInt(process.env.GITAI_OPENAI_RETRIES) || 3
  },
  anthropic: {
    timeout: parseInt(process.env.GITAI_ANTHROPIC_TIMEOUT) || 30000,
    maxRetries: parseInt(process.env.GITAI_ANTHROPIC_RETRIES) || 3
  }
});

// Command: gitai (default - show suggestion)
program
  .name('gitai')
  .description('AI-powered Git commit message generator')
  .version('0.4.0', '-v, --version')
  .option('-d, --debug', 'Enable debug mode', process.env.GITAI_DEBUG === 'true')
  .option('--verbose', 'Enable verbose output')
  .option('--staged', 'Only consider staged changes')
  .option('--no-verify', 'Skip verification (for use with hooks)')
  .option('-c, --commit', 'Automatically create commit with suggested message')
  .option('-C, --copy', 'Copy message to clipboard')
  .option('-j, --json', 'Output as JSON')
  .option('-p, --provider <name>', 'Specify AI provider (gemini, ollama, openai, anthropic, auto)', 'auto')
  .option('--interactive', 'Run in interactive mode')
  .option('--amend', 'Amend last commit instead of creating new one')
  .action(async (options) => {
    try {
      // Update logger level based on options
      if (options.debug) {
        logger.enabled = true;
        logger.level = 'debug';
      }
      
      if (options.verbose) {
        logger.level = 'info';
      }

      logger.debug(`Options: ${JSON.stringify(options)}`);

      // Handle version flag (already handled by commander)
      
      if (options.interactive) {
        await handleInteractiveMode(options);
        return;
      }

      // Analyze changes
      const { status, diff, analysis } = await gitAnalyzer.analyzeChanges({
        staged: options.staged
      });

      if (status.files.length === 0) {
        console.log('No changes detected.');
        process.exit(0);
      }

      // Generate commit message
      const message = await providerManager.generateMessage(diff);

      if (!message) {
        console.log('Unable to generate commit message.');
        process.exit(1);
      }

      // Output based on format
      if (options.json) {
        console.log(JSON.stringify({
          message,
          files: status.files,
          stats: analysis.summary
        }, null, 2));
      } else {
        console.log('');
        console.log('Suggested commit message:');
        console.log('');
        console.log(message);
      }

      // Handle copy to clipboard
      if (options.copy) {
        await copyToClipboard(message);
        console.log('✓ Copied to clipboard');
      }

      // Handle automatic commit
      if (options.commit) {
        await handleCommit(gitCommitter, message, options);
      }

    } catch (error) {
      logger.error(`Error: ${error.message}`);
      if (options.debug) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

// Command: gitai --help
program
  .command('help')
  .description('Show help information')
  .action(() => {
    program.help();
  });

async function handleInteractiveMode(options) {
  const interactiveMode = new InteractiveMode({ logger });
  await interactiveMode.run(gitAnalyzer, providerManager);
}

async function handleCommit(gitCommitter, message, options) {
  try {
    if (options.amend) {
      await gitCommitter.amend(message);
      console.log('✓ Commit amended successfully');
    } else {
      // Stage files first
      const { status } = await gitAnalyzer.analyzeChanges({ staged: options.staged });
      await gitCommitter.stageFiles(status.files.map(f => f.path));
      
      // Then commit
      await gitCommitter.commit(message);
      console.log('✓ Commit created successfully');
    }
  } catch (error) {
    logger.error(`Failed to ${options.amend ? 'amend' : 'create'} commit: ${error.message}`);
    throw error;
  }
}

async function copyToClipboard(text) {
  // Cross-platform clipboard copying
  if (process.platform === 'win32') {
    // Windows
    const { execSync } = require('child_process');
    execSync(`echo ${text.trim()} | clip`);
  } else if (process.platform === 'darwin') {
    // macOS
    const { execSync } = require('child_process');
    execSync(`echo ${text.trim()} | pbcopy`);
  } else {
    // Linux and other Unix-like systems
    const { execSync } = require('child_process');
    execSync(`echo ${text.trim()} | xclip -selection clipboard`);
  }
}

// Handle help when no arguments provided
if (process.argv.length <= 2) {
  program.outputHelp();
  process.exit(0);
}

program.parse(process.argv);
const simpleGit = require('simple-git');
const { analyzeDiff } = require('../utils/diff-analyzer');

class GitAnalyzer {
  constructor(options = {}) {
    this.git = simpleGit(options.baseDir || process.cwd());
    this.logger = options.logger;
  }

  async getStatus() {
    try {
      this.logger?.debug('Getting git status');
      return await this.git.status();
    } catch (error) {
      this.logger?.error(`Failed to get git status: ${error.message}`);
      throw error;
    }
  }

  async getDiff(options = {}) {
    try {
      this.logger?.debug('Getting git diff');
      
      let diff = '';
      
      if (options.staged) {
        diff = await this.git.diff(['--cached']);
      } else {
        diff = await this.git.diff();
      }
      
      // If no staged changes and we're not specifically looking for staged, check working directory
      if (!diff.trim() && !options.staged) {
        this.logger?.debug('No staged changes, checking working directory');
        diff = await this.git.diff();
      }
      
      return diff;
    } catch (error) {
      this.logger?.error(`Failed to get git diff: ${error.message}`);
      throw error;
    }
  }

  async analyzeChanges(options = {}) {
    try {
      this.logger?.debug('Analyzing git changes');
      
      const status = await this.getStatus();
      const diff = await this.getDiff(options);
      
      if (!diff.trim() && status.files.length === 0) {
        return {
          status,
          diff: '',
          analysis: {
            files: [],
            changes: {},
            summary: { totalFiles: 0 }
          }
        };
      }
      
      const analysis = analyzeDiff(diff);
      
      return {
        status,
        diff,
        analysis
      };
    } catch (error) {
      this.logger?.error(`Failed to analyze changes: ${error.message}`);
      throw error;
    }
  }

  async isEmptyRepository() {
    try {
      this.logger?.debug('Checking if repository is empty');
      const log = await this.git.log({ maxCount: 1 });
      return log.total === 0;
    } catch (error) {
      this.logger?.warn(`Could not determine if repository is empty: ${error.message}`);
      return false;
    }
  }

  async getCurrentBranch() {
    try {
      this.logger?.debug('Getting current branch');
      const branch = await this.git.branch();
      return branch.current;
    } catch (error) {
      this.logger?.warn(`Could not get current branch: ${error.message}`);
      return null;
    }
  }
}

module.exports = GitAnalyzer;
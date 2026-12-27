const simpleGit = require('simple-git');

class GitCommitter {
  constructor(options = {}) {
    this.git = simpleGit(options.baseDir || process.cwd());
    this.logger = options.logger;
  }

  async stageFiles(files) {
    try {
      if (files.length === 0) {
        this.logger?.debug('No files to stage');
        return;
      }

      this.logger?.debug(`Staging ${files.length} files`);
      
      if (files.length === 1) {
        await this.git.add(files[0]);
      } else {
        await this.git.add(files);
      }
      
      this.logger?.info(`Successfully staged ${files.length} files`);
    } catch (error) {
      this.logger?.error(`Failed to stage files: ${error.message}`);
      throw error;
    }
  }

  async commit(message, options = {}) {
    try {
      this.logger?.debug(`Committing with message: ${message}`);
      
      const commitOptions = {
        ...options
      };
      
      await this.git.commit(message, commitOptions);
      
      this.logger?.info(`Successfully committed: ${message}`);
    } catch (error) {
      this.logger?.error(`Failed to commit: ${error.message}`);
      throw error;
    }
  }

  async amend(message) {
    try {
      this.logger?.debug(`Amending last commit with message: ${message}`);
      
      await this.git.commit(message, { '--amend': true });
      
      this.logger?.info(`Successfully amended commit: ${message}`);
    } catch (error) {
      this.logger?.error(`Failed to amend commit: ${error.message}`);
      throw error;
    }
  }

  async getLastCommit() {
    try {
      this.logger?.debug('Getting last commit');
      const log = await this.git.log({ maxCount: 1 });
      return log.latest || {};
    } catch (error) {
      this.logger?.warn(`Could not get last commit: ${error.message}`);
      return {};
    }
  }

  async isDirty() {
    try {
      this.logger?.debug('Checking if working directory is dirty');
      const status = await this.git.status();
      return !(!status.not_added && !status.created && !status.deleted && !status.modified && !status.renamed);
    } catch (error) {
      this.logger?.warn(`Could not check if directory is dirty: ${error.message}`);
      return false;
    }
  }
}

module.exports = GitCommitter;
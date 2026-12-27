const BaseProvider = require('./base');

class FallbackProvider extends BaseProvider {
  constructor(options = {}) {
    super(options);
  }

  async generateMessage(diff) {
    // This is a synchronous method, but we'll keep async for consistency
    return this.generateFallbackMessage(diff);
  }

  generateFallbackMessage(diff) {
    // Parse the diff to get file information
    const files = this.extractFilesFromDiff(diff);
    
    if (files.length === 0) {
      return 'chore(repo): update repository';
    }

    // Enhanced file analysis
    const fileAnalysis = this.analyzeFiles(files);
    
    // Generate commit message based on analysis
    return this.generateMessageFromAnalysis(fileAnalysis, files);
  }

  extractFilesFromDiff(diff) {
    const files = [];
    const fileRegex = /^diff --git a\/(.+) b\/(.+)$/gm;
    let match;

    while ((match = fileRegex.exec(diff)) !== null) {
      files.push({
        from: match[1],
        to: match[2],
        path: match[2]
      });
    }

    return files;
  }

  analyzeFiles(files) {
    const analysis = {
      hasReadme: false,
      hasPackageJson: false,
      hasLockFile: false,
      hasSourceFiles: false,
      hasTestFiles: false,
      hasConfigFiles: false,
      hasDocFiles: false,
      fileTypes: new Set(),
      directories: new Set()
    };

    files.forEach(file => {
      const path = file.path.toLowerCase();
      const dir = path.split('/')[0];
      
      if (dir && dir !== '.') {
        analysis.directories.add(dir);
      }

      // Check file types
      if (path.includes('readme')) {
        analysis.hasReadme = true;
      }
      
      if (path.includes('package.json')) {
        analysis.hasPackageJson = true;
      }
      
      if (
        path.includes('package-lock.json') ||
        path.includes('yarn.lock') ||
        path.includes('pnpm-lock.yaml')
      ) {
        analysis.hasLockFile = true;
      }
      
      if (path.match(/\.(js|ts|jsx|tsx|py|java|cpp|c|cs|go|rs|php|rb)$/)) {
        analysis.hasSourceFiles = true;
        if (!path.includes('test') && !path.includes('spec')) {
          // Source code files
        }
      }
      
      if (
        path.includes('test') ||
        path.includes('spec') ||
        path.endsWith('.test.js') ||
        path.endsWith('.spec.js') ||
        path.endsWith('.test.ts') ||
        path.endsWith('.spec.ts') ||
        path.includes('__tests__')
      ) {
        analysis.hasTestFiles = true;
      }
      
      if (
        path.includes('.env') ||
        path.includes('config') ||
        path.includes('settings') ||
        path.match(/\.(json|yaml|yml|toml|ini)$/) ||
        path.includes('webpack') ||
        path.includes('babel') ||
        path.includes('jest') ||
        path.includes('eslint') ||
        path.includes('prettier')
      ) {
        analysis.hasConfigFiles = true;
      }
      
      if (
        path.endsWith('.md') ||
        path.endsWith('.txt') ||
        path.includes('doc') ||
        path.includes('readme')
      ) {
        analysis.hasDocFiles = true;
      }
      
      // Extract file extension
      const ext = path.split('.').pop();
      if (ext && ext !== path) {
        analysis.fileTypes.add(ext);
      }
    });

    return analysis;
  }

  generateMessageFromAnalysis(analysis, files) {
    // Priority-based message generation
    
    // Documentation changes
    if (analysis.hasReadme) {
      return 'docs(readme): update README';
    }
    
    if (analysis.hasDocFiles && !analysis.hasSourceFiles) {
      return 'docs: update documentation';
    }
    
    // Dependency changes
    if (analysis.hasPackageJson || analysis.hasLockFile) {
      // Check if it's just version bumps
      const isVersionBump = this.isLikelyVersionBump(files);
      if (isVersionBump) {
        return 'chore(deps): update dependencies';
      }
      
      // Check for specific package types
      if (this.hasDevDependencies(files)) {
        return 'chore(dev-deps): update development dependencies';
      }
      
      return 'chore(deps): update dependencies';
    }
    
    // Test changes
    if (analysis.hasTestFiles && !analysis.hasSourceFiles) {
      return 'test: update tests';
    }
    
    if (analysis.hasTestFiles && analysis.hasSourceFiles) {
      return 'test: update tests and source code';
    }
    
    // Configuration changes
    if (analysis.hasConfigFiles && !analysis.hasSourceFiles) {
      return 'chore(config): update configuration';
    }
    
    // Source code changes
    if (analysis.hasSourceFiles) {
      // Try to determine scope from directory structure
      const scope = this.determineScopeFromFiles(files);
      
      if (analysis.hasTestFiles) {
        return `feat${scope}: update features and tests`;
      }
      
      return `feat${scope}: update source code`;
    }
    
    // Configuration-only changes
    if (analysis.hasConfigFiles) {
      return 'chore(config): update configuration files';
    }
    
    // Fallback
    const scope = this.determineScopeFromFiles(files);
    return `chore${scope}: update ${files.length} file${files.length !== 1 ? 's' : ''}`;
  }

  isLikelyVersionBump(files) {
    // Simple heuristic: if only package.json and lock files changed, likely version bump
    const relevantFiles = files.filter(f => 
      f.path.includes('package.json') ||
      f.path.includes('package-lock.json') ||
      f.path.includes('yarn.lock') ||
      f.path.includes('pnpm-lock.yaml')
    );
    
    return relevantFiles.length === files.length && files.length > 0;
  }

  hasDevDependencies(files) {
    // Check if any changed files suggest dev dependencies
    return files.some(f => 
      f.path.includes('dev') || 
      f.path.includes('test') ||
      f.path.includes('jest') ||
      f.path.includes('mocha') ||
      f.path.includes('chai')
    );
  }

  determineScopeFromFiles(files) {
    if (files.length === 0) {
      return '';
    }
    
    if (files.length === 1) {
      const filePath = files[0].path;
      const pathParts = filePath.split('/').filter(part => part && part !== '.');
      
      if (pathParts.length > 1) {
        // Use directory name as scope
        return `(${pathParts[0]})`;
      } else if (pathParts.length === 1) {
        // Use filename without extension as scope
        const filename = pathParts[0].split('.')[0];
        if (filename && filename !== 'index' && filename !== 'main' && filename.length > 1) {
          return `(${filename})`;
        }
      }
    } else if (files.length > 1) {
      // Try to find common directory
      const firstFilePath = files[0].path;
      const commonDir = firstFilePath.split('/')[0];
      
      if (commonDir && commonDir !== '.' && commonDir !== '') {
        const allInSameDir = files.every(file => 
          file.path.startsWith(`${commonDir}/`)
        );
        
        if (allInSameDir) {
          return `(${commonDir})`;
        }
      }
    }
    
    return '';
  }
}

module.exports = FallbackProvider;
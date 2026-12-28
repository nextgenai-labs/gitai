function analyzeDiff(diff) {
  if (!diff || typeof diff !== 'string') {
    return {
      files: [],
      changes: {
        additions: 0,
        deletions: 0,
        lines: 0
      },
      changeTypes: [],
      summary: {
        totalFiles: 0,
        totalAdditions: 0,
        totalDeletions: 0,
        totalLines: 0
      }
    };
  }

  const files = [];
  const changes = {
    additions: 0,
    deletions: 0,
    lines: 0
  };

  // Parse diff to extract file information
  const fileRegex = /^diff --git a\/(.+) b\/(.+)$/gm;
  let match;

  while ((match = fileRegex.exec(diff)) !== null) {
    files.push({
      from: match[1],
      to: match[2],
      path: match[2]
    });
  }

  // Count additions and deletions
  const lines = diff.split('\n');
  lines.forEach(line => {
    if (line.startsWith('+') && !line.startsWith('+++')) {
      changes.additions++;
    } else if (line.startsWith('-') && !line.startsWith('---')) {
      changes.deletions++;
    }
  });

  changes.lines = changes.additions + changes.deletions;

  // Analyze change types based on file patterns and content
  const changeTypes = analyzeChangeTypes(files, diff);

  return {
    files,
    changes,
    changeTypes,
    summary: {
      totalFiles: files.length,
      totalAdditions: changes.additions,
      totalDeletions: changes.deletions,
      totalLines: changes.lines
    }
  };
}

function analyzeChangeTypes(files, diff) {
  const types = new Set();

  // Check for specific file patterns
  files.forEach(file => {
    const path = file.path.toLowerCase();

    // Documentation
    if (
      path.includes('readme') ||
      path.includes('changelog') ||
      path.includes('license') ||
      path.endsWith('.md') ||
      path.endsWith('.txt') ||
      path.includes('doc')
    ) {
      types.add('docs');
    }

    // Package files
    if (
      path.includes('package.json') ||
      path.includes('package-lock.json') ||
      path.includes('yarn.lock') ||
      path.includes('pnpm-lock.yaml') ||
      path.includes('requirements.txt') ||
      path.includes('pom.xml') ||
      path.includes('build.gradle')
    ) {
      types.add('deps');
    }

    // Configuration files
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
      types.add('config');
    }

    // Test files
    if (
      path.includes('test') ||
      path.includes('spec') ||
      path.endsWith('.test.js') ||
      path.endsWith('.spec.js') ||
      path.endsWith('.test.ts') ||
      path.endsWith('.spec.ts') ||
      path.includes('__tests__')
    ) {
      types.add('test');
    }

    // Source code files
    if (
      path.match(/\.(js|ts|jsx|tsx|py|java|cpp|c|cs|go|rs|php|rb)$/) &&
      !path.includes('test') &&
      !path.includes('spec')
    ) {
      // Determine if it's a feature, fix, or refactor based on context
      types.add('code');
    }
  });

  // Analyze diff content for more specific clues
  const diffLower = diff.toLowerCase();

  if (diff.includes('+') && diff.includes('-')) {
    // Look for patterns that indicate fixes
    if (
      diffLower.includes('fix') ||
      diffLower.includes('bug') ||
      diffLower.includes('error') ||
      diffLower.includes('issue') ||
      diffLower.includes('patch')
    ) {
      types.add('fix');
    }

    // Look for patterns that indicate features
    if (
      diffLower.includes('add') ||
      diffLower.includes('feature') ||
      diffLower.includes('implement') ||
      diffLower.includes('new')
    ) {
      types.add('feat');
    }

    // Look for refactoring indicators
    if (
      diffLower.includes('refactor') ||
      diffLower.includes('restructure') ||
      diffLower.includes('reorganize') ||
      diffLower.includes('clean')
    ) {
      types.add('refactor');
    }

    // Look for CI/CD indicators
    if (
      diffLower.includes('ci') ||
      diffLower.includes('ci/') ||
      diffLower.includes('.github/workflows') ||
      diffLower.includes('jenkins') ||
      diffLower.includes('travis') ||
      diffLower.includes('gitlab-ci')
    ) {
      types.add('ci');
    }
  }

  // If no specific type found, default based on file analysis
  if (types.size === 0) {
    if (types.has('docs')) {
      types.add('docs');
    } else if (types.has('deps')) {
      types.add('chore');
    } else if (types.has('test')) {
      types.add('test');
    } else {
      types.add('chore');
    }
  }

  return Array.from(types);
}

function generateScopedCommitMessage(types, files) {
  // Determine scope based on changed files
  let scope = '';

  if (files.length === 1) {
    const filePath = files[0].path;
    // Extract meaningful scope from file path
    const pathParts = filePath.split('/').filter(part => part && part !== '.');
    
    if (pathParts.length > 1) {
      // Use directory name as scope for files in subdirectories
      scope = pathParts[0];
    } else if (pathParts.length === 1) {
      // Use filename without extension as scope
      const filename = pathParts[0].split('.')[0];
      if (filename && filename !== 'index' && filename !== 'main') {
        scope = filename;
      }
    }
  } else if (files.length > 1) {
    // For multiple files, try to find common directory
    const firstFilePath = files[0].path;
    const commonDir = firstFilePath.split('/')[0];
    
    const allInSameDir = files.every(file => 
      file.path.startsWith(`${commonDir}/`)
    );
    
    if (allInSameDir && commonDir !== '.' && commonDir !== '') {
      scope = commonDir;
    }
  }

  // Clean up scope
  if (scope) {
    scope = scope.replace(/[^\w-]/g, '');
    if (scope.length > 20) {
      scope = scope.substring(0, 20);
    }
  }

  // Determine primary type (priority order)
  const typePriority = ['feat', 'fix', 'docs', 'refactor', 'test', 'ci', 'perf', 'build', 'chore'];
  let primaryType = 'chore'; // default

  for (const type of typePriority) {
    if (types.includes(type)) {
      primaryType = type;
      break;
    }
  }

  // Format the scope
  const scopePart = scope ? `(${scope})` : '';

  return { type: primaryType, scope: scopePart };
}

module.exports = {
  analyzeDiff,
  generateScopedCommitMessage
};
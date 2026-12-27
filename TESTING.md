# Testing Guide

## Overview

This document explains how to test the GitAI application, including unit tests, integration tests, and manual testing procedures.

## Running Tests

### Unit Tests

Run all unit tests:
```bash
npm test
```

Run tests in watch mode (for development):
```bash
npm run test:watch
```

Run tests with coverage report:
```bash
npm test -- --coverage
```

### Test Structure

Tests are organized in the `__tests__` directory:
- `__tests__/unit/` - Unit tests for individual modules
- `__tests__/integration/` - Integration tests for complete workflows

### Writing Tests

#### Unit Tests

Unit tests should:
- Test individual functions or classes in isolation
- Mock external dependencies (APIs, file system, etc.)
- Test edge cases and error conditions
- Use descriptive test names
- Follow the arrange-act-assert pattern

Example:
```javascript
const { analyzeDiff } = require('../../src/utils/diff-analyzer');

describe('analyzeDiff', () => {
  test('should handle empty diff', () => {
    const result = analyzeDiff('');
    expect(result.files).toHaveLength(0);
    expect(result.changes.additions).toBe(0);
    expect(result.changes.deletions).toBe(0);
  });
});
```

#### Integration Tests

Integration tests should:
- Test complete workflows from start to finish
- Use real or realistic data
- Test interactions between components
- May require setup and teardown of test environments

Example:
```javascript
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

describe('Integration Tests', () => {
  test('should run without errors in a git repository', () => {
    // Setup test repository
    // Execute command
    // Verify output
  });
});
```

## Manual Testing

### Basic Functionality

1. **Test in a clean repository**
   ```bash
   mkdir test-repo && cd test-repo
   git init
   git config user.name "Test User"
   git config user.email "test@example.com"
   echo "# Test" > README.md
   git add README.md
   git commit -m "Initial commit"
   ```

2. **Test basic functionality**
   ```bash
   echo "console.log('hello');" > test.js
   gitai
   # Should show a suggested commit message
   ```

3. **Test with options**
   ```bash
   gitai --commit    # Should create a commit
   gitai --copy      # Should copy to clipboard
   gitai --json      # Should output JSON
   gitai --debug     # Should show debug information
   ```

### Edge Cases

1. **Empty repository**
   ```bash
   mkdir empty-repo && cd empty-repo
   git init
   git config user.name "Test User"
   git config user.email "test@example.com"
   gitai  # Should show "No changes detected."
   ```

2. **No changes**
   ```bash
   gitai  # Should show "No changes detected."
   ```

3. **Only staged changes**
   ```bash
   echo "change" > test.txt
   git add test.txt
   gitai --staged  # Should only consider staged changes
   ```

4. **Only unstaged changes**
   ```bash
   echo "change" > test.txt
   # Don't add to staging
   gitai  # Should consider unstaged changes
   ```

### API Testing

To test with actual AI providers, set up environment variables:

```bash
export GEMINI_API_KEY=your_actual_api_key
export OPENAI_API_KEY=your_actual_api_key
export ANTHROPIC_API_KEY=your_actual_api_key
```

Then test:
```bash
gitai --provider gemini
gitai --provider openai
gitai --provider anthropic
```

### Performance Testing

Test timeout and retry behavior:
```bash
# Simulate slow network
export GITAI_GEMINI_TIMEOUT=1000  # 1 second timeout
gitai  # Should timeout and retry or fall back
```

## Continuous Integration

The project uses GitHub Actions for CI:
- Tests run on every push and pull request
- Tests run on multiple Node.js versions
- Code coverage is collected and reported
- Linting is run on all code

To run CI locally:
```bash
# Run all checks
npm run lint
npm test
```

## Debugging Tests

### Verbose Output

For more detailed test output:
```bash
npm test -- --verbose
```

### Specific Test Files

To run specific test files:
```bash
npm test -- __tests__/unit/test-utils.js
```

### Test Only Specific Tests

To run only tests matching a pattern:
```bash
npm test -- -t "should handle empty diff"
```

## Coverage Requirements

The project aims for:
- Statement coverage: >80%
- Branch coverage: >70%
- Function coverage: >85%
- Line coverage: >80%

View coverage report:
```bash
npm test -- --coverage
# Then open coverage/lcov-report/index.html
```

## Troubleshooting

### Tests Failing Due to Environment

If tests fail due to missing environment variables:
```bash
# Create a .env.test file
echo "GEMINI_API_KEY=test-key" > .env.test
echo "OPENAI_API_KEY=test-key" >> .env.test
echo "ANTHROPIC_API_KEY=test-key" >> .env.test

# Run tests with the test environment
dotenv -e .env.test npm test
```

### Slow Tests

If tests are slow due to timeouts:
```bash
# Reduce timeout values for testing
export GITAI_GEMINI_TIMEOUT=1000
export GITAI_OLLAMA_TIMEOUT=1000
npm test
```

### Memory Issues

If tests run out of memory:
```bash
# Increase Node.js memory limit
node --max-old-space-size=4096 node_modules/.bin/jest
```
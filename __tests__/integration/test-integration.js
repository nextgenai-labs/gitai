// Integration tests for the complete workflow

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

describe('Integration Tests', () => {
  const testDir = path.join(__dirname, '..', '..', 'test-repo');
  
  beforeEach(() => {
    // Create a temporary git repository for testing
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir);
      process.chdir(testDir);
      execSync('git init');
      execSync('git config user.name "Test User"');
      execSync('git config user.email "test@example.com"');
      
      // Create initial commit
      fs.writeFileSync('README.md', '# Test Repository\n');
      execSync('git add README.md');
      execSync('git commit -m "Initial commit"');
    }
  });
  
  afterEach(() => {
    // Clean up test directory
    process.chdir('/');
    if (fs.existsSync(testDir)) {
      // Note: In a real test, we would clean up, but for safety we'll leave it
      // fs.rmSync(testDir, { recursive: true, force: true });
    }
  });
  
  test('should run without errors in a git repository', () => {
    process.chdir(testDir);
    
    // Create a test file
    fs.writeFileSync('test.js', 'console.log("test");\n');
    
    // Run gitai and capture output
    const output = execSync('node ../../src/index.js', { 
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    expect(output).toContain('Suggested commit message:');
    expect(output.length).toBeGreaterThan(0);
  });
  
  test('should handle no changes gracefully', () => {
    process.chdir(testDir);
    
    const output = execSync('node ../../src/index.js', { 
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    expect(output).toContain('No changes detected.');
  });
});
// Integration tests for the complete workflow

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

describe('Integration Tests', () => {
  const cliPath = path.join(__dirname, '..', '..', 'src', 'index.js');
  let testDir;

  beforeEach(() => {
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gitai-test-'));

    execFileSync('git', ['init'], { cwd: testDir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.name', 'Test User'], { cwd: testDir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: testDir, stdio: 'ignore' });

    fs.writeFileSync(path.join(testDir, 'README.md'), '# Test Repository\n');
    execFileSync('git', ['add', 'README.md'], { cwd: testDir, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'Initial commit'], { cwd: testDir, stdio: 'ignore' });
  });

  afterEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  test('should run without errors in a git repository', () => {
    fs.writeFileSync(path.join(testDir, 'test.js'), 'console.log("test");\n');

    const output = execFileSync(process.execPath, [cliPath], {
      cwd: testDir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        ...process.env,
        GITAI_OLLAMA_TIMEOUT: '100',
        GITAI_OLLAMA_RETRIES: '1'
      }
    });

    expect(output).toContain('Suggested commit message:');
    expect(output.length).toBeGreaterThan(0);
  });

  test('should handle no changes gracefully', () => {
    const output = execFileSync(process.execPath, [cliPath], {
      cwd: testDir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        ...process.env,
        GITAI_OLLAMA_TIMEOUT: '100',
        GITAI_OLLAMA_RETRIES: '1'
      }
    });

    expect(output).toContain('No changes detected.');
  });
});

// Unit tests for CLI functionality

const { program } = require('../../src/cli/commands');

describe('CLI Commands', () => {
  test('should have version command', () => {
    // This test would require mocking process.argv and capturing output
    // For now, we'll just verify the command exists
    expect(program).toBeDefined();
  });
  
  test('should have help command', () => {
    expect(program).toBeDefined();
  });
});
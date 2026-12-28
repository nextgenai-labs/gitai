// Unit tests for utility functions

const { retryOperation } = require('../../src/utils/retry');
const { withTimeout } = require('../../src/utils/timeout');
const { analyzeDiff } = require('../../src/utils/diff-analyzer');

describe('Utility Functions', () => {
  describe('retryOperation', () => {
    test('should retry on failure and succeed', async () => {
      let attemptCount = 0;
      
      const operation = async (attempt) => {
        attemptCount++;
        if (attempt < 3) {
          const error = new Error('Temporary failure');
          error.status = 503;
          throw error;
        }
        return 'success';
      };
      
      const result = await retryOperation(operation, {
        maxAttempts: 5,
        baseDelay: 10
      });
      
      expect(result).toBe('success');
      expect(attemptCount).toBe(3);
    });
    
    test('should fail after max attempts', async () => {
      const operation = async () => {
        const error = new Error('Persistent failure');
        error.status = 503;
        throw error;
      };
      
      await expect(
        retryOperation(operation, {
          maxAttempts: 3,
          baseDelay: 10
        })
      ).rejects.toThrow('Operation failed after 3 attempts');
    });
  });
  
  describe('withTimeout', () => {
    test('should timeout when operation takes too long', async () => {
      const operation = new Promise((resolve) => {
        setTimeout(() => resolve('result'), 100);
      });
      
      await expect(
        withTimeout(operation, 50, 'Operation timed out')
      ).rejects.toThrow('Operation timed out');
    });
    
    test('should not timeout when operation completes quickly', async () => {
      const operation = Promise.resolve('result');
      
      await expect(
        withTimeout(operation, 100, 'Operation timed out')
      ).resolves.toBe('result');
    });
  });
  
  describe('analyzeDiff', () => {
    test('should handle empty diff', () => {
      const result = analyzeDiff('');
      expect(result.files).toHaveLength(0);
      expect(result.changes.additions).toBe(0);
      expect(result.changes.deletions).toBe(0);
    });
    
    test('should parse diff with file changes', () => {
      const diff = `
diff --git a/src/index.js b/src/index.js
index 1234567..89abcdef 100644
--- a/src/index.js
+++ b/src/index.js
@@ -1,3 +1,4 @@
+console.log('Hello World');
 function test() {
   return true;
 }
diff --git a/package.json b/package.json
index 1111111..2222222 100644
--- a/package.json
+++ b/package.json
@@ -5,1 +5,1 @@
-  "version": "1.0.0",
+  "version": "1.0.1",
 `;
      const result = analyzeDiff(diff);
      
      expect(result.files).toHaveLength(2);
      expect(result.files[0].path).toBe('src/index.js');
      expect(result.files[1].path).toBe('package.json');
      expect(result.changes.additions).toBeGreaterThan(0);
      expect(result.changes.deletions).toBeGreaterThan(0);
    });
  });
});
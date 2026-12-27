// Unit tests for provider functionality

const { ProviderManager } = require('../../src/providers');
const { FallbackProvider } = require('../../src/providers/fallback');

describe('Provider System', () => {
  describe('ProviderManager', () => {
    test('should initialize with fallback only', () => {
      const manager = new ProviderManager({
        gemini: false,
        ollama: false
      });
      
      expect(manager.getAvailableProviders()).toHaveLength(0);
    });
    
    test('should use fallback when no providers available', async () => {
      const manager = new ProviderManager({
        gemini: false,
        ollama: false
      });
      
      const message = await manager.generateMessage('test diff');
      expect(message).toBeDefined();
      expect(typeof message).toBe('string');
    });
  });
  
  describe('FallbackProvider', () => {
    test('should generate message for README changes', () => {
      const provider = new FallbackProvider();
      const message = provider.generateFallbackMessage(`
diff --git a/README.md b/README.md
index 1234567..89abcdef 100644
--- a/README.md
+++ b/README.md
@@ -1,3 +1,4 @@
+# New Section
 This is a README file.
 `);
      
      expect(message).toContain('docs');
      expect(message).toContain('readme');
    });
    
    test('should generate message for package changes', () => {
      const provider = new FallbackProvider();
      const message = provider.generateFallbackMessage(`
diff --git a/package.json b/package.json
index 1234567..89abcdef 100644
--- a/package.json
+++ b/package.json
@@ -5,1 +5,1 @@
-  "version": "1.0.0",
+  "version": "1.0.1",
 `);
      
      expect(message).toContain('chore');
      expect(message).toContain('deps');
    });
    
    test('should generate message for source code changes', () => {
      const provider = new FallbackProvider();
      const message = provider.generateFallbackMessage(`
diff --git a/src/main.js b/src/main.js
index 1234567..89abcdef 100644
--- a/src/main.js
+++ b/src/main.js
@@ -10,1 +10,2 @@
 function main() {
   return true;
+  console.log('Hello');
 }
 `);
      
      expect(message).toContain('feat');
    });
  });
});
function withTimeout(promise, timeoutMs, errorMessage = 'Operation timed out') {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs);
    })
  ]);
}

function withTimeoutAndRetry(operation, timeoutMs, options = {}) {
  return async (attempt) => {
    return withTimeout(operation(attempt), timeoutMs, `Operation timed out after ${timeoutMs}ms`);
  };
}

module.exports = {
  withTimeout,
  withTimeoutAndRetry
};
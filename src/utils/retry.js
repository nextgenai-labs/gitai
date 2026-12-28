class RetryError extends Error {
  constructor(message, lastError) {
    super(message);
    this.name = 'RetryError';
    this.lastError = lastError;
  }
}

async function retryOperation(operation, options = {}) {
  const {
    maxAttempts = 3,
    baseDelay = 1000,
    maxDelay = 10000,
    exponentialBackoff = true,
    retryableErrors = [503, 502, 504, 429, 'ETIMEDOUT', 'ECONNRESET', 'ENOTFOUND']
  } = options;

  let lastError;
  let delay = baseDelay;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;

      // Check if error is retryable
      const isRetryable = retryableErrors.some(retryableError => {
        if (typeof retryableError === 'number') {
          return error.status === retryableError || error.response?.status === retryableError;
        } else if (typeof retryableError === 'string') {
          return (error.message && error.message.includes(retryableError)) ||
            error.code === retryableError;
        }
        return false;
      });

      if (!isRetryable || attempt === maxAttempts) {
        throw new RetryError(
          `Operation failed after ${attempt} attempts`,
          lastError
        );
      }

      // Wait before retrying
      if (attempt < maxAttempts) {
        const waitTime = exponentialBackoff 
          ? Math.min(delay * Math.pow(2, attempt - 1), maxDelay)
          : delay;
        
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  throw new RetryError('Operation failed after all attempts', lastError);
}

module.exports = {
  retryOperation,
  RetryError
};
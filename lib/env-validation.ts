/**
 * Environment variable validation
 * Validates required environment variables on startup
 */

export class EnvValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EnvValidationError';
  }
}

interface EnvConfig {
  ANTHROPIC_API_KEY: string;
  NODE_ENV: string;
}

/**
 * Validate that all required environment variables are set
 */
export function validateEnv(): EnvConfig {
  const errors: string[] = [];
  
  // Check ANTHROPIC_API_KEY
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    errors.push('ANTHROPIC_API_KEY is not set');
  } else if (!apiKey.startsWith('sk-ant-')) {
    errors.push('ANTHROPIC_API_KEY appears to be invalid (should start with sk-ant-)');
  }
  
  // Check NODE_ENV
  const nodeEnv = process.env.NODE_ENV || 'development';
  if (!['development', 'production', 'test'].includes(nodeEnv)) {
    errors.push(`NODE_ENV has invalid value: ${nodeEnv}`);
  }
  
  // Throw if any errors
  if (errors.length > 0) {
    throw new EnvValidationError(
      'Environment validation failed:\n' + errors.map(e => `  - ${e}`).join('\n')
    );
  }
  
  return {
    ANTHROPIC_API_KEY: apiKey!,
    NODE_ENV: nodeEnv,
  };
}

/**
 * Validate environment on module load (server-side only)
 */
let envValidated = false;

export function ensureEnvValidated(): void {
  if (!envValidated && typeof window === 'undefined') {
    try {
      validateEnv();
      envValidated = true;
      console.log('✓ Environment variables validated successfully');
    } catch (error) {
      console.error('✗ Environment validation failed:', error);
      if (process.env.NODE_ENV === 'production') {
        // In production, fail fast
        throw error;
      }
    }
  }
}

/**
 * Get environment with validation
 */
export function getEnv(): EnvConfig {
  ensureEnvValidated();
  return validateEnv();
}


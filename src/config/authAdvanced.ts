/**
 * Advanced Authentication Configuration
 * Use this file to customize the authentication system
 */

import { authConfig, toggleAuthMethod } from './auth.config';

/**
 * Authentication Policy Configuration
 */
export const authPolicy = {
  // Password requirements
  password: {
    minLength: 8,
    requireUppercase: false,
    requireLowercase: false,
    requireNumbers: false,
    requireSpecialChars: false,
  },

  // Session configuration
  session: {
    maxDuration: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
    idleTimeout: 7 * 24 * 60 * 60 * 1000,  // 7 days of inactivity
    rememberMe: true,
  },

  // Email verification
  emailVerification: {
    required: false,
    autoVerify: false,
  },

  // Account security
  account: {
    allowMultipleSessions: true,
    preventBruteForce: true,
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes in milliseconds
  },
};

/**
 * Configure which authentication methods are available
 * Call this function at app startup to customize authentication
 * 
 * @example
 * configureAuthMethods({
 *   emailPassword: true,
 *   googleOAuth: false,
 * });
 */
export const configureAuthMethods = (options: {
  emailPassword?: boolean;
  googleOAuth?: boolean;
}) => {
  if (options.emailPassword !== undefined) {
    toggleAuthMethod('emailPassword', options.emailPassword);
  }

  if (options.googleOAuth !== undefined) {
    toggleAuthMethod('googleOAuth', options.googleOAuth);
  }
};

/**
 * Check if authentication is fully disabled
 */
export const isAuthenticationEnabled = (): boolean => {
  return authConfig.emailPassword.enabled || authConfig.googleOAuth.enabled;
};

/**
 * Get available authentication methods
 */
export const getAvailableAuthMethods = (): string[] => {
  const methods: string[] = [];

  if (authConfig.emailPassword.enabled) {
    methods.push('emailPassword');
  }

  if (authConfig.googleOAuth.enabled) {
    methods.push('googleOAuth');
  }

  return methods;
};

/**
 * Check if at least one authentication method is enabled
 * Throws error if no methods are available
 */
export const validateAuthConfiguration = (): boolean => {
  const availableMethods = getAvailableAuthMethods();

  if (availableMethods.length === 0) {
    throw new Error(
      'No authentication methods enabled. Enable at least one method in auth.config.ts'
    );
  }

  return true;
};

/**
 * Get authentication configuration status (for debugging)
 */
export const getAuthStatus = () => {
  return {
    emailPasswordEnabled: authConfig.emailPassword.enabled,
    googleOAuthEnabled: authConfig.googleOAuth.enabled,
    availableMethods: getAvailableAuthMethods(),
    passwordPolicy: authPolicy.password,
    sessionDuration: authPolicy.session.maxDuration,
  };
};

/**
 * Advanced: Setup authentication at application startup
 * Call this in your App.tsx or main entry point
 * 
 * @example
 * import { setupAuthentication } from './src/config/authAdvanced';
 * 
 * useEffect(() => {
 *   setupAuthentication({
 *     emailPassword: true,
 *     googleOAuth: process.env.EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID !== '',
 *   });
 * }, []);
 */
export const setupAuthentication = (options?: {
  emailPassword?: boolean;
  googleOAuth?: boolean;
  onReady?: () => void;
}) => {
  if (options?.emailPassword !== undefined || options?.googleOAuth !== undefined) {
    configureAuthMethods({
      emailPassword: options?.emailPassword,
      googleOAuth: options?.googleOAuth,
    });
  }

  try {
    validateAuthConfiguration();
    console.log('✓ Authentication configured:', getAuthStatus());
    options?.onReady?.();
  } catch (error) {
    console.error('✗ Authentication configuration error:', error);
  }
};

/**
 * Password validation configuration
 * Customize password strength requirements
 */
export const setPasswordPolicy = (policy: Partial<typeof authPolicy.password>) => {
  Object.assign(authPolicy.password, policy);
};

/**
 * Session configuration
 * Customize session behavior
 */
export const setSessionPolicy = (policy: Partial<typeof authPolicy.session>) => {
  Object.assign(authPolicy.session, policy);
};

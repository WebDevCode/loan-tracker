/**
 * TypeScript Type Definitions for Authentication
 */

/**
 * User object returned from Appwrite
 */
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  status?: boolean;
  emailVerification?: boolean;
  phoneVerification?: boolean;
  mfaEnabled?: boolean;
}

/**
 * Authentication configuration
 */
export interface AuthConfig {
  emailPassword: {
    enabled: boolean;
  };
  googleOAuth: {
    enabled: boolean;
    clientId: string;
  };
}

/**
 * Password validation result
 */
export interface PasswordValidation {
  isValid: boolean;
  score: number; // 0-5
  feedback: string;
}

/**
 * Auth context value type
 */
export interface IAuthContext {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  checkAuth: () => Promise<void>;
}

/**
 * Authentication error types
 */
export type AuthError =
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_ALREADY_EXISTS'
  | 'USER_ALREADY_EXISTS'
  | 'WEAK_PASSWORD'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

/**
 * Authentication state
 */
export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  error: AuthError | null;
}

/**
 * Sign-up payload
 */
export interface SignUpPayload {
  email: string;
  password: string;
  name: string;
}

/**
 * Sign-in payload
 */
export interface SignInPayload {
  email: string;
  password: string;
}

/**
 * OAuth callback payload
 */
export interface OAuthCallbackPayload {
  code?: string;
  state?: string;
  error?: string;
}

/**
 * Password reset payload
 */
export interface PasswordResetPayload {
  email: string;
  recoveryCode?: string;
  newPassword?: string;
}

/**
 * Authentication method types
 */
export type AuthMethod = 'emailPassword' | 'googleOAuth';

/**
 * Available authentication methods
 */
export interface AvailableAuthMethods {
  emailPassword: boolean;
  googleOAuth: boolean;
}

/**
 * Session configuration
 */
export interface SessionConfig {
  maxDuration: number; // in milliseconds
  idleTimeout: number; // in milliseconds
  rememberMe: boolean;
}

/**
 * Password policy
 */
export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
}

/**
 * Account security policy
 */
export interface AccountSecurityPolicy {
  allowMultipleSessions: boolean;
  preventBruteForce: boolean;
  maxLoginAttempts: number;
  lockoutDuration: number; // in milliseconds
}

/**
 * Email verification options
 */
export interface EmailVerificationOptions {
  required: boolean;
  autoVerify: boolean;
}

/**
 * Authentication policy
 */
export interface AuthPolicy {
  password: PasswordPolicy;
  session: SessionConfig;
  emailVerification: EmailVerificationOptions;
  account: AccountSecurityPolicy;
}

/**
 * Authentication status for debugging
 */
export interface AuthStatus {
  emailPasswordEnabled: boolean;
  googleOAuthEnabled: boolean;
  availableMethods: AuthMethod[];
  passwordPolicy: PasswordPolicy;
  sessionDuration: number;
}

/**
 * Authentication Helper Functions
 */

/**
 * Validate email format
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 */
export const validatePassword = (password: string): {
  isValid: boolean;
  score: number;
  feedback: string;
} => {
  let score = 0;
  const feedback: string[] = [];

  if (password.length >= 8) score++;
  else feedback.push('At least 8 characters');

  if (/[A-Z]/.test(password)) score++;
  else feedback.push('At least one uppercase letter');

  if (/[a-z]/.test(password)) score++;
  else feedback.push('At least one lowercase letter');

  if (/[0-9]/.test(password)) score++;
  else feedback.push('At least one number');

  if (/[!@#$%^&*]/.test(password)) score++;
  else feedback.push('At least one special character');

  return {
    isValid: score >= 3,
    score,
    feedback: feedback.join(', '),
  };
};

/**
 * Format error messages
 */
export const formatAuthError = (error: any): string => {
  if (typeof error === 'string') {
    return error;
  }

  if (error?.message) {
    // Parse Appwrite error messages
    if (error.message.includes('Invalid credentials')) {
      return 'Invalid email or password';
    }
    if (error.message.includes('Email already exists')) {
      return 'Email already registered';
    }
    if (error.message.includes('User already exists')) {
      return 'User already registered';
    }
    return error.message;
  }

  return 'An error occurred. Please try again.';
};

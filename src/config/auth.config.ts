/**
 * Authentication Configuration
 * Configure which authentication methods are enabled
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

export const authConfig: AuthConfig = {
  emailPassword: {
    enabled: true,
  },
  googleOAuth: {
    enabled: true,
    clientId: process.env.EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID || '',
  },
};

/**
 * Helper function to toggle authentication methods
 */
export const toggleAuthMethod = (method: 'emailPassword' | 'googleOAuth', enabled: boolean) => {
  if (method === 'emailPassword') {
    authConfig.emailPassword.enabled = enabled;
  } else if (method === 'googleOAuth') {
    authConfig.googleOAuth.enabled = enabled;
  }
};

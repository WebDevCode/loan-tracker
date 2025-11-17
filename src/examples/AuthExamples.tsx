/**
 * Authentication System Examples
 * This file contains practical examples of how to use the authentication system
 */

// ============================================
// Example 1: Basic App with Authentication
// ============================================

import React from 'react';
import { View, Text } from 'react-native';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { LoginScreen } from '../screens/LoginScreen';
import { HomeScreen } from '../screens/HomeScreen';

function AppWithAuth() {
  const { isSignedIn, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View>
        <Text>Loading...</Text>
      </View>
    );
  }

  return isSignedIn ? <HomeScreen /> : <LoginScreen onNavigateToSignUp={() => {}} onNavigateToForgotPassword={() => {}} />;
}

export const BasicAuthApp = () => (
  <AuthProvider>
    <AppWithAuth />
  </AuthProvider>
);

// ============================================
// Example 2: Protected Component
// ============================================

import { ProtectedRoute } from '../components/ProtectedRoute';

function ProtectedComponent() {
  return (
    <ProtectedRoute>
      <View>
        <Text>This content is only visible to authenticated users</Text>
      </View>
    </ProtectedRoute>
  );
}

// ============================================
// Example 3: Custom Authentication Logic
// ============================================

function CustomAuthComponent() {
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <View>
      <Text>User: {user?.email}</Text>
      <Text>Name: {user?.name}</Text>
      {/* Sign out button */}
    </View>
  );
}

// ============================================
// Example 4: Initialize with Custom Config
// ============================================

import { setupAuthentication } from '../config/authAdvanced';

function AppStartup() {
  React.useEffect(() => {
    setupAuthentication({
      emailPassword: true,
      googleOAuth: process.env.EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID !== '',
      onReady: () => console.log('Auth ready!'),
    });
  }, []);

  return <BasicAuthApp />;
}

// ============================================
// Example 5: Form with Validation
// ============================================

import { validateEmail, validatePassword } from '../utils/authHelpers';

function RegistrationForm() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const { signUp } = useAuth();

  const handleSignUp = async () => {
    const newErrors: Record<string, string> = {};

    // Validate email
    if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.feedback;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await signUp(email, password, email.split('@')[0]);
    } catch (error) {
      setErrors({ submit: String(error) });
    }
  };

  return (
    <View>
      {/* Form UI with error displays */}
      <Text>Email: {errors.email}</Text>
      <Text>Password: {errors.password}</Text>
    </View>
  );
}

// ============================================
// Example 6: Conditional Auth Methods
// ============================================

import { getAvailableAuthMethods } from '../config/authAdvanced';

function AdaptiveLoginScreen() {
  const availableMethods = getAvailableAuthMethods();

  return (
    <View>
      {availableMethods.includes('emailPassword') && (
        <View>
          <Text>Email/Password Login Available</Text>
        </View>
      )}

      {availableMethods.includes('googleOAuth') && (
        <View>
          <Text>Google OAuth Available</Text>
        </View>
      )}

      {availableMethods.length === 0 && (
        <View>
          <Text>No authentication methods configured</Text>
        </View>
      )}
    </View>
  );
}

// ============================================
// Example 7: User Profile Display
// ============================================

function UserProfile() {
  const { user, isLoading, signOut } = useAuth();

  if (isLoading) {
    return <Text>Loading profile...</Text>;
  }

  if (!user) {
    return <Text>No user data</Text>;
  }

  return (
    <View>
      <Text>Name: {user.name}</Text>
      <Text>Email: {user.email}</Text>
      <Text>ID: {user.id}</Text>
      {user.phone && <Text>Phone: {user.phone}</Text>}
      {/* Sign out button */}
    </View>
  );
}

// ============================================
// Example 8: Password Reset Flow
// ============================================

function PasswordResetForm() {
  const [email, setEmail] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async () => {
    try {
      await resetPassword(email);
      setSubmitted(true);
    } catch (error) {
      console.error('Password reset failed:', error);
    }
  };

  if (submitted) {
    return (
      <View>
        <Text>Check your email for password reset instructions</Text>
      </View>
    );
  }

  return (
    <View>
      {/* Email input */}
      {/* Submit button */}
    </View>
  );
}

// ============================================
// Example 9: Social Login Integration
// ============================================

async function handleSocialLogin(provider: 'google' | 'github') {
  const { signInWithGoogle } = useAuth();

  try {
    if (provider === 'google') {
      await signInWithGoogle();
    }
    // Add more providers as needed
  } catch (error) {
    console.error(`${provider} login failed:`, error);
  }
}

// ============================================
// Example 10: Session Persistence
// ============================================

import { useEffect } from 'react';

function SessionCheck() {
  const { checkAuth, isSignedIn } = useAuth();

  useEffect(() => {
    // Check session when app starts
    checkAuth();

    // Periodically check session validity
    const interval = setInterval(() => {
      checkAuth();
    }, 5 * 60 * 1000); // Every 5 minutes

    return () => clearInterval(interval);
  }, [checkAuth]);

  return (
    <View>
      <Text>Session Status: {isSignedIn ? 'Active' : 'Inactive'}</Text>
    </View>
  );
}

// ============================================
// Example 11: Error Handling
// ============================================

import { formatAuthError } from '../utils/authHelpers';

function LoginWithErrorHandling() {
  const { signIn } = useAuth();
  const [error, setError] = React.useState('');

  const handleLogin = async (email: string, password: string) => {
    setError('');

    try {
      await signIn(email, password);
    } catch (err) {
      const formattedError = formatAuthError(err);
      setError(formattedError);
    }
  };

  return (
    <View>
      {error && <Text style={{ color: 'red' }}>{error}</Text>}
      {/* Login form */}
    </View>
  );
}

// ============================================
// Example 12: Dynamic Auth Configuration
// ============================================

import { toggleAuthMethod } from '../config/auth.config';
import { getAuthStatus } from '../config/authAdvanced';

function AuthAdminSettings() {
  const handleToggle = (method: 'emailPassword' | 'googleOAuth', enabled: boolean) => {
    toggleAuthMethod(method, enabled);
    console.log('Auth Status:', getAuthStatus());
  };

  return (
    <View>
      <Text onPress={() => handleToggle('emailPassword', false)}>
        Disable Email/Password
      </Text>
      <Text onPress={() => handleToggle('googleOAuth', false)}>
        Disable Google OAuth
      </Text>
    </View>
  );
}

export default {
  BasicAuthApp,
  ProtectedComponent,
  CustomAuthComponent,
  AppStartup,
  RegistrationForm,
  AdaptiveLoginScreen,
  UserProfile,
  PasswordResetForm,
  SessionCheck,
  LoginWithErrorHandling,
  AuthAdminSettings,
};

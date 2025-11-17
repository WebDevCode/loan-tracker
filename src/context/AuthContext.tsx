import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { account } from '../config/appwrite';
import { Models } from 'react-native-appwrite';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  status?: boolean;
  emailVerification?: boolean;
  phoneVerification?: boolean;
  mfaEnabled?: boolean;
}

interface AuthContextType {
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

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);

  // Check if user is already signed in
  const checkAuth = async () => {
    try {
      const currentSession = await account.get();
      if (currentSession) {
        setUser({
          id: currentSession.$id,
          email: currentSession.email,
          name: currentSession.name,
          phone: currentSession.phone,
          status: currentSession.status,
          emailVerification: currentSession.emailVerification,
          phoneVerification: currentSession.phoneVerification,
        });
        setIsSignedIn(true);
      }
    } catch (error) {
      console.log('No active session');
      setUser(null);
      setIsSignedIn(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize auth on mount
  useEffect(() => {
    checkAuth();
  }, []);

  // Sign up with email and password
  const signUp = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      const response = await account.create('unique()', email, password, name);
      
      // Auto sign in after signup
      await account.createEmailPasswordSession(email, password);
      
      setUser({
        id: response.$id,
        email: response.email,
        name: response.name,
      });
      setIsSignedIn(true);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      await account.createEmailPasswordSession(email, password);
      const currentSession = await account.get();
      
      setUser({
        id: currentSession.$id,
        email: currentSession.email,
        name: currentSession.name,
        phone: currentSession.phone,
        status: currentSession.status,
      });
      setIsSignedIn(true);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Sign in with Google OAuth
  const signInWithGoogle = async () => {
    try {
      setIsLoading(true);
      // Create OAuth2 session for Google
      const redirectUrl = process.env.EXPO_PUBLIC_OAUTH_REDIRECT_URL || 'loan-tracker://oauth-callback';
      
      // This will open the OAuth consent screen
      await account.createOAuth2Session('google' as any, redirectUrl, redirectUrl);
      
      const currentSession = await account.get();
      setUser({
        id: currentSession.$id,
        email: currentSession.email,
        name: currentSession.name,
        phone: currentSession.phone,
        status: currentSession.status,
      });
      setIsSignedIn(true);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      setIsLoading(true);
      await account.deleteSession('current');
      setUser(null);
      setIsSignedIn(false);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email: string) => {
    try {
      await account.createRecovery(email, process.env.EXPO_PUBLIC_PASSWORD_RESET_URL || 'http://localhost');
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isSignedIn,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        resetPassword,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

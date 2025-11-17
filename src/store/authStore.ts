import { create } from 'zustand';
import { account } from '../config/appwrite';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  status?: boolean;
  emailVerification?: boolean;
  phoneVerification?: boolean;
}

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  error: string | null;
  
  // Actions
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  checkAuth: () => Promise<void>;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthStore>((set: any) => ({
  user: null,
  isLoading: true,
  isSignedIn: false,
  error: null,

  checkAuth: async () => {
    try {
      const currentSession = await account.get();
      if (currentSession) {
        set({
          user: {
            id: currentSession.$id,
            email: currentSession.email,
            name: currentSession.name,
            phone: currentSession.phone,
            status: currentSession.status,
            emailVerification: currentSession.emailVerification,
            phoneVerification: currentSession.phoneVerification,
          },
          isSignedIn: true,
          error: null,
        });
      }
    } catch (error) {
      console.log('No active session');
      set({
        user: null,
        isSignedIn: false,
        error: null,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  signUp: async (email: string, password: string, name: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await account.create('unique()', email, password, name);

      // Auto sign in after signup
      await account.createEmailPasswordSession(email, password);

      set({
        user: {
          id: response.$id,
          email: response.email,
          name: response.name,
        },
        isSignedIn: true,
        error: null,
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to sign up';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signIn: async (email: string, password: string) => {
    try {
      set({ isLoading: true, error: null });
      await account.createEmailPasswordSession(email, password);
      const currentSession = await account.get();

      set({
        user: {
          id: currentSession.$id,
          email: currentSession.email,
          name: currentSession.name,
          phone: currentSession.phone,
          status: currentSession.status,
        },
        isSignedIn: true,
        error: null,
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to sign in';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signInWithGoogle: async () => {
    try {
      set({ isLoading: true, error: null });
      const redirectUrl =
        process.env.EXPO_PUBLIC_OAUTH_REDIRECT_URL || 'loan-tracker://oauth-callback';

      // This will open the OAuth consent screen
      await account.createOAuth2Session('google' as any, redirectUrl, redirectUrl);

      const currentSession = await account.get();
      set({
        user: {
          id: currentSession.$id,
          email: currentSession.email,
          name: currentSession.name,
          phone: currentSession.phone,
          status: currentSession.status,
        },
        isSignedIn: true,
        error: null,
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to sign in with Google';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signOut: async () => {
    try {
      set({ isLoading: true, error: null });
      await account.deleteSession('current');
      set({
        user: null,
        isSignedIn: false,
        error: null,
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to sign out';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  resetPassword: async (email: string) => {
    try {
      set({ isLoading: true, error: null });
      await account.createRecovery(
        email,
        process.env.EXPO_PUBLIC_PASSWORD_RESET_URL || 'http://localhost'
      );
      set({ error: null });
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to send reset email';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  setError: (error: string | null) => {
    set({ error });
  },
}));

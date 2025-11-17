import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from './src/store/authStore';
import { LoginScreen } from './src/screens/LoginScreen';
import { SignUpScreen } from './src/screens/SignUpScreen';
import { ForgotPasswordScreen } from './src/screens/ForgotPasswordScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { AuthLoadingScreen } from './src/screens/AuthLoadingScreen';
import { useAuthNavigation } from './src/hooks/useAuthNavigation';

function AuthNavigator() {
  const { currentScreen, goToLogin, goToSignUp, goToForgotPassword } = useAuthNavigation();

  switch (currentScreen) {
    case 'signup':
      return <SignUpScreen onNavigateToLogin={goToLogin} />;
    case 'forgotPassword':
      return <ForgotPasswordScreen onNavigateToLogin={goToLogin} />;
    default:
      return (
        <LoginScreen
          onNavigateToSignUp={goToSignUp}
          onNavigateToForgotPassword={goToForgotPassword}
        />
      );
  }
}

function AppContent() {
  const { isSignedIn, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return <AuthLoadingScreen />;
  }

  return (
    <>
      {isSignedIn ? <HomeScreen /> : <AuthNavigator />}
      <StatusBar style="auto" />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

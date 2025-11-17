import { useState, useCallback } from 'react';

export type AuthScreenType = 'login' | 'signup' | 'forgotPassword';

export const useAuthNavigation = () => {
  const [currentScreen, setCurrentScreen] = useState<AuthScreenType>('login');

  const goToLogin = useCallback(() => setCurrentScreen('login'), []);
  const goToSignUp = useCallback(() => setCurrentScreen('signup'), []);
  const goToForgotPassword = useCallback(() => setCurrentScreen('forgotPassword'), []);

  return {
    currentScreen,
    goToLogin,
    goToSignUp,
    goToForgotPassword,
  };
};

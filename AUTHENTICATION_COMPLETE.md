# Authentication System - Complete Documentation

A production-ready authentication system for React Native/Expo apps with email/password and Google OAuth support, managed with Zustand state management and SafeAreaView for safe area compliance.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Architecture Overview](#architecture-overview)
3. [Setup Instructions](#setup-instructions)
4. [Configuration](#configuration)
5. [API Reference](#api-reference)
6. [Usage Examples](#usage-examples)
7. [File Structure](#file-structure)
8. [Security Best Practices](#security-best-practices)
9. [Troubleshooting](#troubleshooting)
10. [Advanced Topics](#advanced-topics)

---

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Environment Variables

Create a `.env.local` file in the root directory:

```env
# Appwrite Configuration
EXPO_PUBLIC_APPWRITE_ENDPOINT=http://localhost/v1
EXPO_PUBLIC_APPWRITE_PROJECT_ID=your_project_id_here

# Google OAuth Configuration
EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=your_google_client_id_here

# OAuth & Password Recovery
EXPO_PUBLIC_OAUTH_REDIRECT_URL=loan-tracker://oauth-callback
EXPO_PUBLIC_PASSWORD_RESET_URL=https://yourdomain.com/reset-password
```

### 3. Run the Application

```bash
npm start
```

---

## Architecture Overview

### State Management Flow

```
┌─────────────────────────────────┐
│     SafeAreaProvider            │
│  (Wraps entire application)     │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│      AppContent Component       │
│  - Calls useAuthStore.checkAuth()
│  - Renders based on isSignedIn  │
└──────────────┬──────────────────┘
               │
       ┌───────┴───────┐
       │               │
       ▼               ▼
  ┌─────────┐   ┌──────────────┐
  │  Home   │   │ Auth Screens │
  │ Screen  │   │ - Login      │
  └─────────┘   │ - Sign Up    │
                │ - Forgot PW  │
                └──────────────┘
```

### State Management

The app uses **Zustand** for centralized state management:

```typescript
useAuthStore():
  - user: User | null              // Current authenticated user
  - isLoading: boolean             // Loading state for async operations
  - isSignedIn: boolean            // Whether user is authenticated
  - error: string | null           // Error message from last operation

Actions:
  - signUp(email, password, name)
  - signIn(email, password)
  - signInWithGoogle()
  - signOut()
  - resetPassword(email)
  - checkAuth()                    // Restore session on app startup
  - setError(message)
```

### UI Components

All screens are wrapped with `SafeAreaView` to respect device notches and safe areas:

```typescript
<SafeAreaView style={styles.safeArea}>
  <ScrollView>
    {/* Screen content */}
  </ScrollView>
</SafeAreaView>
```

---

## Setup Instructions

### Prerequisites

1. **Appwrite Instance**
   - Appwrite Self-Hosted OR
   - Appwrite Cloud (https://cloud.appwrite.io)

2. **Google Cloud Project**
   - OAuth 2.0 credentials created
   - OAuth consent screen configured

3. **Development Environment**
   - Node.js v18+ installed
   - Expo CLI installed globally: `npm install -g expo-cli`

### Step 1: Create Appwrite Project

1. Log into Appwrite Console
2. Create a new project
3. Copy the **Project ID** to your `.env.local`
4. Copy the **Endpoint URL** to your `.env.local`

### Step 2: Create Appwrite OAuth Provider (Google)

1. In Appwrite Console, go to **Settings → OAuth2 Providers**
2. Click **Add Provider → Google**
3. Enter your Google OAuth credentials:
   - **Client ID** - from Google Cloud Console
   - **Client Secret** - from Google Cloud Console
4. Set **Redirect URL**: `loan-tracker://oauth-callback`
5. Save

### Step 3: Configure Email Provider

1. Go to **Settings → Email**
2. Configure SMTP server OR use default provider
3. Verify sender email address

### Step 4: Set Password Recovery URL

1. Go to **Settings → Password Recovery**
2. Set recovery URL where users confirm password resets
3. Example: `https://yourdomain.com/reset-password`

### Step 5: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project or select existing
3. Go to **APIs & Services → Credentials**
4. Click **Create Credentials → OAuth 2.0 Client ID**
5. Choose **Web Application** or **Android/iOS** based on deployment
6. Add Redirect URI: `loan-tracker://oauth-callback`
7. Copy **Client ID** to `.env.local`

### Step 6: Configure App

1. Create `.env.local` with all required variables (see Quick Start)
2. Ensure all environment variables are present:

```bash
echo $EXPO_PUBLIC_APPWRITE_ENDPOINT
echo $EXPO_PUBLIC_APPWRITE_PROJECT_ID
echo $EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID
```

### Step 7: Install and Run

```bash
npm install
npm start
```

---

## Configuration

### Enable/Disable Authentication Methods

Edit `src/config/auth.config.ts`:

```typescript
export const authConfig: AuthConfig = {
  emailPassword: {
    enabled: true,  // Set to false to disable email/password login
  },
  googleOAuth: {
    enabled: true,  // Set to false to disable Google OAuth
    clientId: process.env.EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID || '',
  },
};
```

### Dynamic Configuration

Toggle auth methods at runtime:

```typescript
import { toggleAuthMethod } from './src/config/auth.config';

// Disable email/password authentication
toggleAuthMethod('emailPassword', false);

// Disable Google OAuth
toggleAuthMethod('googleOAuth', false);

// Check available methods
import { getAvailableAuthMethods } from './src/config/authAdvanced';
const methods = getAvailableAuthMethods();
// Result: ['emailPassword'] or ['googleOAuth'] or ['emailPassword', 'googleOAuth']
```

### Password Policy

Customize password requirements:

```typescript
import { setPasswordPolicy } from './src/config/authAdvanced';

setPasswordPolicy({
  minLength: 12,
  requireUppercase: true,
  requireNumbers: true,
  requireSpecialChars: true
});
```

---

## API Reference

### useAuthStore Hook

Main hook for accessing authentication state and methods.

```typescript
import { useAuthStore } from './src/store/authStore';

const {
  // State
  user,                   // User | null
  isLoading,             // boolean
  isSignedIn,            // boolean
  error,                 // string | null
  
  // Methods
  signUp,                // (email, password, name) => Promise<void>
  signIn,                // (email, password) => Promise<void>
  signInWithGoogle,      // () => Promise<void>
  signOut,               // () => Promise<void>
  resetPassword,         // (email) => Promise<void>
  checkAuth,             // () => Promise<void>
  setError,              // (error: string | null) => void
} = useAuthStore();
```

### Helper Functions

Located in `src/utils/authHelpers.ts`:

```typescript
// Email validation
validateEmail(email: string): boolean
// Returns true if email format is valid

// Password validation
validatePassword(password: string): {
  isValid: boolean;
  score: number;        // 0 (weak) to 5 (very strong)
  feedback: string[];   // Array of improvement suggestions
}

// Format error messages
formatAuthError(error: any): string
// Converts Appwrite errors to user-friendly messages

// Get available auth methods
getAvailableAuthMethods(): string[]
// Returns array of enabled auth methods

// Get authentication status
getAuthStatus(): AuthStatus
// Returns current auth status info
```

### Types

All types are defined in `src/types/auth.types.ts`:

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  status?: boolean;
  emailVerification?: boolean;
  phoneVerification?: boolean;
}

interface AuthConfig {
  emailPassword: {
    enabled: boolean;
  };
  googleOAuth: {
    enabled: boolean;
    clientId: string;
  };
}

interface PasswordValidation {
  isValid: boolean;
  score: number;
  feedback: string[];
}
```

---

## Usage Examples

### Check if User is Authenticated

```typescript
import { useAuthStore } from './src/store/authStore';

function App() {
  const { isSignedIn, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth(); // Restore session on app startup
  }, [checkAuth]);

  if (isLoading) {
    return <AuthLoadingScreen />;
  }

  return isSignedIn ? <HomeScreen /> : <LoginScreen />;
}
```

### Get Current User

```typescript
import { useAuthStore } from './src/store/authStore';

function Profile() {
  const { user } = useAuthStore();

  return (
    <View>
      <Text>Name: {user?.name}</Text>
      <Text>Email: {user?.email}</Text>
      <Text>Phone: {user?.phone || 'N/A'}</Text>
    </View>
  );
}
```

### Sign Up New User

```typescript
import { useAuthStore } from './src/store/authStore';
import { validatePassword } from './src/utils/authHelpers';

function SignUpForm() {
  const { signUp, isLoading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSignUp = async () => {
    // Validate inputs
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      Alert.alert('Weak Password', passwordValidation.feedback.join('\n'));
      return;
    }

    // Sign up
    try {
      await signUp(email, password, name);
      // User is now signed in
    } catch (err) {
      Alert.alert('Sign Up Failed', error || 'Unknown error');
    }
  };

  return (
    <View>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        editable={!isLoading}
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!isLoading}
      />
      <TextInput
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
        editable={!isLoading}
      />
      <TouchableOpacity
        onPress={handleSignUp}
        disabled={isLoading}
      >
        <Text>{isLoading ? 'Signing Up...' : 'Sign Up'}</Text>
      </TouchableOpacity>
    </View>
  );
}
```

### Sign In with Email and Password

```typescript
import { useAuthStore } from './src/store/authStore';
import { validateEmail } from './src/utils/authHelpers';

function LoginForm() {
  const { signIn, isLoading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = async () => {
    if (!validateEmail(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }

    try {
      await signIn(email, password);
      // User is now signed in
    } catch (err) {
      Alert.alert('Login Failed', error || 'Unknown error');
    }
  };

  return (
    <View>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        editable={!isLoading}
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!isLoading}
      />
      <TouchableOpacity
        onPress={handleSignIn}
        disabled={isLoading}
      >
        <Text>{isLoading ? 'Signing In...' : 'Sign In'}</Text>
      </TouchableOpacity>
    </View>
  );
}
```

### Sign In with Google

```typescript
import { useAuthStore } from './src/store/authStore';

function GoogleSignInButton() {
  const { signInWithGoogle, isLoading, error } = useAuthStore();

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      // User is now signed in
    } catch (err) {
      Alert.alert('Google Sign In Failed', error || 'Unknown error');
    }
  };

  return (
    <TouchableOpacity
      onPress={handleGoogleSignIn}
      disabled={isLoading}
    >
      <Text>
        {isLoading ? 'Signing In...' : 'Sign In with Google'}
      </Text>
    </TouchableOpacity>
  );
}
```

### Password Recovery

```typescript
import { useAuthStore } from './src/store/authStore';

function ForgotPasswordScreen() {
  const { resetPassword, isLoading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleResetPassword = async () => {
    try {
      await resetPassword(email);
      setSubmitted(true);
      // User receives email with reset link
    } catch (err) {
      Alert.alert('Error', error || 'Failed to send reset email');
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
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        editable={!isLoading}
      />
      <TouchableOpacity
        onPress={handleResetPassword}
        disabled={isLoading}
      >
        <Text>
          {isLoading ? 'Sending...' : 'Send Reset Email'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
```

### Sign Out

```typescript
import { useAuthStore } from './src/store/authStore';

function HomeScreen() {
  const { user, signOut } = useAuthStore();

  const handleSignOut = async () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel' },
      {
        text: 'Sign Out',
        onPress: async () => {
          try {
            await signOut();
            // User is now signed out
          } catch (err) {
            Alert.alert('Error', 'Failed to sign out');
          }
        },
      },
    ]);
  };

  return (
    <View>
      <Text>Welcome {user?.name}</Text>
      <TouchableOpacity onPress={handleSignOut}>
        <Text>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}
```

---

## File Structure

```
src/
├── components/
│   └── ProtectedRoute.tsx              # Protected screen wrapper
│
├── config/
│   ├── appwrite.ts                     # Appwrite client initialization
│   ├── auth.config.ts                  # Auth methods configuration
│   └── authAdvanced.ts                 # Advanced auth configuration
│
├── context/
│   └── AuthContext.tsx                 # Deprecated (use Zustand instead)
│
├── hooks/
│   └── useAuthNavigation.ts            # Screen navigation state hook
│
├── screens/
│   ├── AuthLoadingScreen.tsx           # Loading indicator screen
│   ├── LoginScreen.tsx                 # Email/password + Google login
│   ├── SignUpScreen.tsx                # Account creation screen
│   ├── ForgotPasswordScreen.tsx        # Password recovery screen
│   └── HomeScreen.tsx                  # Authenticated user dashboard
│
├── store/
│   └── authStore.ts                    # Zustand auth store (PRIMARY)
│
├── types/
│   └── auth.types.ts                   # TypeScript type definitions
│
├── utils/
│   └── authHelpers.ts                  # Validation and helper functions
│
└── examples/
    └── AuthExamples.tsx                # 12+ usage examples

Root Files:
├── App.tsx                             # Main app component (uses SafeAreaProvider)
├── package.json                        # Dependencies and scripts
├── tsconfig.json                       # TypeScript configuration
├── .env.local                          # Environment variables (not in git)
└── .env.local.example                  # Example environment variables
```

---

## Security Best Practices

### 1. Environment Variables

```bash
# Never commit .env.local to version control
echo ".env.local" >> .gitignore

# Use .env.local.example for documentation
# List all required variables without sensitive values
```

### 2. Password Policies

```typescript
// Enforce strong passwords
const passwordValidation = validatePassword(password);
if (!passwordValidation.isValid) {
  showFeedback(passwordValidation.feedback);
}

// Minimum requirements recommended:
// - 8+ characters (12+ recommended)
// - Uppercase and lowercase letters
// - Numbers and special characters
// - No common patterns or dictionary words
```

### 3. Secure Token Storage

```typescript
// Appwrite handles tokens securely:
// - Stored in secure device storage
// - Automatically refreshed when needed
// - Cleared on sign out
```

### 4. HTTPS in Production

```bash
# Always use HTTPS for:
# - Appwrite endpoint in production
# - OAuth redirect URLs
# - Password recovery URLs
```

### 5. Email Verification

```typescript
// Enable email verification in Appwrite:
// Settings → Email → Verification

// Users must verify email before account is fully active
```

### 6. Brute Force Protection

```typescript
// Appwrite provides built-in protection:
// - Rate limiting on auth endpoints
// - Account lockout after failed attempts
// - Email alerts on suspicious activity
```

### 7. OAuth Security

```typescript
// Google OAuth best practices:
// - Store Client ID only in environment variables
// - Never expose Client Secret in frontend
// - Use redirect URI whitelist in Google Cloud Console
// - Verify tokens on backend when needed
```

### 8. Session Management

```typescript
// Automatic session handling:
const { checkAuth } = useAuthStore();

useEffect(() => {
  // Called on app startup to restore session
  checkAuth();
}, [checkAuth]);
```

---

## Troubleshooting

### "Cannot find module 'react-native-safe-area-context'"

**Solution**: Run `npm install` to ensure all dependencies are installed

```bash
npm install
```

### "No active session" Error

**Causes:**
- Appwrite endpoint is incorrect
- Project ID is wrong
- Appwrite server is not running
- Network connectivity issue

**Solution:**
```bash
# Check environment variables
echo $EXPO_PUBLIC_APPWRITE_ENDPOINT
echo $EXPO_PUBLIC_APPWRITE_PROJECT_ID

# Verify Appwrite is running
curl http://localhost/v1/health

# Check network connectivity
ping google.com
```

### Google OAuth Not Working

**Causes:**
- Client ID is incorrect
- Redirect URL doesn't match Google Cloud settings
- OAuth consent screen not configured
- Deep linking not working on device

**Solution:**
```typescript
// 1. Verify Client ID in environment
console.log(process.env.EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID);

// 2. Check Appwrite OAuth provider settings
// Settings → OAuth2 → Google → Compare redirect URL

// 3. In Google Cloud Console:
// APIs & Services → OAuth 2.0 Client ID → Authorized redirect URIs
// Ensure "loan-tracker://oauth-callback" is listed

// 4. Test deep linking
// Run: npm start, then scan QR code with phone
```

### Password Reset Email Not Received

**Causes:**
- SMTP not configured in Appwrite
- Sender email not verified
- Email in spam/junk folder
- Email service issues

**Solution:**
```typescript
// 1. In Appwrite Console → Settings → Email
// Verify SMTP is properly configured

// 2. Check sender email is verified
// Should show green checkmark

// 3. Check PRODUCTION password reset URL
// Should be valid HTTPS URL

// 4. Test in Appwrite logs
// Logs → Email to see if email was sent
```

### Buttons Not Responding

**Causes:**
- `isLoading` is true (async operation in progress)
- Auth method is disabled in config
- Network latency

**Solution:**
```typescript
// 1. Check loading state
const { isLoading } = useAuthStore();
console.log('Is loading:', isLoading);

// 2. Verify auth methods are enabled
import { getAvailableAuthMethods } from './src/config/authAdvanced';
console.log('Available methods:', getAvailableAuthMethods());

// 3. Check network
// Open DevTools → Network tab → Look for slow requests
```

### TypeScript Errors in Components

**Solution:**
```bash
# Clear TypeScript cache and reinstall
rm -rf node_modules/.cache
npm install

# Or use TypeScript reload command in VS Code
# Cmd+Shift+P → "TypeScript: Reload Projects"
```

---

## Advanced Topics

### Extending the Auth Store

Add custom actions to Zustand store:

```typescript
// In src/store/authStore.ts
export const useAuthStore = create<AuthStore>((set: any) => ({
  // ... existing state and actions ...
  
  // Custom action
  updateProfile: async (updates: Partial<User>) => {
    try {
      set({ isLoading: true });
      const updatedUser = await account.updatePrefs({
        ...updates
      });
      set({ 
        user: updatedUser as User,
        error: null,
      });
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  }
}));
```

### Implementing Email Verification

```typescript
// Enable in Appwrite: Settings → Email → Email Verification

// After sign up, user receives verification email
// They click link to verify account
// In app, check verification status:
const { user } = useAuthStore();
if (!user?.emailVerification) {
  return <VerificationPendingScreen />;
}
```

### Multi-Factor Authentication

```typescript
// Future enhancement using Appwrite MFA:
// 1. Enable MFA in Appwrite settings
// 2. Add MFA setup screen
// 3. Store user.mfaEnabled flag
// 4. Implement MFA challenge flow
```

### Custom Error Handling

```typescript
import { formatAuthError } from './src/utils/authHelpers';

try {
  await signIn(email, password);
} catch (error: any) {
  const userFriendlyError = formatAuthError(error);
  Alert.alert('Sign In Error', userFriendlyError);
}
```

### Biometric Authentication

```typescript
// Future enhancement:
// 1. Use expo-local-authentication
// 2. Enable biometric login for stored users
// 3. Fallback to password if biometric fails
```

---

## Dependencies

Core dependencies for authentication:

```json
{
  "react": "19.1.0",
  "react-native": "0.81.5",
  "expo": "~54.0.23",
  "react-native-appwrite": "^0.18.0",
  "zustand": "^4.4.0",
  "react-native-safe-area-context": "^4.8.0",
  "expo-status-bar": "~3.0.8",
  "react-native-url-polyfill": "^3.0.0"
}
```

---

## Testing Checklist

- [ ] Email/Password Sign Up
- [ ] Email/Password Sign In
- [ ] Google OAuth Sign In
- [ ] Forgot Password → Email Received
- [ ] Password Reset Link Works
- [ ] Sign Out
- [ ] App Reload → Session Restored
- [ ] Toggle Email/Password → Disabled in UI
- [ ] Toggle Google OAuth → Disabled in UI
- [ ] Invalid Email Validation
- [ ] Weak Password Feedback
- [ ] Network Error Handling
- [ ] SafeAreaView on All Screens
- [ ] Loading States Working
- [ ] Error Messages Clear
- [ ] No Console Errors or Warnings

---

## Migration Notes (for projects using React Context)

If upgrading from React Context to Zustand:

### Old Way (React Context)
```typescript
import { useAuth } from './src/context/AuthContext';
const { user, signIn } = useAuth();
```

### New Way (Zustand)
```typescript
import { useAuthStore } from './src/store/authStore';
const { user, signIn } = useAuthStore();
```

### Changes:
1. Replace all `useAuth()` imports with `useAuthStore()`
2. Hook is called once per component (no wrapper needed)
3. Remove `<AuthProvider>` wrapper from App.tsx
4. Replace with `<SafeAreaProvider>` wrapper
5. Call `useAuthStore().checkAuth()` in useEffect on app startup
6. No other API changes - all method names remain the same

---

## Support and Resources

- **[Appwrite Docs](https://appwrite.io/docs)** - Appwrite documentation
- **[React Native Docs](https://reactnative.dev/)** - React Native reference
- **[Zustand Docs](https://github.com/pmndrs/zustand)** - Zustand state management
- **[Expo Docs](https://docs.expo.dev/)** - Expo and React Native
- **[Safe Area Context](https://github.com/th3rdwave/react-native-safe-area-context)** - Safe area handling
- **[Google OAuth Docs](https://developers.google.com/identity/protocols/oauth2)** - OAuth 2.0

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | November 2025 | Initial release with Zustand + SafeAreaView |
| 0.2.0 | November 2025 | Refactored from React Context to Zustand |
| 0.1.0 | November 2025 | Initial React Context implementation |

---

## License

This authentication system is part of the Loan Tracker application.

---

**Status**: Production Ready ✅  
**Last Updated**: November 16, 2025  
**Maintained By**: Development Team

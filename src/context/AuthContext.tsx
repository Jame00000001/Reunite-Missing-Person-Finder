import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';

import { User, AuthResponse } from '../types/index.ts';

import {
  auth,
  googleAuthProvider,
  BOOTSTRAPPED_ADMIN_EMAIL,
} from '../lib/firebase.ts';

import {
  ensureUserProfile,
  updateUserLocationPreferencesInFirestore,
} from '../services/firestoreService.ts';
import { api } from '../services/api.ts';

function getAuthErrorMessage(error: any, action: 'sign in' | 'register'): string {
  switch (error?.code) {
    case 'auth/operation-not-allowed':
    case 'auth/admin-restricted-operation':
      return 'Email and password sign-in is unavailable right now. Please try again later or contact support.';
    case 'auth/unauthorized-domain':
      return 'This site is not set up for sign-in yet. Please try again later or contact support.';
    case 'auth/configuration-not-found':
      return 'The account service is not available right now. Please try again later or contact support.';
    case 'auth/invalid-api-key':
    case 'auth/project-not-found':
      return 'We couldn’t connect to the account service. Please try again later or contact support.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return action === 'sign in'
        ? 'Your email address or password is incorrect. Check your details and try again.'
        : 'We couldn’t create your account with those details. Check your information and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Sign in instead.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/weak-password':
      return 'Choose a password with at least 6 characters.';
    case 'auth/user-disabled':
      return 'This account is disabled. Please contact support.';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts. Please wait a few minutes, then try again.';
    default:
      return error?.message || `Unable to ${action}. Please try again.`;
  }
}

const pendingPhoneKey = (uid: string) => `reunite-pending-phone:${uid}`;

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  isAdmin: boolean;
  isUser: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<AuthResponse>;
  login: (email: string, password: string) => Promise<AuthResponse>;
  resetPassword: (email: string) => Promise<AuthResponse>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadUserProfile = useCallback(async (fbUser: FirebaseUser) => {
    let profile = await ensureUserProfile(fbUser);
    const pendingPhone = localStorage.getItem(pendingPhoneKey(fbUser.uid));
    if (pendingPhone && !profile.phone) {
      profile = await updateUserLocationPreferencesInFirestore(profile.id, {
        phone: pendingPhone,
      });
      localStorage.removeItem(pendingPhoneKey(fbUser.uid));
    }

    if (profile.latitude != null && profile.longitude != null) {
      api.notifications
        .syncLocationPreferences({
          latitude: profile.latitude,
          longitude: profile.longitude,
          location_label: profile.location_label ?? null,
          notifications_enabled: profile.notifications_enabled ?? true,
        })
        .catch(() => {});
    }

    return profile;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);

      if (!fbUser) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      const isPasswordAccount = fbUser.providerData.some(
        (provider) => provider.providerId === 'password'
      );
      if (isPasswordAccount && !fbUser.emailVerified) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const profile = await loadUserProfile(fbUser);
        if (auth.currentUser?.uid === fbUser.uid) {
          setUser(profile);
        }
      } catch (err) {
        console.error('Failed to load user profile:', err);
        if (auth.currentUser?.uid === fbUser.uid) {
          setUser(null);
        }
      } finally {
        if (!auth.currentUser || auth.currentUser.uid === fbUser.uid) {
          setIsLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, [loadUserProfile]);

  const refreshUser = async () => {
    const current = auth.currentUser;

    if (!current) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const profile = await loadUserProfile(current);
      if (auth.currentUser?.uid === current.uid) {
        setUser(profile);
      }
    } catch (err) {
      console.error('Failed to refresh user profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async (): Promise<AuthResponse> => {
    setIsLoading(true);

    try {
      const credential = await signInWithPopup(auth, googleAuthProvider);
      const profile = await loadUserProfile(credential.user);
      if (auth.currentUser?.uid === credential.user.uid) {
        setUser(profile);
      }

      return {
        success: true,
        message: 'You’re signed in with Google.',
        user: profile,
      };
    } catch (err: any) {
      const code = err?.code || '';

      if (code === 'auth/popup-closed-by-user') {
        return {
          success: false,
          message:
            'The sign-in window was closed before sign-in was complete.',
        };
      }

      if (code === 'auth/popup-blocked') {
        return {
          success: false,
          message:
            'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.',
        };
      }

      return {
        success: false,
        message: getAuthErrorMessage(err, 'sign in'),
      };
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!credential.user.emailVerified) {
        await sendEmailVerification(credential.user);
        await signOut(auth);
        return {
          success: false,
          message: 'Verify your email before signing in. We sent you a new link; check your inbox and spam folder.',
        };
      }
      const profile = await loadUserProfile(credential.user);
      if (profile.role === 'admin') {
        await signOut(auth);
        setFirebaseUser(null);
        setUser(null);
        return {
          success: false,
          message: 'This is an administrator account. Sign in through the Admin Portal.',
        };
      }
      if (auth.currentUser?.uid === credential.user.uid) {
        setUser(profile);
      }
      return { success: true, message: 'You’re signed in.', user: profile };
    } catch (err: any) {
      return { success: false, message: getAuthErrorMessage(err, 'sign in') };
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string): Promise<AuthResponse> => {
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      return { success: false, message: 'Enter your email address first.' };
    }

    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      return {
        success: true,
        message: 'Password reset instructions were sent. Check your inbox and spam folder.',
      };
    } catch (err: any) {
      return { success: false, message: getAuthErrorMessage(err, 'sign in') };
    }
  };

  const register = async (data: { name: string; email: string; phone: string; password: string }): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
      await updateProfile(credential.user, { displayName: data.name.trim() });
      localStorage.setItem(pendingPhoneKey(credential.user.uid), data.phone.trim());
      await sendEmailVerification(credential.user);
      await signOut(auth);
      return {
        success: true,
        requiresEmailVerification: true,
        message: 'Your account has been created. Verify your email using the link we sent, then sign in to finish setup.',
      };
    } catch (err: any) {
      if (auth.currentUser && !auth.currentUser.emailVerified) {
        await signOut(auth).catch(() => {});
      }
      return { success: false, message: getAuthErrorMessage(err, 'register') };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } finally {
      setFirebaseUser(null);
      setUser(null);
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const isBootstrappedVerifiedAdmin = Boolean(
    firebaseUser?.emailVerified &&
      firebaseUser.email?.toLowerCase() ===
        BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );

  const isAdmin = Boolean(
    user && (user.role === 'admin' || isBootstrappedVerifiedAdmin)
  );
  const isUser = Boolean(user && !isAdmin && user.role === 'user');

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isLoading,
        isAdmin,
        isUser,
        isAuthenticated: !!user,
        signInWithGoogle,
        login,
        resetPassword,
        register,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

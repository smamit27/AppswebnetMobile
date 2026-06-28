import { useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInAnonymously,
  signOut,
  GoogleAuthProvider,
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { Platform } from 'react-native';

const ALLOWED_EMAILS = [
  'sweta@gmail.com',
  'swetank.suman@gmail.com',
  'smamit27@gmail.com',
  'amishi@gmail.com',
  'amit@gmail.com',
];

export function useAuth() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mockEmail, setMockEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (!u) {
        signInAnonymously(auth!).catch(console.error);
      }
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = async () => {
    if (!auth) return;
    if (Platform.OS === 'web') {
      try {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth!, provider);
        return result.user;
      } catch (err) {
        console.error('Google sign-in failed:', err);
        throw err;
      }
    } else {
      // For native, we can prompt for a mock email input or show an auth message
      console.warn('Native Google Sign-In requires native configurations. Using mock login.');
    }
  };

  // Mobile developer helper to mock sign in with an email
  const signInWithMockEmail = (email: string) => {
    setMockEmail(email);
    setUser({
      uid: 'mock-user-123',
      email: email,
      displayName: email.split('@')[0],
      isAnonymous: false,
    });
  };

  const logout = async () => {
    setMockEmail(null);
    if (!auth) return;
    await signOut(auth);
  };

  const effectiveEmail = mockEmail || user?.email;
  const isAuthorized = user && effectiveEmail &&
    ALLOWED_EMAILS.includes(effectiveEmail.toLowerCase());

  return {
    user: user ? { ...user, email: effectiveEmail } : null,
    loading,
    isAuthorized,
    signInWithGoogle,
    signInWithMockEmail,
    logout,
  };
}

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  clampString,
  FIELD_LIMITS,
  formatFirestoreDate,
  generateMemberNumber,
} from '../lib/firestoreValidation';
import { MemberProfile, UserRoleMode } from '../types/library';

interface AuthContextValue {
  user: User | null;
  memberProfile: MemberProfile | null;
  isAdmin: boolean;
  isBootstrapAdmin: boolean;
  activeMode: UserRoleMode;
  setActiveMode: (mode: UserRoleMode) => void;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updateMemberProfile: (payload: {
    displayName: string;
    institution: string;
    preferredCategory: string;
  }) => Promise<void>;
  refreshAuthProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [memberProfile, setMemberProfile] = useState<MemberProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBootstrapAdmin, setIsBootstrapAdmin] = useState(false);
  const [activeMode, setActiveModeState] = useState<UserRoleMode>('member');
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncUserAndRole = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const email = (firebaseUser.email || '').trim();
    const verifiedBootstrap =
      Boolean(firebaseUser.emailVerified) &&
      email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

    // 1. Load or bootstrap member profile
    const userPath = `users/${uid}`;
    let profile: MemberProfile | null = null;
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        const data = snap.data();
        profile = {
          uid: String(data.uid || uid),
          displayName: String(data.displayName || firebaseUser.displayName || 'Anggota'),
          email: String(data.email || email),
          memberNumber: String(data.memberNumber || generateMemberNumber(uid)),
          institution: String(data.institution || ''),
          preferredCategory: String(data.preferredCategory || 'Semua'),
          status: data.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
          createdAtLabel: formatFirestoreDate(data.createdAt),
        };
      } else if (firebaseUser.emailVerified && email) {
        const memberNumber = generateMemberNumber(uid);
        const displayName = clampString(
          firebaseUser.displayName || email.split('@')[0] || 'Anggota Pustaka',
          FIELD_LIMITS.displayName,
          'Anggota Pustaka'
        );
        const newProfilePayload = {
          uid,
          displayName,
          email: clampString(email, FIELD_LIMITS.email, email),
          memberNumber,
          institution: '',
          preferredCategory: 'Semua',
          status: 'Aktif' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'users', uid), newProfilePayload);
        profile = {
          uid,
          displayName,
          email: newProfilePayload.email,
          memberNumber,
          institution: '',
          preferredCategory: 'Semua',
          status: 'Aktif',
          createdAtLabel: formatFirestoreDate(null),
        };
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }

    // 2. Check trusted admin role registry (/admins/{uid}) or verified bootstrap email
    let adminGranted = verifiedBootstrap;
    if (!adminGranted && firebaseUser.emailVerified) {
      const adminPath = `admins/${uid}`;
      try {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        adminGranted = adminSnap.exists();
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, adminPath);
      }
    }

    setMemberProfile(profile);
    setIsBootstrapAdmin(verifiedBootstrap);
    setIsAdmin(adminGranted);
    if (!adminGranted) {
      setActiveModeState('member');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setMemberProfile(null);
        setIsAdmin(false);
        setIsBootstrapAdmin(false);
        setActiveModeState('member');
        setAuthReady(true);
        return;
      }

      try {
        await syncUserAndRole(firebaseUser);
      } catch (error) {
        console.error('Failed to sync profile/role:', error);
        setAuthError(
          'Gagal memuat profil akun dari server. Silakan coba masuk kembali.'
        );
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, [syncUserAndRole]);

  const setActiveMode = useCallback(
    (mode: UserRoleMode) => {
      if (mode === 'admin' && !isAdmin) {
        setActiveModeState('member');
        return;
      }
      setActiveModeState(mode);
    },
    [isAdmin]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Jendela masuk Google ditutup sebelum proses selesai.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Popup diblokir oleh peramban. Izinkan popup untuk masuk dengan akun Google.'
        );
      } else {
        setAuthError('Gagal masuk dengan akun Google. Silakan coba lagi.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signOut(auth);
      setActiveModeState('member');
    } catch {
      setAuthError('Gagal keluar dari akun. Silakan coba lagi.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const updateMemberProfile = useCallback(
    async (payload: {
      displayName: string;
      institution: string;
      preferredCategory: string;
    }) => {
      if (!user || !memberProfile) return;
      const uid = user.uid;
      const cleanName = clampString(
        payload.displayName,
        FIELD_LIMITS.displayName,
        memberProfile.displayName
      );
      const cleanInstitution = clampString(
        payload.institution,
        FIELD_LIMITS.institution,
        ''
      );
      const cleanCategory = clampString(
        payload.preferredCategory,
        FIELD_LIMITS.preferredCategory,
        'Semua'
      );

      const userPath = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: cleanName,
          institution: cleanInstitution,
          preferredCategory: cleanCategory,
          updatedAt: serverTimestamp(),
        });
        setMemberProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: cleanName,
                institution: cleanInstitution,
                preferredCategory: cleanCategory,
              }
            : null
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    },
    [user, memberProfile]
  );

  const refreshAuthProfile = useCallback(async () => {
    if (!user) return;
    await syncUserAndRole(user);
  }, [user, syncUserAndRole]);

  return (
    <AuthContext.Provider
      value={{
        user,
        memberProfile,
        isAdmin,
        isBootstrapAdmin,
        activeMode,
        setActiveMode,
        authReady,
        authLoading,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signOutUser,
        updateMemberProfile,
        refreshAuthProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

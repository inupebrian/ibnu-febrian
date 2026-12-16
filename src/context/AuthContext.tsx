import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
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

const LOCAL_SESSION_KEY = 'pustaka_cendekia_local_session_v1';

interface LocalSession {
  role: UserRoleMode;
  profile: MemberProfile;
}

function readLocalSession(): LocalSession | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LocalSession;
  } catch {
    return null;
  }
}

function saveLocalSession(session: LocalSession | null) {
  try {
    if (!session) {
      window.localStorage.removeItem(LOCAL_SESSION_KEY);
    } else {
      window.localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface AuthContextValue {
  user: User | null;
  memberProfile: MemberProfile | null;
  isSignedIn: boolean;
  isCloudSession: boolean;
  isLocalSession: boolean;
  isAdmin: boolean;
  isBootstrapAdmin: boolean;
  activeMode: UserRoleMode;
  setActiveMode: (mode: UserRoleMode) => void;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  authErrorCode: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithGoogleRedirect: () => Promise<void>;
  startLocalSession: (role: UserRoleMode, name?: string, email?: string) => void;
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
  const [cloudProfile, setCloudProfile] = useState<MemberProfile | null>(null);
  const [cloudIsAdmin, setCloudIsAdmin] = useState(false);
  const [isBootstrapAdmin, setIsBootstrapAdmin] = useState(false);

  const [localSession, setLocalSession] = useState<LocalSession | null>(() =>
    typeof window !== 'undefined' ? readLocalSession() : null
  );

  const [activeMode, setActiveModeState] = useState<UserRoleMode>(() =>
    typeof window !== 'undefined' && readLocalSession()?.role === 'admin'
      ? 'admin'
      : 'member'
  );
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);

  const isCloudSession = Boolean(user && cloudProfile);
  const isLocalSession = Boolean(!user && localSession);
  const isSignedIn = isCloudSession || isLocalSession;
  const memberProfile = user ? cloudProfile : localSession?.profile ?? null;
  const isAdmin = user ? cloudIsAdmin : localSession?.role === 'admin';

  const syncUserAndRole = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const email = (firebaseUser.email || '').trim();
    const verifiedBootstrap =
      Boolean(firebaseUser.emailVerified) &&
      email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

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

    setCloudProfile(profile);
    setIsBootstrapAdmin(verifiedBootstrap);
    setCloudIsAdmin(adminGranted);
    // Clear any local preview session once real Firebase Auth succeeds
    setLocalSession(null);
    saveLocalSession(null);
    if (!adminGranted) {
      setActiveModeState('member');
    }
  }, []);

  // Capture redirect login result if user signed in via redirect fallback on Vercel/mobile
  useEffect(() => {
    void getRedirectResult(auth).catch((error: unknown) => {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        setAuthErrorCode(code);
        setAuthError(
          `Domain "${window.location.hostname}" belum terdaftar di Authorized Domains Firebase Authentication.`
        );
      }
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setCloudProfile(null);
        setCloudIsAdmin(false);
        setIsBootstrapAdmin(false);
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

  const mapAuthError = (error: unknown) => {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: string }).code)
        : 'unknown';
    setAuthErrorCode(code);

    const host =
      typeof window !== 'undefined' ? window.location.hostname : 'domain ini';

    if (code === 'auth/unauthorized-domain') {
      setAuthError(
        `Domain "${host}" belum ditambahkan ke Authorized Domains pada Firebase Console. Tambahkan domain tersebut agar Login Google aktif di Vercel, atau gunakan Mode Pratinjau Lokal di bawah untuk mencoba Mode Anggota & Admin secara langsung.`
      );
    } else if (code === 'auth/popup-closed-by-user') {
      setAuthError('Jendela masuk Google ditutup sebelum proses selesai.');
    } else if (code === 'auth/popup-blocked') {
      setAuthError(
        'Popup login diblokir peramban. Izinkan popup atau gunakan tombol "Login via Redirect" di bawah.'
      );
    } else if (code === 'auth/cancelled-popup-request') {
      setAuthError('Permintaan login sebelumnya dibatalkan. Silakan klik masuk sekali lagi.');
    } else if (code === 'auth/operation-not-allowed') {
      setAuthError('Metode Login Google belum diaktifkan pada proyek Firebase.');
    } else {
      setAuthError(
        `Gagal masuk dengan akun Google (${code}). Jika menggunakan domain Vercel baru, pastikan "${host}" sudah terdaftar di Authorized Domains Firebase.`
      );
    }
  };

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthErrorCode(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      mapAuthError(error);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signInWithGoogleRedirect = useCallback(async () => {
    setAuthError(null);
    setAuthErrorCode(null);
    setAuthLoading(true);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      mapAuthError(error);
      setAuthLoading(false);
    }
  }, []);

  const startLocalSession = useCallback(
    (role: UserRoleMode, name?: string, email?: string) => {
      const displayName = clampString(
        name || (role === 'admin' ? 'Pustakawan Admin' : 'Anggota Pustaka'),
        FIELD_LIMITS.displayName,
        role === 'admin' ? 'Pustakawan Admin' : 'Anggota Pustaka'
      );
      const safeEmail = clampString(
        email ||
          (role === 'admin'
            ? 'admin.lokal@pustakacendekia.or.id'
            : 'anggota.lokal@pustakacendekia.or.id'),
        FIELD_LIMITS.email,
        'anggota.lokal@pustakacendekia.or.id'
      );
      const session: LocalSession = {
        role,
        profile: {
          uid: role === 'admin' ? 'local-admin' : 'local-member',
          displayName,
          email: safeEmail,
          memberNumber: role === 'admin' ? 'PC-2026-ADM1' : 'PC-2026-MBR1',
          institution:
            role === 'admin' ? 'Tim Pustakawan Pustaka Cendekia' : 'Masyarakat Umum',
          preferredCategory: 'Semua',
          status: 'Aktif',
          createdAtLabel: formatFirestoreDate(null),
        },
      };
      setLocalSession(session);
      saveLocalSession(session);
      setActiveModeState(role);
      setAuthError(null);
      setAuthErrorCode(null);
    },
    []
  );

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setAuthErrorCode(null);
    setAuthLoading(true);
    try {
      if (user) {
        await signOut(auth);
      }
      setLocalSession(null);
      saveLocalSession(null);
      setActiveModeState('member');
    } catch {
      setAuthError('Gagal keluar dari akun. Silakan coba lagi.');
    } finally {
      setAuthLoading(false);
    }
  }, [user]);

  const updateMemberProfile = useCallback(
    async (payload: {
      displayName: string;
      institution: string;
      preferredCategory: string;
    }) => {
      if (!memberProfile) return;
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

      // Local preview session updates localStorage without touching Firestore
      if (!user && localSession) {
        const updated: LocalSession = {
          ...localSession,
          profile: {
            ...localSession.profile,
            displayName: cleanName,
            institution: cleanInstitution,
            preferredCategory: cleanCategory,
          },
        };
        setLocalSession(updated);
        saveLocalSession(updated);
        return;
      }

      if (!user) return;
      const uid = user.uid;
      const userPath = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: cleanName,
          institution: cleanInstitution,
          preferredCategory: cleanCategory,
          updatedAt: serverTimestamp(),
        });
        setCloudProfile((prev) =>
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
    [user, localSession, memberProfile]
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
        isSignedIn,
        isCloudSession,
        isLocalSession,
        isAdmin,
        isBootstrapAdmin,
        activeMode,
        setActiveMode,
        authReady,
        authLoading,
        authError,
        authErrorCode,
        clearAuthError: () => {
          setAuthError(null);
          setAuthErrorCode(null);
        },
        signInWithGoogle,
        signInWithGoogleRedirect,
        startLocalSession,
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

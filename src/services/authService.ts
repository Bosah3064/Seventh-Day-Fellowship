import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../config/firebase';
import { isSupabaseConfigured, supabase } from '../config/supabase';
import { createId } from '../data/constants';
import { SAMPLE_USERS } from '../data/sampleData';
import type { AppUser, PosterDesign, UserRole } from '../types';

const DEMO_SESSION_KEY = 'sdf_portal_demo_user_v2';
const LOCAL_ACCOUNTS_KEY = 'sdf_portal_local_accounts_v1';

interface LocalAccountRecord {
  user: AppUser;
  password: string;
}

function readLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LocalAccountRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts: LocalAccountRecord[]): void {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

export interface RegisterResult {
  user: AppUser;
  needsEmailConfirmation: boolean;
}

export interface Permissions {
  canCreatePoster: boolean;
  canEditAnyDesign: boolean;
  canEditDesign: (design: PosterDesign) => boolean;
  canDeleteDesign: (design: PosterDesign) => boolean;
  canManageTemplates: boolean;
  canManageUsers: boolean;
  canManageBranding: boolean;
  canManageMedia: boolean;
  canApproveDesign: boolean;
}

export function getPermissions(user: AppUser | null): Permissions {
  const role: UserRole = user?.role ?? 'VIEWER';
  const uid = user?.uid ?? '';
  const isAdmin = role === 'ADMIN';
  const isMedia = role === 'MEDIA_TEAM';

  return {
    canCreatePoster: isAdmin || isMedia,
    canEditAnyDesign: isAdmin,
    canEditDesign: (design) => isAdmin || (isMedia && design.createdBy === uid),
    canDeleteDesign: (design) => isAdmin || (isMedia && design.createdBy === uid),
    canManageTemplates: isAdmin,
    canManageUsers: isAdmin,
    canManageBranding: isAdmin,
    canManageMedia: isAdmin || isMedia,
    canApproveDesign: isAdmin,
  };
}

export function getStoredDemoUser(): AppUser | null {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppUser;
  } catch {
    return null;
  }
}

export function saveDemoUserSession(user: AppUser | null): void {
  try {
    if (!user) {
      localStorage.removeItem(DEMO_SESSION_KEY);
    } else {
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore
  }
}

export function subscribeAuthSession(
  onUser: (user: AppUser | null) => void,
  allUsers: AppUser[]
): () => void {
  if (isSupabaseConfigured && supabase) {
    const sb = supabase;
    let active = true;
    const resolveSupaUser = async (supaUser: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null) => {
      if (!active) return;
      if (!supaUser) {
        onUser(getStoredDemoUser());
        return;
      }
      const { data } = await sb
        .from('portal_users')
        .select('*')
        .eq('uid', supaUser.id)
        .maybeSingle();

      if (data) {
        onUser({
          uid: String(data.uid),
          email: String(data.email),
          displayName: String(data.display_name),
          role: data.role as UserRole,
          department: data.department ? String(data.department) : undefined,
          active: Boolean(data.active),
          createdAt: String(data.created_at),
        });
        return;
      }
      const existing = allUsers.find((u) => u.uid === supaUser.id);
      const metaRole = supaUser.user_metadata?.role;
      const safeRole: UserRole =
        metaRole === 'MEDIA_TEAM' || metaRole === 'VIEWER' ? metaRole : 'MEDIA_TEAM';
      onUser(
        existing ?? {
          uid: supaUser.id,
          email: supaUser.email ?? '',
          displayName:
            String(supaUser.user_metadata?.display_name ?? supaUser.email ?? 'Fellowship Member'),
          department: supaUser.user_metadata?.department
            ? String(supaUser.user_metadata.department)
            : undefined,
          role: safeRole,
          active: true,
          createdAt: new Date().toISOString(),
        }
      );
    };

    sb.auth.getSession().then(({ data }) => {
      resolveSupaUser(data.session?.user ?? null);
    });

    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      resolveSupaUser(session?.user ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }

  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        onUser(getStoredDemoUser());
        return;
      }
      if (db) {
        try {
          const snap = await getDoc(doc(db, 'users', fbUser.uid));
          if (snap.exists()) {
            onUser(snap.data() as AppUser);
            return;
          }
        } catch {
          // fallback below
        }
      }
      const existing = allUsers.find((u) => u.uid === fbUser.uid);
      onUser(
        existing ?? {
          uid: fbUser.uid,
          email: fbUser.email ?? '',
          displayName: fbUser.displayName ?? fbUser.email ?? 'Fellowship Member',
          role: 'VIEWER',
          active: true,
          createdAt: new Date().toISOString(),
        }
      );
    });
  }

  onUser(getStoredDemoUser());
  return () => {};
}

export async function loginWithEmail(
  email: string,
  password: string,
  allUsers: AppUser[]
): Promise<AppUser> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Unable to sign in with Supabase.');

    const { data: profile } = await supabase
      .from('portal_users')
      .select('*')
      .eq('uid', data.user.id)
      .maybeSingle();

    if (profile) {
      return {
        uid: String(profile.uid),
        email: String(profile.email),
        displayName: String(profile.display_name),
        role: profile.role as UserRole,
        department: profile.department ? String(profile.department) : undefined,
        active: Boolean(profile.active),
        createdAt: String(profile.created_at),
      };
    }

    const metaRole = data.user.user_metadata?.role;
    const safeRole: UserRole =
      metaRole === 'MEDIA_TEAM' || metaRole === 'VIEWER' ? metaRole : 'MEDIA_TEAM';
    return {
      uid: data.user.id,
      email: data.user.email ?? email,
      displayName: String(
        data.user.user_metadata?.display_name ?? data.user.email ?? 'Fellowship Member'
      ),
      department: data.user.user_metadata?.department
        ? String(data.user.user_metadata.department)
        : undefined,
      role: safeRole,
      active: true,
      createdAt: new Date().toISOString(),
    };
  }

  if (isFirebaseConfigured && auth) {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (db) {
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      if (snap.exists()) {
        return snap.data() as AppUser;
      }
    }
    return {
      uid: cred.user.uid,
      email: cred.user.email ?? email,
      displayName: cred.user.displayName ?? 'Fellowship Member',
      role: 'MEDIA_TEAM',
      active: true,
      createdAt: new Date().toISOString(),
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const localAcc = readLocalAccounts().find(
    (a) => a.user.email.toLowerCase() === normalizedEmail
  );
  if (localAcc) {
    if (localAcc.password && localAcc.password !== password) {
      throw new Error('Incorrect password for this account.');
    }
    const logged = { ...localAcc.user, lastLoginAt: new Date().toISOString() };
    saveDemoUserSession(logged);
    return logged;
  }

  const matched = allUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!matched && !normalizedEmail) {
    throw new Error('Please enter a valid email address.');
  }
  const chosen = matched ?? SAMPLE_USERS[0];
  saveDemoUserSession(chosen);
  return chosen;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string,
  options?: { department?: string; role?: UserRole }
): Promise<RegisterResult> {
  const cleanEmail = email.trim();
  const cleanName = displayName.trim();
  const cleanDept = options?.department?.trim() || 'Media & Communications';
  const chosenRole: UserRole =
    options?.role === 'VIEWER' || options?.role === 'MEDIA_TEAM'
      ? options.role
      : 'MEDIA_TEAM';

  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          display_name: cleanName,
          department: cleanDept,
          role: chosenRole,
        },
      },
    });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Account creation failed.');

    const newUser: AppUser = {
      uid: data.user.id,
      email: data.user.email ?? cleanEmail,
      displayName: cleanName,
      department: cleanDept,
      role: chosenRole,
      active: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    try {
      await supabase.from('portal_users').upsert({
        uid: newUser.uid,
        email: newUser.email,
        display_name: newUser.displayName,
        department: newUser.department,
        role: newUser.role,
        active: true,
        created_at: newUser.createdAt,
      });
    } catch {
      // ignore if portal_users table hasn't been created yet
    }

    const needsConfirmation = !data.session;
    if (!needsConfirmation) {
      saveDemoUserSession(newUser);
    }
    return { user: newUser, needsEmailConfirmation: needsConfirmation };
  }

  if (isFirebaseConfigured && auth) {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: cleanName });

    const newUser: AppUser = {
      uid: cred.user.uid,
      email: cred.user.email ?? cleanEmail,
      displayName: cleanName,
      department: cleanDept,
      role: chosenRole,
      active: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    if (db) {
      await setDoc(doc(db, 'users', newUser.uid), newUser);
    }
    return { user: newUser, needsEmailConfirmation: false };
  }

  // Local / Demo Account Registration (works offline & persists in browser)
  const existingAccounts = readLocalAccounts();
  if (
    existingAccounts.some(
      (a) => a.user.email.toLowerCase() === cleanEmail.toLowerCase()
    )
  ) {
    throw new Error('An account with this email already exists. Please Sign In.');
  }

  const localUser: AppUser = {
    uid: createId('usr'),
    email: cleanEmail,
    displayName: cleanName,
    department: cleanDept,
    role: chosenRole,
    active: true,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };

  writeLocalAccounts([...existingAccounts, { user: localUser, password }]);
  saveDemoUserSession(localUser);
  return { user: localUser, needsEmailConfirmation: false };
}

export async function requestPasswordReset(email: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    if (error) throw new Error(error.message);
    return;
  }
  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email.trim());
    return;
  }
  throw new Error('Password reset emails require Supabase or Firebase Auth configuration.');
}

export async function logoutSession(): Promise<void> {
  saveDemoUserSession(null);
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
  }
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
}

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export interface User {
  identifier: string;
  isNew: boolean;
  firstName?: string;
  lastName?: string;
  username?: string;
  photo?: string;
}

interface AuthValue {
  user: User | null;
  signIn: (identifier: string, isNew: boolean) => void;
  updateProfile: (patch: Partial<User>) => void;
  signOut: () => void;
}

const Ctx = createContext<AuthValue | null>(null);
const KEY = 'creators.user';

function read(): User | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(read);
  useEffect(() => {
    try {
      if (user) localStorage.setItem(KEY, JSON.stringify(user));
      else localStorage.removeItem(KEY);
    } catch {
      /* storage unavailable */
    }
  }, [user]);
  const value: AuthValue = {
    user,
    signIn: (identifier, isNew) => setUser({ identifier, isNew }),
    updateProfile: (patch) => setUser((u) => (u ? { ...u, ...patch } : u)),
    signOut: () => setUser(null),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}

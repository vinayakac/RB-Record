import { createContext, useContext, useEffect, useState, ReactNode, useRef } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { Profile } from './types';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  profile: null,
  loading: true,
  signOut: async () => ({ error: null }),
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    let mounted = true;
    let lastUserId: string | null = null;

    const finishLoading = () => {
      if (mounted) setLoading(false);
    };

    const safetyTimer = setTimeout(() => {
      if (mounted) {
        setLoading(false);
      }
    }, 3000);

    supabase.auth.getSession()
      .then(async ({ data: { session: s }, error }) => {
        if (error) {
          await supabase.auth.signOut({ scope: 'local' });
          if (mounted) {
            setSession(null);
            setUser(null);
            setProfile(null);
            finishLoading();
          }
          return;
        }
        if (!mounted) return;
        setSession(s);
        setUser(s?.user ?? null);
        lastUserId = s?.user?.id ?? null;
        if (s?.user) {
          (async () => {
            try {
              const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('user_id', s.user.id)
                .maybeSingle();
              if (!mounted) return;
              setProfile(data as Profile | null);
            } catch {
              // profile fetch failed
            } finally {
              finishLoading();
            }
          })();
        } else {
          finishLoading();
        }
      })
      .catch(async () => {
        await supabase.auth.signOut({ scope: 'local' });
        if (mounted) {
          setSession(null);
          setUser(null);
          setProfile(null);
          finishLoading();
        }
      });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, s) => {
      if (!mounted) return;
      const newUserId = s?.user?.id ?? null;
      if (event === 'TOKEN_REFRESHED' && newUserId === lastUserId) return;
      lastUserId = newUserId;

      setSession(s);
      setUser(s?.user ?? null);

      if (s?.user) {
        (async () => {
          try {
            const { data } = await supabase
              .from('profiles')
              .select('*')
              .eq('user_id', s.user.id)
              .maybeSingle();
            if (!mounted) return;
            setProfile(data as Profile | null);
          } catch {
            // profile fetch failed
          } finally {
            finishLoading();
          }
        })();
      } else {
        setProfile(null);
        finishLoading();
      }
    });

    return () => {
      mounted = false;
      clearTimeout(safetyTimer);
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async (): Promise<{ error: string | null }> => {
    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch {
      // Local state is still cleared so the user is not trapped in the account.
    }
    setProfile(null);
    setSession(null);
    setUser(null);
    return { error: null };
  };

  const refreshProfile = async () => {
    if (user) {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();
        setProfile(data as Profile | null);
      } catch {}
    }
  };

  return (
    <AuthContext.Provider value={{ session, user, profile, loading, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../../../../lib/supabase';
import { Profile } from '../../../types/db';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    // Safety timeout - ensure we don't stay in loading state forever
    const timeout = setTimeout(() => {
      if (mounted) {
        console.warn('Auth loading timeout - forcing loading to false');
        setLoading(false);
      }
    }, 10000); // 10 second timeout
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!mounted) return;
      
      clearTimeout(timeout);
      
      if (error) {
        console.error('Error getting session:', error);
        setLoading(false);
        return;
      }
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id).finally(() => {
          clearTimeout(timeout);
        });
      } else {
        setLoading(false);
      }
    }).catch((err) => {
      if (!mounted) return;
      clearTimeout(timeout);
      console.error('Error in getSession:', err);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await loadProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, []);

  async function loadProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      // PGRST116 means "no rows returned" which is fine with maybeSingle
      // 401 means unauthorized - this shouldn't happen if user is authenticated
      // but we'll handle it gracefully
      if (error) {
        // If it's a "no rows" error, that's fine - profile might not exist yet
        if (error.code === 'PGRST116') {
          setProfile(null);
          setLoading(false);
          return;
        }
        
        // For 401 errors, the user might not be properly authenticated
        // Log it but don't block the app
        console.error('Error loading profile:', error);
        setProfile(null);
        setLoading(false);
        return;
      }
      
      setProfile(data ?? null);
    } catch (error) {
      console.error('Error loading profile:', error);
      // Ensure we always set loading to false, even on unexpected errors
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }

  async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }

  async function signUp(email: string, password: string, displayName?: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName || null,
        },
      },
    });
    
    if (error) {
      console.error('Signup error:', error);
      throw error;
    }

    // Create profile - use a trigger or handle separately if email confirmation is required
    // If email confirmation is enabled, user might not be immediately available
    if (data.user) {
      try {
        const { error: profileError } = await supabase.from('profiles').insert({
          id: data.user.id,
          display_name: displayName || null,
          settings_json: {
            maxNewPerDay: 15,
            maxReviewsPerDay: 100,
          },
        });
        
        if (profileError) {
          console.error('Profile creation error:', profileError);
          // Don't throw here - user is created, profile can be created later via trigger
        }
      } catch (profileErr) {
        console.error('Profile creation failed:', profileErr);
        // Continue anyway - profile might be created via database trigger
      }
    }

    return data;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  return {
    user,
    session,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
  };
}



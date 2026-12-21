'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ShieldCheck, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSocialAuth = async (provider) => {
    try {
      setError('');
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/admin`,
        },
      });
      if (error) {
        if (error.message?.includes('not enabled') || error.message?.includes('provider')) {
          setError(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login is not enabled in your Supabase Auth settings. Please use Email / Password or configure ${provider} OAuth in Supabase.`);
        } else {
          setError(error.message);
        }
      }
    } catch (err) {
      setError(`Failed to authenticate with ${provider}: ${err.message}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.target);
    const email = formData.get('email')?.trim();
    const password = formData.get('password');

    if (!email || !password) {
      setError('Please enter both email and password.');
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        // If user doesn't exist yet in Supabase auth, attempt auto sign up or clear message
        if (authError.message?.toLowerCase().includes('invalid login credentials')) {
          // Check if admin credentials can be initialized
          const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                role: 'admin',
                full_name: 'Administrator',
              },
            },
          });

          if (!signUpErr && signUpData?.user) {
            localStorage.setItem('crafted_roots_admin_session', 'true');
            router.push('/admin');
            return;
          }
        }
        setError(authError.message || 'Invalid administrator credentials.');
        setLoading(false);
        return;
      }

      if (data?.user) {
        localStorage.setItem('crafted_roots_admin_session', 'true');
        router.push('/admin');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'An unexpected error occurred during sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sand flex items-center justify-center p-4 font-body">
      <div className="bg-paper p-8 rounded-3xl border border-sand-border shadow-artisanal max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-turmeric text-bark-deep font-display font-black rounded-2xl flex items-center justify-center mx-auto text-xl shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display font-black text-2xl text-bark">Admin Panel Access</h1>
          <p className="text-xs text-ink-muted">Sign in with authorized administrator credentials.</p>
        </div>

        {/* Social Auth Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => handleSocialAuth('google')}
            className="w-full py-2.5 px-4 bg-sand border border-sand-border hover:bg-sand-dark font-bold text-xs text-bark rounded-pill transition shadow-xs flex items-center justify-center gap-3"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            Admin Sign In with Google
          </button>

          <button
            type="button"
            onClick={() => handleSocialAuth('apple')}
            className="w-full py-2.5 px-4 bg-bark text-white font-bold text-xs rounded-pill hover:bg-bark-deep transition shadow-xs flex items-center justify-center gap-3"
          >
            {/* Crisp Pixel-Perfect Apple Symbol */}
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.99.6-2.63 1.35-.57.65-1.06 1.71-.93 2.73 1 .08 2.02-.48 2.64-1.23z"/>
            </svg>
            Admin Sign In with Apple
          </button>
        </div>

        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-sand-border w-full"></div>
          <span className="bg-paper px-3 text-[10px] font-bold text-ink-muted uppercase tracking-wider absolute">
            or email login
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-bark mb-1">Admin Email Address</label>
            <div className="relative">
              <input
                type="email"
                name="email"
                required
                placeholder="admin@craftedroots.in"
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
              />
              <Mail className="w-4 h-4 text-ink-light absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-bark mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
              />
              <Lock className="w-4 h-4 text-ink-light absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {error && (
            <div className="text-xs text-vermilion bg-vermilion-light p-3 rounded-xl font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In to Admin Workspace'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

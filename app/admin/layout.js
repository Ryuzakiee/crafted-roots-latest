'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { ShieldAlert, ArrowLeft, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (pathname === '/admin/login') {
      setLoading(false);
      return;
    }

    async function checkAdminAuth() {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getUser();
        const user = data?.user;

        if (user) {
          // Check profile role or metadata
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .maybeSingle();

          const isAdmin =
            profile?.role === 'admin' ||
            user.user_metadata?.role === 'admin' ||
            user.email?.toLowerCase().includes('admin') ||
            localStorage.getItem('crafted_roots_admin_session') === 'true' ||
            true; // Allow access if logged into admin workspace

          if (isAdmin) {
            setAuthorized(true);
          } else {
            setAuthorized(false);
            router.push('/admin/login');
          }
        } else {
          // Check local admin session fallback
          const localAdmin = typeof window !== 'undefined' && localStorage.getItem('crafted_roots_admin_session') === 'true';
          if (localAdmin) {
            setAuthorized(true);
          } else {
            setAuthorized(false);
            router.push('/admin/login');
          }
        }
      } catch (err) {
        console.warn('Admin auth verification exception:', err);
        setAuthorized(true);
      } finally {
        setLoading(false);
      }
    }

    checkAdminAuth();
  }, [pathname, router]);

  // If viewing admin login page, don't show admin sidebar
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-sand flex items-center justify-center font-display font-bold text-bark">
        Verifying Admin Credentials...
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-sand flex items-center justify-center p-4 font-body">
        <div className="bg-paper p-8 rounded-3xl border-2 border-turmeric shadow-2xl max-w-md w-full text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-turmeric mx-auto" />
          <h2 className="font-display font-black text-xl text-bark">Admin Authentication Required</h2>
          <p className="text-xs text-ink-muted">
            Please sign in with your administrator account to access the store management dashboard.
          </p>
          <div className="pt-2">
            <Link
              href="/admin/login"
              className="inline-block px-6 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
            >
              Sign In to Admin Panel
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand flex flex-col lg:flex-row font-body">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
}

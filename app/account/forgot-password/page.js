'use client';

import { useState } from 'react';
import Link from 'next/link';
import { resetPasswordAction } from '@/lib/actions/auth';
import { Mail, ArrowRight, KeyRound, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    const formData = new FormData(e.target);
    const res = await resetPasswordAction(formData);

    setLoading(false);
    if (res?.error) {
      setError(res.error);
    } else {
      setMessage(res?.message || 'Password reset link sent! Check your inbox.');
    }
  };

  return (
    <div className="py-16 bg-sand min-h-screen flex items-center justify-center p-4">
      <div className="bg-paper p-8 rounded-3xl border border-sand-border shadow-artisanal max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-turmeric text-bark-deep font-display font-black rounded-2xl flex items-center justify-center mx-auto text-xl shadow-sm">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="font-display font-black text-2xl text-bark">Reset Password</h1>
          <p className="text-xs text-ink-muted">Enter your registered email to receive a password reset link.</p>
        </div>

        {message ? (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl space-y-3 text-center">
            <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="text-xs font-bold">{message}</p>
            <Link
              href="/account/login"
              className="inline-block px-5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-pill hover:bg-emerald-700 transition"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Registered Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="namaste@example.com"
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                />
                <Mail className="w-4 h-4 text-ink-light absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {error && (
              <p className="text-xs text-vermilion bg-vermilion-light p-2.5 rounded-xl font-semibold">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="text-center text-xs text-ink-muted space-y-2 pt-2 border-t border-sand-border">
          <p>
            Remembered your password?{' '}
            <Link href="/account/login" className="text-turmeric-dark font-bold hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import {useState, type FormEvent} from 'react';
import {AlertCircle, ArrowLeft, Lock} from 'lucide-react';
import {getSupabaseConfigMessage, isSupabaseConfigured} from '../../lib/supabase';
import {signInAdmin} from '../../services/contentService';
import type {AdminUser} from '../../types/content';

interface AdminLoginProps {
  onSuccess: (admin: AdminUser) => void;
  onBackToSite: () => void;
}

export function AdminLogin({onSuccess, onBackToSite}: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!isSupabaseConfigured) {
      setError(getSupabaseConfigMessage());
      return;
    }

    setSubmitting(true);
    try {
      const admin = await signInAdmin(email, password);
      onSuccess(admin);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please verify your admin credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-6 py-12 text-[#F4F1EA]">
      <div className="w-full max-w-md border border-white/10 bg-[#111114] p-8 sm:p-10">
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#A8A49C] transition-colors hover:text-[#C8A24A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Website</span>
          </button>
          <Lock className="h-4 w-4 text-[#C8A24A]" />
        </div>

        <h1 className="font-display text-3xl font-semibold text-[#F4F1EA]">
          Happy Royal Admin
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#A8A49C]">
          Sign in with your authorized administrator account to manage website content, leadership profiles, team members, and enquiries.
        </p>

        {!isSupabaseConfigured && (
          <div className="mt-6 border border-[#C8A24A]/40 bg-[#C8A24A]/10 p-4 text-xs leading-relaxed text-[#F2E3BE]">
            <p className="font-semibold text-[#DFBE6F]">Supabase Setup Required</p>
            <p className="mt-1.5">{getSupabaseConfigMessage()}</p>
            <p className="mt-2 text-[#E3D7BA]">
              Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code> in{' '}
              <code className="font-mono">.env.local</code> (local) and Vercel Project Settings (production), run{' '}
              <code className="font-mono">supabase/schema.sql</code> in the Supabase SQL Editor, and add your auth user to{' '}
              <code className="font-mono">public.admin_users</code>.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-2 block text-xs font-medium text-[#CFCAC0]"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@happyroyal.com"
              className="min-h-[44px] w-full border border-white/15 bg-[#0B0B0E] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-2 block text-xs font-medium text-[#CFCAC0]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="min-h-[44px] w-full border border-white/15 bg-[#0B0B0E] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 border border-red-400/35 bg-red-950/30 px-4 py-3 text-xs leading-relaxed text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center bg-[#C8A24A] px-6 py-3 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#DFBE6F] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

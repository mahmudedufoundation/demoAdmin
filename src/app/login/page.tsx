'use client';

import { useActionState } from 'react';
import { loginAdmin } from './actions';
import { ShieldCheck, Mail, Lock, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAdmin, null);

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 px-4">
      <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-emerald-300"></div>
        <div className="p-8">
          <div className="flex flex-col items-center mb-8 text-center mt-2">
            <div className="mx-auto mb-6 flex justify-center">
              <img 
                src="/logo.png" 
                alt="Mahmud Foundation Control Panel" 
                className="h-20 w-auto object-contain brightness-0 invert opacity-90" 
              />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Admin Gateway</h1>
            <p className="text-neutral-400 text-sm mt-2">Sign in to the Mahmud Foundation secured admin portal.</p>
          </div>

          <form action={formAction} className="space-y-5">
            {state?.error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400 font-medium text-center">
                {state.error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-1.5">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-neutral-500" />
                </div>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="admin@mahmudfoundation.org"
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-neutral-500" />
                </div>
                <input
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center mt-4"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Authenticating...
                </>
              ) : (
                'Secure Sign In'
              )}
            </button>
          </form>
          
          <div className="mt-8 pt-6 border-t border-neutral-800 text-center">
             <p className="text-xs text-neutral-500 font-medium">Protected by Custom Authentication &bull; Super Admin Managed</p>
          </div>
        </div>
      </div>
    </div>
  );
}

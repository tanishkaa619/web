import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Mail, Heart, Sparkles, ArrowLeft, KeyRound, AlertCircle } from 'lucide-react';
import { api } from '../../api';
import { User } from '../../types';

interface AdminLoginProps {
  onSuccess: (user: User) => void;
  onBackToPublic: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onBackToPublic }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await api.login(email, password);
      onSuccess(res.user);
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@love.story');
    setPassword('loveisintheair123');
    setError(null);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <button
          onClick={onBackToPublic}
          className="flex items-center gap-2 text-xs font-semibold text-rose-300 hover:text-rose-100 mb-6 bg-[#1f0d23]/80 px-3.5 py-1.5 rounded-full border border-rose-500/30 hover:border-rose-400 transition-colors w-fit cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Story Gift</span>
        </button>

        <div className="glass-card rounded-3xl p-8 shadow-2xl shadow-black/80 border border-rose-500/30 relative overflow-hidden bg-[#180b1c]/95">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-rose-950/80 border border-rose-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3 text-rose-400 shadow-inner">
              <Lock className="w-7 h-7" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-rose-100">
              Admin Love Studio 🎀
            </h1>
            <p className="text-xs font-sans text-rose-300/70 mt-1">
              Sign in to add memories, edit chapters & write love notes
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 rounded-2xl bg-red-950/80 border border-red-500/40 text-red-300 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-rose-300/80 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-400/70" />
                <input
                  id="admin-email-input"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@love.story"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-[#120614] border border-rose-500/30 rounded-2xl text-sm font-sans text-rose-100 placeholder-rose-400/40 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-rose-300/80 mb-1.5">
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-400/70" />
                <input
                  id="admin-password-input"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-[#120614] border border-rose-500/30 rounded-2xl text-sm font-sans text-rose-100 placeholder-rose-400/40 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-400 transition-all"
                />
              </div>
            </div>

            <button
              id="admin-login-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-500 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-sans font-semibold text-sm shadow-lg shadow-rose-950 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-70 border border-rose-400/30"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Unlocking Studio...</span>
                </>
              ) : (
                <>
                  <span>Enter Admin Dashboard</span>
                  <Sparkles className="w-4 h-4 text-rose-200" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Helper */}
          <div className="mt-6 pt-5 border-t border-rose-500/20 text-center">
            <p className="text-xs text-rose-300/70 mb-2">
              Default demo admin credentials:
            </p>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-xs font-semibold text-rose-300 hover:text-rose-100 bg-[#250f28] hover:bg-[#331538] px-3.5 py-1.5 rounded-full border border-rose-500/30 transition-colors cursor-pointer"
            >
              Fill Demo Login (admin@love.story / loveisintheair123)
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

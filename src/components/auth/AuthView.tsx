import type * as React from 'react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User as UserIcon,
  UserPlus,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  loginWithEmail,
  registerWithEmail,
  requestPasswordReset,
} from '../../services/authService';
import type { UserRole } from '../../types';
import { BrandLogo } from '../common/UI';

export const AuthView: React.FC = () => {
  const {
    churchSettings,
    backendMode,
    setAuthenticatedUser,
    saveUser,
    users,
    notify,
  } = usePortal();

  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [department, setDepartment] = useState('Media & Communications');
  const [accountRole, setAccountRole] = useState<UserRole>('MEDIA_TEAM');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const loggedUser = await loginWithEmail(email, password, users);
        setAuthenticatedUser(loggedUser);
        notify({
          type: 'success',
          title: 'Welcome back',
          description: `Signed in as ${loggedUser.displayName}`,
        });
      } else if (mode === 'register') {
        if (displayName.trim().length < 2) {
          throw new Error('Please enter your full name.');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const { user: registered, needsEmailConfirmation } = await registerWithEmail(
          email,
          password,
          displayName,
          { department, role: accountRole }
        );
        await saveUser(registered);
        if (needsEmailConfirmation) {
          setInfoMessage(
            `Account created for ${registered.email}! Please check your email inbox and click the confirmation link, then sign in.`
          );
          setMode('login');
          setPassword('');
          setConfirmPassword('');
          notify({
            type: 'info',
            title: 'Verify your email',
            description: 'Account created! Confirm your email address to sign in.',
          });
        } else {
          setAuthenticatedUser(registered);
          notify({
            type: 'success',
            title: 'Account created & signed in',
            description: `Welcome, ${registered.displayName} (${registered.role.replace('_', ' ')}).`,
          });
        }
      } else {
        await requestPasswordReset(email);
        setInfoMessage('Password reset instructions sent to your email.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EAF3FF] via-white to-[#DCEAFF] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl shadow-2xl border border-[#C5CEDB] overflow-hidden">
        {/* Left Brand Showcase */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#0754C8] via-[#071B57] to-[#06133D] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#F4C542]/10 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-3.5">
              <BrandLogo
                logoUrl={churchSettings.officialLogoUrl}
                churchName={churchSettings.churchName}
                size="lg"
              />
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#F4C542] font-bold">
                  {churchSettings.tagline}
                </p>
                <h1 className="text-xl font-bold tracking-tight">
                  {churchSettings.churchName}
                </h1>
              </div>
            </div>

            <div className="mt-10">
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                Design &amp; Media Management Portal
              </h2>
              <p className="mt-3 text-sm text-[#EAF3FF]/85 leading-relaxed">
                Craft TikTok Live &amp; WhatsApp Status Sabbath Programmes, Mission Readings,
                Mentorship flyers, Week of Prayer cards, and Vote of Thanks tributes with
                customizable fields.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              {[
                '15 distinct templates & rich color palettes',
                'Add unlimited custom fields on every poster & form',
                'TikTok Live (@SeventhDayFellowship) & WhatsApp 9:16 ready',
                'Supabase Auth, Storage & PostgreSQL sync',
              ].map((feat) => (
                <div key={feat} className="flex items-center gap-2.5 text-xs text-[#EAF3FF]">
                  <CheckCircle2 className="w-4 h-4 text-[#F4C542] shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-10 pt-5 border-t border-white/15 flex items-center justify-between text-xs text-[#C5CEDB]">
            <span>{churchSettings.primaryPlatform}</span>
          </div>
        </div>

        {/* Right Sign-in & Quick Role Access */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-2xl font-bold text-[#06133D]">
                {mode === 'login'
                  ? 'Sign in to Portal'
                  : mode === 'register'
                    ? 'Create Team Account'
                    : 'Reset Password'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {backendMode === 'supabase'
                  ? 'Connected to Supabase Auth & Storage (gjqfkoqoxkxzxuizgett)'
                  : backendMode === 'firebase'
                    ? 'Connected to Firebase Authentication & Firestore'
                    : 'Local Demo Mode active'}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${backendMode !== 'demo'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-[#EAF3FF] text-[#0754C8] border-[#C5CEDB]'
                }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${backendMode !== 'demo' ? 'bg-emerald-500' : 'bg-[#0754C8]'
                  }`}
              />
              {backendMode === 'supabase'
                ? 'Supabase Live'
                : backendMode === 'firebase'
                  ? 'Firebase Live'
                  : 'Demo Mode'}
            </span>
          </div>

          {/* Prominent Sign In / Create Account Mode Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#EAF3FF] border border-[#C5CEDB] mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition ${mode === 'login'
                ? 'bg-[#0754C8] text-white shadow-xs'
                : 'text-[#071B57] hover:bg-white/70'
                }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${mode === 'register'
                ? 'bg-[#0754C8] text-white shadow-xs'
                : 'text-[#071B57] hover:bg-white/70'
                }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#071B57] mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g., Pastor Washington"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#C5CEDB] text-sm focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#071B57] mb-1.5">
                      Ministry / Department
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Media & Communications"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5CEDB] text-xs focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#071B57] mb-1.5">
                      Account Access Role
                    </label>
                    <select
                      value={accountRole}
                      onChange={(e) => setAccountRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#C5CEDB] text-xs font-semibold text-[#071B57] bg-white focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
                    >
                      <option value="MEDIA_TEAM">Media Team (Create &amp; Edit Posters)</option>
                      <option value="VIEWER">Viewer (View &amp; Download Only)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#071B57] mb-1.5">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@seventhdayfellowship.org"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#C5CEDB] text-sm focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
                />
              </div>
            </div>

            {mode !== 'reset' && (
              <div className={mode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : ''}>
                <div>
                  <label className="block text-xs font-semibold text-[#071B57] mb-1.5">
                    Password {mode === 'register' ? '(min 6 chars) *' : ''}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={mode === 'register' ? 6 : undefined}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#C5CEDB] text-sm focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0754C8]"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#071B57] mb-1.5">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#C5CEDB] text-sm focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-sm font-semibold flex items-center justify-center gap-2 transition shadow-md disabled:opacity-60"
            >
              <span>
                {loading
                  ? 'Processing...'
                  : mode === 'login'
                    ? 'Sign In'
                    : mode === 'register'
                      ? 'Create Account'
                      : 'Send Reset Email'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            {mode === 'login' ? (
              <>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-semibold text-[#0754C8] hover:underline"
                >
                  Need an account? Register
                </button>
                <button
                  type="button"
                  onClick={() => setMode('reset')}
                  className="text-slate-500 hover:text-[#071B57]"
                >
                  Forgot password?
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="font-semibold text-[#0754C8] hover:underline"
              >
                Back to Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

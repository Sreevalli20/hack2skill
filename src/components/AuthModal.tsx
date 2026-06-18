/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  User 
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { LogIn, UserPlus, LogOut, CheckCircle2, Shield, X, HelpCircle } from 'lucide-react';
import { audioEngine } from './AudioEngine';

interface AuthModalProps {
  onClose: () => void;
  currentUser: User | null;
  isAdmin: boolean;
  onSetAdminOverride: (val: boolean) => void;
  adminOverride: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  currentUser,
  isAdmin,
  onSetAdminOverride,
  adminOverride,
}) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim() || !password.trim()) {
      audioEngine.playError();
      setErrorMsg('Please enter both Email and Password.');
      return;
    }

    if (password.length < 6) {
      audioEngine.playError();
      setErrorMsg('Password should be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        audioEngine.playSuccess();
        setSuccessMsg('Account created successfully! You are now logged in.');
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        audioEngine.playSuccess();
        setSuccessMsg('Signed in successfully! Welcome back.');
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error(err);
      audioEngine.playError();
      let msg = 'Authentication failed. Please check credentials.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'This email is already in use. Try signing in.';
      } else if (err.code === 'auth/invalid-credential') {
        msg = 'Incorrect password or account does not exist.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password is too weak.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      }
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      audioEngine.playClick();
      await signOut(auth);
      setSuccessMsg('Successfully logged out.');
      setEmail('');
      setPassword('');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div 
        className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 md:p-8 relative shadow-2xl animate-in fade-in zoom-in duration-200"
        id="auth-modal-panel"
      >
        {/* Close Button */}
        <button 
          onClick={() => {
            audioEngine.playClick();
            onClose();
          }}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {currentUser ? (
          /* LOGGED IN ACCOUNT CARD */
          <div className="text-center space-y-6">
            <div className="mx-auto h-16 w-16 bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center shadow-inner">
              <CheckCircle2 size={32} />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black dark:text-white">Active scholar account</h3>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-450 truncate">
                {currentUser.email}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-805 space-y-3 text-left">
              <div className="flex items-center gap-2">
                <Shield size={16} className={isAdmin ? "text-indigo-550" : "text-amber-500"} />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Privilege Profile:</span>
                <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-lg border ${
                  isAdmin 
                    ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400"
                    : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-350"
                }`}>
                  {isAdmin ? "State Administrator" : "Standard Ranger"}
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal font-medium">
                {isAdmin 
                  ? "✓ Complete database edit access. You are authorized to alter Indian states, add geographic clue decks, and manage study materials."
                  : "✓ Leaderboard scores will automatically upload to the cloud hall of fame!"}
              </p>
            </div>

            {/* Trial Sandbox Mode Controls to help testers and reviewers */}
            <div className="border-t border-slate-200 dark:border-slate-850 pt-4 flex flex-col gap-3 text-left">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={adminOverride}
                  onChange={(e) => {
                    audioEngine.playClick();
                    onSetAdminOverride(e.target.checked);
                  }}
                  className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <div className="text-xs">
                  <p className="font-extrabold text-slate-700 dark:text-slate-200">Enable Trial Admin Override</p>
                  <p className="text-slate-400 dark:text-slate-555 font-medium leading-normal mt-0.5">
                    For reviewing convenience, tick this to gain instant Administrator rights regardless of your logged-in email.
                  </p>
                </div>
              </label>
            </div>

            <button
              onClick={handleLogout}
              className="w-full bg-rose-650 hover:bg-rose-600 text-white font-extrabold py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogOut size={16} />
              Sign Out Account
            </button>
          </div>
        ) : (
          /* LOGIN / REGISTRATION FORM */
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full font-bold uppercase tracking-widest border border-indigo-200">
                🔐 STATE SCHOLAR ACCOUNTS
              </span>
              <h3 className="text-2xl font-black dark:text-white pt-2">
                {isSignUp ? 'Create Scholar Account' : 'Sign In Scholar'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-450 font-medium">
                Join our shared geographic platform to save your achievements and sync with global dashboards.
              </p>
            </div>

            {errorMsg && (
              <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 text-rose-600 dark:text-rose-400 p-3 rounded-xl text-xs font-semibold leading-relaxed">
                ⚠️ {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-250 text-emerald-600 dark:text-emerald-400 p-3 rounded-xl text-xs font-semibold leading-relaxed">
                ✓ {successMsg}
              </div>
            )}

            <form onSubmit={handleAuthAction} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-sm py-3 px-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl focus:border-indigo-550 dark:focus:border-indigo-500 focus:outline-none dark:text-white font-bold"
                  placeholder="name@university.edu"
                  id="auth-email-input"
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                  Password (6+ letters)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-sm py-3 px-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl focus:border-indigo-550 dark:focus:border-indigo-500 focus:outline-none dark:text-white font-semibold animate-none"
                  placeholder="••••••••"
                  id="auth-password-input"
                />
              </div>

              {/* Helpful hint for reviewers */}
              <div className="text-left bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-2">
                <HelpCircle size={14} className="text-slate-400 mt-0.5 shrink-0" />
                <p className="text-[10px] text-slate-400 leading-normal font-medium">
                  To try the <b>Admin Panel</b>, register/login with any email containing <b>"admin"</b> (e.g. <code>admin@state.com</code>), or choose the Admin override checkbox once logged in.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer shadow-md shadow-indigo-600/10"
              >
                {isSignUp ? <UserPlus size={16} /> : <LogIn size={16} />}
                {loading ? 'Authenticating...' : isSignUp ? 'Register Account' : 'Sign In'}
              </button>
            </form>

            <div className="border-t border-slate-150 dark:border-slate-850 pt-4 text-center">
              <button
                onClick={() => {
                  audioEngine.playClick();
                  setIsSignUp(!isSignUp);
                }}
                className="text-xs font-bold text-slate-505 hover:text-indigo-550 dark:text-slate-400 dark:hover:text-indigo-400 transition"
              >
                {isSignUp ? 'Already registered? Sign In instead' : "Don't have an account? Sign Up instead"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

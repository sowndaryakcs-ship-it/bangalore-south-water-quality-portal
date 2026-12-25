import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useFirebasePortal } from '../context/FirebasePortalContext';
import { useLanguage } from '../i18n/LanguageContext';

export type AuthPortalMode = 'citizen' | 'admin';

interface EmailPasswordAuthPanelProps {
  mode: AuthPortalMode;
  compact?: boolean;
}

export const EmailPasswordAuthPanel: React.FC<EmailPasswordAuthPanelProps> = ({
  mode,
  compact = false,
}) => {
  const { lang } = useLanguage();
  const kn = lang === 'kn';
  const {
    authBusy,
    authError,
    authNotice,
    clearAuthFeedback,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    sendPasswordReset,
    verifyResetCodeInBrowser,
    confirmResetPasswordInBrowser,
    browserAuthSettings,
    updateBrowserAuthSettings,
  } = useFirebasePortal();

  const [showEmailPassword, setShowEmailPassword] = useState(false);
  const [authView, setAuthView] = useState<'auth' | 'forgot'>('auth');
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(() =>
    browserAuthSettings.rememberEmailInBrowser ? browserAuthSettings.rememberedEmail : ''
  );
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showPasteReset, setShowPasteReset] = useState(false);
  const [resetLinkOrCode, setResetLinkOrCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetSuccessMsg, setResetSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (
      browserAuthSettings.rememberEmailInBrowser &&
      browserAuthSettings.rememberedEmail &&
      !email
    ) {
      setEmail(browserAuthSettings.rememberedEmail);
    }
  }, [
    browserAuthSettings.rememberEmailInBrowser,
    browserAuthSettings.rememberedEmail,
    email,
  ]);

  const isAdminMode = mode === 'admin';
  const accentBtn = isAdminMode
    ? 'bg-[#0B1F3A] hover:bg-[#132E52] text-white'
    : 'bg-[#0D9488] hover:bg-[#0F766E] text-white';

  const switchTab = (next: 'signin' | 'register') => {
    setAuthTab(next);
    setAuthView('auth');
    setLocalError(null);
    clearAuthFeedback();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthFeedback();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setLocalError(
        kn
          ? 'ದಯವಿಟ್ಟು ಇಮೇಲ್ ವಿಳಾಸ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.'
          : 'Please enter both your email address and password.'
      );
      return;
    }

    if (authTab === 'signin') {
      if (browserAuthSettings.rememberEmailInBrowser) {
        await updateBrowserAuthSettings({ rememberedEmail: trimmedEmail.toLowerCase() });
      }
      await signInWithEmail(trimmedEmail, password, isAdminMode);
      return;
    }

    if (fullName.trim().length < 2) {
      setLocalError(
        kn
          ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳು).'
          : 'Please enter your full name (at least 2 characters).'
      );
      return;
    }

    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setLocalError(
        kn
          ? 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿದ್ದು, ಅಕ್ಷರಗಳು ಮತ್ತು ಅಂಕೆಗಳನ್ನು ಹೊಂದಿರಬೇಕು.'
          : 'Password must be at least 8 characters and include both letters and numbers.'
      );
      return;
    }

    if (password !== confirmPassword) {
      setLocalError(
        kn
          ? 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.'
          : 'Passwords do not match. Please re-enter them.'
      );
      return;
    }

    await registerWithEmail(trimmedEmail, password, fullName, isAdminMode);
  };

  const handleGoogleClick = async () => {
    setLocalError(null);
    await signInWithGoogle(true, isAdminMode);
  };

  const extractOobCode = (rawInput: string): string => {
    const trimmed = rawInput.trim();
    if (!trimmed) return '';
    try {
      if (trimmed.includes('://') || trimmed.includes('oobCode=')) {
        const normalized = trimmed.startsWith('http') ? trimmed : `https://example.com/?${trimmed.replace(/^\?/, '')}`;
        const parsed = new URL(normalized);
        const direct = parsed.searchParams.get('oobCode');
        if (direct) return direct.trim();
        const nestedContinue = parsed.searchParams.get('link') || parsed.searchParams.get('continueUrl');
        if (nestedContinue) {
          const nestedUrl = new URL(nestedContinue);
          const nestedCode = nestedUrl.searchParams.get('oobCode');
          if (nestedCode) return nestedCode.trim();
        }
      }
    } catch {
      // Fallback to raw code if URL parsing fails
    }
    return trimmed;
  };

  const handleConfirmResetInBrowser = async () => {
    setLocalError(null);
    setResetSuccessMsg(null);
    clearAuthFeedback();

    const code = extractOobCode(resetLinkOrCode);
    if (!code) {
      setLocalError(
        kn
          ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಮೇಲ್‌ನಲ್ಲಿರುವ ರೀಸೆಟ್ ಲಿಂಕ್ ಅಥವಾ ಕೋಡ್ ಅಂಟಿಸಿ.'
          : 'Paste the full password reset link or oobCode from your email.'
      );
      return;
    }
    if (
      resetNewPassword.length < 8 ||
      !/[A-Za-z]/.test(resetNewPassword) ||
      !/[0-9]/.test(resetNewPassword)
    ) {
      setLocalError(
        kn
          ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿದ್ದು, ಅಕ್ಷರಗಳು ಮತ್ತು ಅಂಕೆಗಳನ್ನು ಹೊಂದಿರಬೇಕು.'
          : 'New password must be at least 8 characters and include both letters and numbers.'
      );
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setLocalError(
        kn
          ? 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.'
          : 'Passwords do not match. Please re-enter them.'
      );
      return;
    }

    setResetBusy(true);
    try {
      const verifiedEmail = await verifyResetCodeInBrowser(code);
      await confirmResetPasswordInBrowser(code, resetNewPassword);
      setEmail(verifiedEmail);
      if (browserAuthSettings.rememberEmailInBrowser) {
        await updateBrowserAuthSettings({ rememberedEmail: verifiedEmail.toLowerCase() });
      }
      setResetLinkOrCode('');
      setResetNewPassword('');
      setResetConfirmPassword('');
      setShowPasteReset(false);
      setResetSuccessMsg(
        kn
          ? `${verifiedEmail} ಖಾತೆಯ ಪಾಸ್‌ವರ್ಡ್ ನವೀಕರಿಸಲಾಗಿದೆ. ಈಗ ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ ಲಾಗಿನ್ ಆಗಿ.`
          : `Password updated for ${verifiedEmail}. You can now go back and sign in with your new password.`
      );
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : kn
            ? 'ರೀಸೆಟ್ ಲಿಂಕ್ ಅಮಾನ್ಯವಾಗಿದೆ ಅಥವಾ ಅವಧಿ ಮೀರಿದೆ. ದಯವಿಟ್ಟು ಹೊಸ ಲಿಂಕ್ ಕಳುಹಿಸಿ.'
            : 'This reset link/code is invalid or expired. Send a new reset link and try again.'
      );
    } finally {
      setResetBusy(false);
    }
  };

  const displayedError = localError || authError;

  return (
    <div className="text-left">
      <button
        type="button"
        disabled={authBusy}
        onClick={() => void handleGoogleClick()}
        className={`inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-sm font-semibold shadow-xs transition-colors disabled:opacity-60 cursor-pointer ${accentBtn}`}
      >
        {authBusy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : isAdminMode ? (
          <ShieldCheck className="h-4 w-4 text-[#5EEAD4]" aria-hidden="true" />
        ) : (
          <LogIn className="h-4 w-4" aria-hidden="true" />
        )}
        <span>
          {isAdminMode
            ? kn
              ? 'ಆಡಳಿತಗಾರರಾಗಿ ಗೂಗಲ್ ಸೈನ್ ಇನ್ ಮಾಡಿ'
              : 'Continue as Administrator with Google'
            : kn
              ? 'ಗೂಗಲ್ ಮೂಲಕ ಮುಂದುವರಿಸಿ'
              : 'Continue with Google'}
        </span>
      </button>

      <p className="mt-2 text-center text-[11px] text-[#475E7B]">
        {isAdminMode
          ? kn
            ? 'ತಂಡದ ಸದಸ್ಯರ ಜಿಮೇಲ್ ಖಾತೆಯಿಂದ ತಕ್ಷಣ ಲಾಗಿನ್ ಆಗಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.'
            : 'Recommended: instant sign-in using your authorized team Gmail account.'
          : kn
            ? 'ನಿಮ್ಮ ಗೂಗಲ್ ಖಾತೆಯ ಮೂಲಕ ಸುರಕ್ಷಿತವಾಗಿ ಮತ್ತು ತಕ್ಷಣ ಪ್ರವೇಶಿಸಿ.'
            : 'Instant, verified sign-in with your Google account.'}
      </p>

      {authNotice && (
        <p
          role="status"
          className="mt-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]"
        >
          {authNotice}
        </p>
      )}

      {displayedError && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
        >
          {displayedError}
        </p>
      )}

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#647B96]">
          {kn ? 'ಅಥವಾ' : 'or'}
        </span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <button
        type="button"
        aria-expanded={showEmailPassword}
        onClick={() => {
          setShowEmailPassword((prev) => !prev);
          setLocalError(null);
          clearAuthFeedback();
        }}
        className="inline-flex w-full items-center justify-between rounded-xl border border-slate-300 bg-[#F8FBFD] px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:bg-white cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <Mail className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
          <span>
            {kn ? 'ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ ಲಾಗಿನ್ ಆಗಿ' : 'Sign in with Email & Password instead'}
          </span>
        </span>
        {showEmailPassword ? (
          <ChevronUp className="h-4 w-4 text-[#475E7B]" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#475E7B]" aria-hidden="true" />
        )}
      </button>

      {showEmailPassword && authView === 'forgot' && (
        <div className="mt-3 rounded-xl border border-[#B7DCF4] bg-[#F8FBFD] p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
            <p className="font-display text-xs font-bold text-[#0B1F3A] flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              <span>
                {kn ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ' : 'Forgot Password'}
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                setAuthView('auth');
                setLocalError(null);
                clearAuthFeedback();
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0B1F3A] hover:border-[#0D9488] cursor-pointer"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              <span>{kn ? 'ಹಿಂತಿರುಗಿ' : 'Back'}</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A]">
              {kn ? 'ನೋಂದಾಯಿತ ಇಮೇಲ್ ವಿಳಾಸ' : 'Registered Email Address'}
            </label>
            <div className="relative mt-1">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647B96]"
                aria-hidden="true"
              />
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isAdminMode ? 'teammember@gmail.com' : 'resident@example.com'}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
              />
            </div>
          </div>

          {resetSuccessMsg && (
            <p
              role="status"
              className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]"
            >
              {resetSuccessMsg}
            </p>
          )}

          {authNotice && (
            <p
              role="status"
              className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]"
            >
              {authNotice}
            </p>
          )}

          {displayedError && (
            <p
              role="alert"
              className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
            >
              {displayedError}
            </p>
          )}

          <button
            type="button"
            disabled={authBusy}
            onClick={() => {
              setLocalError(null);
              setResetSuccessMsg(null);
              void sendPasswordReset(email);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132E52] disabled:opacity-60 cursor-pointer"
          >
            {authBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Mail className="h-4 w-4 text-[#5EEAD4]" aria-hidden="true" />
            )}
            <span>
              {kn ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಲಿಂಕ್ ಕಳುಹಿಸಿ' : 'Send Password Reset Link'}
            </span>
          </button>

          <div className="border-t border-slate-200 pt-2.5">
            <button
              type="button"
              onClick={() => {
                setShowPasteReset((prev) => !prev);
                setLocalError(null);
              }}
              className="text-[11px] font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              {showPasteReset
                ? kn
                  ? 'ಲಿಂಕ್/ಕೋಡ್ ಫಾರ್ಮ್ ಮುಚ್ಚಿ'
                  : 'Hide reset link/code form'
                : kn
                  ? 'ಇಮೇಲ್‌ನಲ್ಲಿ ಲಿಂಕ್ ಬಂದಿದೆಯೇ? ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಮರುಹೊಂದಿಸಿ'
                  : 'Already have a reset link or code? Complete reset in this browser only'}
            </button>

            {showPasteReset && (
              <div className="mt-2.5 space-y-2.5 rounded-xl border border-slate-200 bg-white p-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#0B1F3A]">
                    {kn ? 'ರೀಸೆಟ್ ಲಿಂಕ್ ಅಥವಾ oobCode' : 'Reset Email Link or oobCode'}
                  </label>
                  <input
                    type="text"
                    value={resetLinkOrCode}
                    onChange={(e) => setResetLinkOrCode(e.target.value)}
                    placeholder="https://clever-axiom-v5zxv.firebaseapp.com/__/auth/action?..."
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs font-mono text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#0B1F3A]">
                    {kn ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್' : 'New Password'}
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    placeholder={
                      kn ? 'ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು (ಅಕ್ಷರ + ಅಂಕೆ)' : 'Min 8 characters (letters + numbers)'
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#0B1F3A]">
                    {kn ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ' : 'Confirm New Password'}
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={resetConfirmPassword}
                    onChange={(e) => setResetConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={resetBusy}
                  onClick={() => void handleConfirmResetInBrowser()}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60 cursor-pointer"
                >
                  {resetBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  <span>
                    {kn ? 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಉಳಿಸಿ' : 'Update Password in This Browser'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showEmailPassword && authView === 'auth' && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FBFD] p-3.5">
          <div
            role="tablist"
            aria-label={kn ? 'ಪ್ರವೇಶ ವಿಧಾನ' : 'Authentication mode'}
            className="grid grid-cols-2 rounded-xl border border-slate-200 bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'signin'}
              onClick={() => switchTab('signin')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                authTab === 'signin'
                  ? 'bg-[#0B1F3A] text-white shadow-2xs'
                  : 'text-[#475E7B] hover:text-[#0B1F3A]'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{kn ? 'ಇಮೇಲ್ ಸೈನ್-ಇನ್' : 'Sign In'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'register'}
              onClick={() => switchTab('register')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                authTab === 'register'
                  ? 'bg-[#0B1F3A] text-white shadow-2xs'
                  : 'text-[#475E7B] hover:text-[#0B1F3A]'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{kn ? 'ಹೊಸ ಖಾತೆ ತೆರೆಯಿರಿ' : 'Create Account'}</span>
            </button>
          </div>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className={`mt-3.5 ${compact ? 'space-y-3' : 'space-y-3.5'}`}
          >
            {authTab === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A]">
                  {kn ? 'ಪೂರ್ಣ ಹೆಸರು' : 'Full Name'}
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={
                    isAdminMode
                      ? kn
                        ? 'ಉದಾ: ತಂಡದ ಸದಸ್ಯರ ಹೆಸರು'
                        : 'e.g. Sowndarya (Team Member)'
                      : kn
                        ? 'ಉದಾ: ಅನನ್ಯ ರಾವ್'
                        : 'e.g. Ananya Rao'
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A]">
                {isAdminMode
                  ? kn
                    ? 'ತಂಡದ ಸದಸ್ಯರ ಇಮೇಲ್ ವಿಳಾಸ'
                    : 'Team Member Email Address'
                  : kn
                    ? 'ಇಮೇಲ್ ವಿಳಾಸ'
                    : 'Email Address'}
              </label>
              <div className="relative mt-1">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647B96]"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAdminMode ? 'teammember@gmail.com' : 'resident@example.com'}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-[#0B1F3A]">
                  {kn ? 'ಪಾಸ್‌ವರ್ಡ್' : 'Password'}
                </label>
                {authTab === 'signin' && (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => {
                      setLocalError(null);
                      clearAuthFeedback();
                      setAuthView('forgot');
                    }}
                    className="text-[11px] font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    {kn ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೀರಾ?' : 'Forgot password?'}
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <KeyRound
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647B96]"
                  aria-hidden="true"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={authTab === 'signin' ? 'current-password' : 'new-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    authTab === 'register'
                      ? kn
                        ? 'ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು (ಅಕ್ಷರ + ಅಂಕೆ)'
                        : 'Min 8 characters (letters + numbers)'
                      : '••••••••'
                  }
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-10 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#647B96] hover:text-[#0B1F3A] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {authTab === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A]">
                  {kn ? 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ' : 'Confirm Password'}
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0B1F3A] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white disabled:opacity-60 cursor-pointer"
            >
              {authBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : authTab === 'register' ? (
                <UserPlus className="h-4 w-4" aria-hidden="true" />
              ) : isAdminMode ? (
                <ShieldCheck className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              ) : (
                <LogIn className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {authTab === 'register'
                  ? kn
                    ? 'ಖಾತೆ ರಚಿಸಿ'
                    : 'Create Account'
                  : isAdminMode
                    ? kn
                      ? 'ಆಡಳಿತಗಾರರಾಗಿ ಇಮೇಲ್ ಸೈನ್-ಇನ್'
                      : 'Sign In as Administrator (Email)'
                    : kn
                      ? 'ನಾಗರಿಕರಾಗಿ ಇಮೇಲ್ ಸೈನ್-ಇನ್'
                      : 'Sign In with Email'}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

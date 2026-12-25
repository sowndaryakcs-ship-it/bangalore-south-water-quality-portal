import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, ShieldCheck, X } from 'lucide-react';
import { useFirebasePortal } from '../context/FirebasePortalContext';
import { useLanguage } from '../i18n/LanguageContext';

export const BrowserPasswordResetDialog: React.FC = () => {
  const { lang } = useLanguage();
  const kn = lang === 'kn';
  const { verifyResetCodeInBrowser, confirmResetPasswordInBrowser } = useFirebasePortal();

  const [oobCode, setOobCode] = useState<string | null>(null);
  const [targetEmail, setTargetEmail] = useState<string>('');
  const [verifying, setVerifying] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const cleanUrlQuery = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('mode');
      url.searchParams.delete('oobCode');
      url.searchParams.delete('apiKey');
      url.searchParams.delete('lang');
      url.searchParams.delete('continueUrl');
      window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
    } catch {
      // Ignore history errors
    }
  };

  const verifiedCodeRef = React.useRef<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get('mode');
      const code = params.get('oobCode');
      if (mode === 'resetPassword' && code && verifiedCodeRef.current !== code) {
        verifiedCodeRef.current = code;
        setOobCode(code);
        setVerifying(true);
        setErrorMsg(null);
        void verifyResetCodeInBrowser(code)
          .then((email) => {
            setTargetEmail(email);
          })
          .catch((err) => {
            setErrorMsg(
              err instanceof Error
                ? err.message
                : 'This password reset link is invalid or has expired. Please request a new one.'
            );
          })
          .finally(() => {
            setVerifying(false);
          });
      }
    } catch {
      // Ignore URL parsing issues
    }
  }, [verifyResetCodeInBrowser]);

  if (!oobCode) return null;

  const handleClose = () => {
    setOobCode(null);
    setErrorMsg(null);
    setDone(false);
    setNewPassword('');
    setConfirmPassword('');
    cleanUrlQuery();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oobCode) return;
    setErrorMsg(null);

    if (
      newPassword.length < 8 ||
      !/[A-Za-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      setErrorMsg(
        kn
          ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿದ್ದು, ಅಕ್ಷರಗಳು ಮತ್ತು ಅಂಕೆಗಳನ್ನು ಹೊಂದಿರಬೇಕು.'
          : 'New password must be at least 8 characters and include both letters and numbers.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg(
        kn
          ? 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.'
          : 'Passwords do not match. Please re-enter them.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await confirmResetPasswordInBrowser(oobCode, newPassword);
      setDone(true);
      cleanUrlQuery();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : kn
            ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
            : 'Could not update your password. Please request a new reset link.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="browser-reset-pw-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/65 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#B7DCF4] bg-white shadow-xl">
        <div className="flex items-center justify-between gap-3 bg-[#0B1F3A] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#5EEAD4]" aria-hidden="true" />
            <div>
              <h2 id="browser-reset-pw-title" className="font-display text-base font-bold">
                {kn ? 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಸಿ' : 'Reset Password in This Browser'}
              </h2>
              {targetEmail && (
                <p className="text-[11px] font-mono text-[#CBDCEB]">{targetEmail}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={kn ? 'ಮುಚ್ಚಿ' : 'Close'}
            className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          {verifying ? (
            <div className="py-6 text-center">
              <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#0D9488]" aria-hidden="true" />
              <p className="mt-3 text-xs font-medium text-[#475E7B]">
                {kn
                  ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಕೋಡ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...'
                  : 'Verifying password reset link in this browser...'}
              </p>
            </div>
          ) : done ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-[#99DFDA] bg-[#E6F6F5] p-4 text-[#0F766E]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div className="text-xs sm:text-sm">
                  <p className="font-bold text-[#0B1F3A]">
                    {kn ? 'ಪಾಸ್‌ವರ್ಡ್ ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ' : 'Password updated successfully'}
                  </p>
                  <p className="mt-1 text-xs text-[#3B526E]">
                    {kn
                      ? 'ಈಗ ನೀವು ನಿಮ್ಮ ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ ಲಾಗಿನ್ ಆಗಬಹುದು.'
                      : 'You can now sign in with your new password in this browser.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex w-full items-center justify-center rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E] cursor-pointer"
              >
                {kn ? 'ಮುಂದುವರಿಸಿ' : 'Continue to Sign In'}
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {targetEmail && (
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A]">
                    {kn ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್' : 'New Password'}
                  </label>
                  <div className="relative mt-1">
                    <KeyRound
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647B96]"
                      aria-hidden="true"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={
                        kn
                          ? 'ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು (ಅಕ್ಷರ + ಅಂಕೆ)'
                          : 'Min 8 characters (letters + numbers)'
                      }
                      className="h-10 w-full rounded-xl border border-slate-300 bg-[#F8FBFD] pl-9 pr-10 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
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
              )}

              {targetEmail && (
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A]">
                    {kn ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ' : 'Confirm New Password'}
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-[#F8FBFD] px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errorMsg}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#3B526E] hover:bg-slate-50 cursor-pointer"
                >
                  {kn ? 'ಮುಚ್ಚಿ' : 'Close'}
                </button>
                {targetEmail && (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>{kn ? 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಉಳಿಸಿ' : 'Save New Password'}</span>
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect } from 'react';
import { ShieldCheck, LogIn, X } from 'lucide-react';
import { useFirebasePortal } from '../context/FirebasePortalContext';
import { useLanguage } from '../i18n/LanguageContext';
import { AuthPortalMode, EmailPasswordAuthPanel } from './EmailPasswordAuthPanel';

interface AuthModalProps {
  open: boolean;
  mode: AuthPortalMode;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, mode, onClose }) => {
  const { lang } = useLanguage();
  const kn = lang === 'kn';
  const { user, clearAuthFeedback } = useFirebasePortal();

  // Auto-close modal once the user has signed in
  useEffect(() => {
    if (open && user) {
      onClose();
    }
  }, [open, user, onClose]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isAdminMode = mode === 'admin';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/55 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          clearAuthFeedback();
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#B7DCF4] bg-white shadow-xl">
        <div
          className={`flex items-start justify-between gap-3 px-6 py-4 text-white ${
            isAdminMode ? 'bg-[#0B1F3A]' : 'bg-[#0F766E]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {isAdminMode ? (
              <ShieldCheck className="h-5 w-5 text-[#5EEAD4]" aria-hidden="true" />
            ) : (
              <LogIn className="h-5 w-5 text-[#CCFBF1]" aria-hidden="true" />
            )}
            <div>
              <h2 id="auth-modal-title" className="font-display text-base font-bold">
                {isAdminMode
                  ? kn
                    ? 'ಆಡಳಿತಗಾರರ ಲಾಗಿನ್ (ತಂಡದ ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ)'
                    : 'Administrator Login (Team Members Only)'
                  : kn
                    ? 'ನಾಗರಿಕ ಲಾಗಿನ್'
                    : 'Citizen Login'}
              </h2>
              <p className="text-[11px] text-white/80">
                {isAdminMode
                  ? kn
                    ? 'ಅಧಿಕೃತ ತಂಡದ ಸದಸ್ಯರ ಗೂಗಲ್ ಖಾತೆಯಿಂದ ಪ್ರವೇಶಿಸಿ'
                    : 'Permitted only for authorized project team member Google accounts'
                  : kn
                    ? 'ಗೂಗಲ್ ಖಾತೆ ಅಥವಾ ಇಮೇಲ್‌ನಿಂದ ಪ್ರವೇಶಿಸಿ'
                    : 'Sign in with Google or Email & Password'}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label={kn ? 'ಮುಚ್ಚಿ' : 'Close'}
            onClick={() => {
              clearAuthFeedback();
              onClose();
            }}
            className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          <EmailPasswordAuthPanel mode={mode} compact />
        </div>
      </div>
    </div>
  );
};

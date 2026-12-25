import React, { useState } from 'react';
import {
  ArrowLeft,
  Droplets,
  Languages,
  LogIn,
  LogOut,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useFirebasePortal } from '../context/FirebasePortalContext';
import { AuthModal } from './AuthModal';

export function returnToHomePage(): void {
  try {
    if (document.referrer) {
      const refUrl = new URL(document.referrer);
      const isSameOrigin = refUrl.origin === window.location.origin;
      const isHomeRef = refUrl.pathname === '/' || refUrl.pathname === '/index.html';
      if (isSameOrigin && isHomeRef && window.history.length > 1) {
        window.history.back();
        return;
      }
    }
  } catch {
    // Fallback to direct home redirect
  }
  window.location.assign('/');
}

interface StandalonePageHeaderProps {
  pageTitle: string;
  pageSubtitle?: string;
}

export const StandalonePageHeader: React.FC<StandalonePageHeaderProps> = ({
  pageTitle,
  pageSubtitle,
}) => {
  const { lang, setLang, t } = useLanguage();
  const { user, userDisplayName, isAdmin, authBusy, clearAuthFeedback, signOutUser } = useFirebasePortal();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const fullUserName = userDisplayName || user?.displayName || user?.email?.split('@')[0] || '';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Back to Home + Dedicated Standalone Page Identity */}
        <div className="flex flex-1 items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={returnToHomePage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FBFD] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:text-[#0F766E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.backToHome}</span>
          </button>

          <span aria-hidden="true" className="hidden sm:inline-block h-5 w-px bg-slate-200 shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <span className="hidden sm:flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A] text-[#5EEAD4]">
              <Droplets className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold tracking-tight text-[#0B1F3A] truncate">
                {pageTitle}
              </p>
              {pageSubtitle && (
                <p className="hidden md:block text-[11px] text-[#5D7491] truncate">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: EN / ಕನ್ನಡ Toggle + Google Sign-In */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center rounded-lg border border-slate-200/90 bg-[#F4F9FC] p-0.5"
          >
            <span
              className="hidden sm:inline-flex items-center pl-2 pr-1 text-[#5D7491]"
              aria-hidden="true"
            >
              <Languages className="h-3.5 w-3.5" />
            </span>
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#0B1F3A] text-white shadow-xs'
                  : 'text-[#475E7B] hover:text-[#0B1F3A]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('kn')}
              aria-pressed={lang === 'kn'}
              className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'kn'
                  ? 'bg-[#0B1F3A] text-white shadow-xs'
                  : 'text-[#475E7B] hover:text-[#0B1F3A]'
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>

          {user ? (
            <div
              className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 shrink-0 ${
                isAdmin
                  ? 'border-slate-200 bg-[#F8FBFD]'
                  : 'border-[#99F6E4] bg-[#F0FDFA]'
              }`}
            >
              {isAdmin ? (
                <a
                  href="/admin-portal.html"
                  title={lang === 'kn' ? 'ಆಡಳಿತಗಾರರ ಡೆಸ್ಕ್ ತೆರೆಯಿರಿ' : 'Open Administrator Desk'}
                  className="inline-flex items-center gap-1 rounded bg-[#0B1F3A] px-2 py-0.5 text-[10px] font-bold text-[#5EEAD4] hover:bg-[#132E52] whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {lang === 'kn' ? 'ಆಡಳಿತ ಡೆಸ್ಕ್' : 'Admin Desk'}
                  </span>
                </a>
              ) : (
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0D9488] text-white">
                  <UserRound className="h-3 w-3" aria-hidden="true" />
                </span>
              )}
              <span
                title={fullUserName}
                className="text-xs font-semibold text-[#0B1F3A] whitespace-nowrap truncate max-w-[120px] sm:max-w-[190px] md:max-w-[240px]"
              >
                {fullUserName}
              </span>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signOutUser()}
                title={t.nav.signOut}
                aria-label={t.nav.signOut}
                className="inline-flex items-center gap-1 rounded-md p-1 text-xs font-medium text-[#475E7B] transition-colors hover:bg-white hover:text-[#0B1F3A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">{t.nav.signOut}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={authBusy}
                onClick={() => {
                  clearAuthFeedback();
                  setAuthModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {authBusy
                    ? t.nav.signingIn
                    : lang === 'kn'
                      ? 'ನಾಗರಿಕ ಲಾಗಿನ್'
                      : 'Citizen Login'}
                </span>
              </button>
              <a
                href="/admin-portal.html"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#132E52] whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#5EEAD4]" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {lang === 'kn' ? 'ಆಡಳಿತಗಾರರ ಲಾಗಿನ್' : 'Administrator Login'}
                </span>
              </a>
            </div>
          )}
        </div>
      </div>

      <AuthModal
        open={authModalOpen}
        mode="citizen"
        onClose={() => setAuthModalOpen(false)}
      />
    </header>
  );
};

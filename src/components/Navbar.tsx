import React, { useState, useEffect } from 'react';
import { Droplets, Menu, X, Languages, LogIn, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useFirebasePortal } from '../context/FirebasePortalContext';
import { AuthModal } from './AuthModal';

export type PageRoute = 'home' | 'explorer' | 'awareness' | 'complaint' | 'about';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigatePage: (page: PageRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigatePage }) => {
  const { lang, setLang, t } = useLanguage();
  const { user, userDisplayName, isAdmin, authBusy, clearAuthFeedback, signOutUser } = useFirebasePortal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const navItems: { id: PageRoute; label: string; href: string }[] = [
    { id: 'home', label: t.nav.home, href: '/' },
    { id: 'explorer', label: t.nav.explorer, href: '/area-explorer.html' },
    { id: 'awareness', label: t.nav.awareness, href: '/awareness.html' },
    { id: 'complaint', label: t.nav.complaint, href: '/raise-complaint.html' },
    { id: 'about', label: t.nav.about, href: '/about.html' },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, page: PageRoute) => {
    setMobileOpen(false);
    if (page === currentPage) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    e.preventDefault();
    onNavigatePage(page);
  };

  const fullUserName = userDisplayName || user?.displayName || user?.email?.split('@')[0] || '';

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_10px_rgba(11,31,58,0.05)]'
          : 'bg-white border-b border-slate-200/70'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 sm:gap-3 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Clean single-line brand wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="flex min-w-0 items-center gap-2 text-[#0B1F3A] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D9488] rounded-md"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A] text-[#5EEAD4]">
            <Droplets className="h-4.5 w-4.5" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span
            className={`font-display text-sm 2xl:text-base font-bold tracking-tight truncate ${
              user ? 'hidden sm:inline max-w-[235px] lg:max-w-none xl:max-w-[265px] 2xl:max-w-none' : 'max-w-[205px] sm:max-w-none'
            }`}
          >
            {t.brandTitle}
          </span>
        </a>

        {/* Zone 2: 5 clean single-line page navigation links (inline on xl+) */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-3.5 2xl:gap-5 shrink-0">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`relative py-1 text-[13px] 2xl:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D9488] rounded-sm ${
                  isActive
                    ? 'text-[#0B1F3A] font-semibold'
                    : 'text-[#475E7B] hover:text-[#0B1F3A]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0D9488] transition-transform duration-150 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Logged-In User Name / Auth + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center rounded-lg border border-slate-200/90 bg-[#F4F9FC] p-0.5 shrink-0"
          >
            <span
              className="hidden 2xl:inline-flex items-center pl-2 pr-1 text-[#5D7491]"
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

          {/* Auth Actions: Prominent Logged-In Name at Top-Right Corner */}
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
                  className="hidden md:inline-flex items-center gap-1 rounded bg-[#0B1F3A] px-1.5 py-0.5 text-[10px] font-bold text-[#5EEAD4] hover:bg-[#132E52] whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span>{lang === 'kn' ? 'ಆಡಳಿತ' : 'Admin'}</span>
                </a>
              ) : (
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0D9488] text-white">
                  <UserRound className="h-3 w-3" aria-hidden="true" />
                </span>
              )}
              <span
                title={fullUserName}
                className="text-xs font-semibold text-[#0B1F3A] whitespace-nowrap truncate max-w-[140px] sm:max-w-[190px] xl:max-w-[155px] 2xl:max-w-[210px]"
              >
                {fullUserName}
              </span>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signOutUser()}
                title={t.nav.signOut}
                aria-label={t.nav.signOut}
                className="hidden sm:inline-flex items-center gap-1 rounded-md p-1 text-xs font-medium text-[#475E7B] transition-colors hover:bg-white hover:text-[#0B1F3A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden 2xl:inline">{t.nav.signOut}</span>
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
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
                <span>{lang === 'kn' ? 'ಆಡಳಿತಗಾರರ ಲಾಗಿನ್' : 'Administrator Login'}</span>
              </a>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#0B1F3A] transition-colors hover:bg-[#F4F9FC] sm:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Persistent Compact Page Links Bar for laptop/tablet/mobile (< xl) so all 5 pages stay visible in the header */}
      <nav
        aria-label="Secondary page navigation"
        className="border-t border-slate-200/70 bg-[#F8FBFD]/95 xl:hidden"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-4 sm:gap-6 overflow-x-auto px-4 sm:px-6 lg:px-8 h-10">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`relative flex h-full items-center text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488] ${
                  isActive
                    ? 'text-[#0B1F3A] font-semibold'
                    : 'text-[#475E7B] hover:text-[#0B1F3A]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#0D9488] transition-transform duration-150 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </div>
      </nav>

      {/* Responsive Mobile Auth Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200/80 bg-white sm:hidden">
          <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col px-4 py-3 sm:px-6">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  className={`flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EEF9FB] text-[#0B1F3A] font-semibold'
                      : 'text-[#475E7B] hover:bg-[#F4F9FC] hover:text-[#0B1F3A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="text-xs font-medium text-[#0F766E]">{t.nav.viewing}</span>}
                </a>
              );
            })}

            <div className="mt-2 border-t border-slate-100 pt-3 space-y-2">
              {user ? (
                <>
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="truncate text-sm font-semibold text-[#0B1F3A]">
                        {fullUserName || user.email}
                      </span>
                      {isAdmin && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#0B1F3A] px-1.5 py-0.5 text-[10px] font-bold text-[#5EEAD4]">
                          {lang === 'kn' ? 'ಆಡಳಿತಗಾರ' : 'Admin'}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => {
                        setMobileOpen(false);
                        void signOutUser();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.nav.signOut}</span>
                    </button>
                  </div>
                  {isAdmin && (
                    <a
                      href="/admin-portal.html"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#5EEAD4]" aria-hidden="true" />
                      <span>
                        {lang === 'kn' ? 'ಆಡಳಿತಗಾರರ ಡೆಸ್ಕ್ ತೆರೆಯಿರಿ' : 'Open Administrator Desk'}
                      </span>
                    </a>
                  )}
                </>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => {
                      setMobileOpen(false);
                      clearAuthFeedback();
                      setAuthModalOpen(true);
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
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
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#5EEAD4]" aria-hidden="true" />
                    <span>{lang === 'kn' ? 'ಆಡಳಿತಗಾರರ ಲಾಗಿನ್' : 'Administrator Login'}</span>
                  </a>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}

      <AuthModal
        open={authModalOpen}
        mode="citizen"
        onClose={() => setAuthModalOpen(false)}
      />
    </header>
  );
};

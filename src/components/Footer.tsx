import React from 'react';
import { Droplets } from 'lucide-react';
import { PageRoute } from './Navbar';
import { useLanguage } from '../i18n/LanguageContext';

interface FooterProps {
  onNavigatePage: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigatePage }) => {
  const { lang, t } = useLanguage();

  const footerLinks: { id: PageRoute; label: string; href: string }[] = [
    { id: 'home', label: t.nav.home, href: '/' },
    { id: 'explorer', label: t.nav.explorer, href: '/area-explorer.html' },
    { id: 'awareness', label: t.nav.awareness, href: '/awareness.html' },
    { id: 'complaint', label: t.nav.complaint, href: '/raise-complaint.html' },
    { id: 'about', label: t.nav.about, href: '/about.html' },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, page: PageRoute) => {
    e.preventDefault();
    onNavigatePage(page);
  };

  return (
    <footer className="bg-[#0B1F3A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & Mission */}
          <div className="md:col-span-5">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, 'home')}
              className="inline-flex items-center gap-2.5 text-white whitespace-nowrap"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#132E52] text-[#5EEAD4]">
                <Droplets className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                {t.brandTitle}
              </span>
            </a>
            <p className="mt-3 text-sm font-medium text-[#99DFDA]">{t.tagline}</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#B6CAE0]">
              {t.footer.description}
            </p>
          </div>

          {/* Page Navigation Mirror */}
          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">
              {t.footer.navHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.id)}
                    className="text-[#B6CAE0] transition-colors hover:text-[#5EEAD4]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="pt-1 border-t border-white/10">
                <a
                  href="/admin-portal.html"
                  className="font-semibold text-[#5EEAD4] transition-colors hover:text-white"
                >
                  {lang === 'kn' ? 'ಆಡಳಿತಗಾರರ ಲಾಗಿನ್' : 'Administrator Login'}
                </a>
              </li>
            </ul>
          </div>

          {/* Educational Prototype Notice */}
          <div className="md:col-span-4">
            <h3 className="font-display text-sm font-semibold text-white">
              {t.footer.noticeHeading}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#B6CAE0]">{t.footer.noticeBody}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#8CA6C3] sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.bottomLeft}</p>
          <p>{t.footer.bottomRight}</p>
        </div>
      </div>
    </footer>
  );
};

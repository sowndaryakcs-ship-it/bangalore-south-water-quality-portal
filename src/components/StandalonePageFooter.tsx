import React from 'react';
import { ArrowLeft, Droplets } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { returnToHomePage } from './StandalonePageHeader';

interface StandalonePageFooterProps {
  pageTitle: string;
}

export const StandalonePageFooter: React.FC<StandalonePageFooterProps> = ({ pageTitle }) => {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#0B1F3A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#132E52] text-[#5EEAD4]">
              <Droplets className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-white">{pageTitle}</p>
              <p className="text-xs text-[#99DFDA]">{t.brandTitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={returnToHomePage}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-white/15 bg-[#132E52] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#5EEAD4] hover:text-[#5EEAD4] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.backToHome}</span>
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-[#8CA6C3] sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.bottomLeft}</p>
          <p>{t.footer.bottomRight}</p>
        </div>
      </div>
    </footer>
  );
};

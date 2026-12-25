import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Portal ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let isKn = false;
      try {
        isKn = window.localStorage.getItem('blr_water_portal_lang') === 'kn';
      } catch {
        isKn = false;
      }
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#DCF0FC] p-6 text-[#0B1F3A]">
          <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
            <div className="flex items-center gap-3 text-[#B91C1C]">
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h1 className="font-display text-lg font-bold">
                {isKn ? 'ಪೋರ್ಟಲ್ ವೀಕ್ಷಣೆಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ' : 'Unable to load portal view'}
              </h1>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#475E7B]">
              {isKn
                ? 'ಲೈವ್ ನೀರಿನ ಪೋರ್ಟಲ್ ಡೇಟಾವನ್ನು ಸಿಂಕ್ ಮಾಡುವಾಗ ಸಂಪರ್ಕ ಅಥವಾ ಅನುಮತಿ ಸಮಸ್ಯೆ ಉಂಟಾಗಿದೆ. ದಯವಿಟ್ಟು ಪುನಃ ಸಂಪರ್ಕಿಸಲು ಪುಟವನ್ನು ರೀಲೋಡ್ ಮಾಡಿ.'
                : 'A connection or permission issue occurred while syncing real-time water portal data. Please reload to reconnect cleanly.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132E52] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{isKn ? 'ಪೋರ್ಟಲ್ ರೀಲೋಡ್ ಮಾಡಿ' : 'Reload Portal'}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

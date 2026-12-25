import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { LanguageProvider } from './i18n/LanguageContext.tsx';
import { FirebasePortalProvider } from './context/FirebasePortalContext.tsx';
import { LocationProvider } from './context/LocationContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <FirebasePortalProvider>
        <LocationProvider>
          <App />
        </LocationProvider>
      </FirebasePortalProvider>
    </LanguageProvider>
  </ErrorBoundary>
);

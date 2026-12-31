import { useI18n } from './lib/i18n-context.ts';
import { LocaleSwitcher } from './components/locale-switcher.tsx';
import { useCallback, useEffect, useState } from 'react';
import { POLICY_ROUTES, type PublicUser } from '@aivo/contracts';
import { fetchCurrentUser, signOut } from './lib/auth.ts';
import { viewFromPathname, type PolicyView as View } from './lib/policy-routing.ts';
import { LandingPage } from './pages/landing-page.tsx';
import { LoginPage } from './pages/login-page.tsx';
import { FaqPage } from './pages/faq-page.tsx';
import { SupportPage } from './pages/support-page.tsx';
import { PrivacyPolicyPage } from './pages/privacy-policy-page.tsx';
import { TermsOfServicePage } from './pages/terms-of-service-page.tsx';

type SessionState =
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'signed-in'; user: PublicUser }
  | { kind: 'unavailable' };

export function App() {
  const { t } = useI18n();
  const [view, setView] = useState<View>(() => viewFromPathname(window.location.pathname));
  const [session, setSession] = useState<SessionState>({ kind: 'loading' });

  useEffect(() => {
    const onPopState = () => setView(viewFromPathname(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((user) => {
        if (!active) return;
        const next: SessionState = user ? { kind: 'signed-in', user } : { kind: 'signed-out' };
        setSession(next);
        if (user && window.location.pathname === '/login') {
          window.history.replaceState(null, '', '/');
          setView('landing');
        }
      })
      .catch(() => {
        // Landing page stays usable when the API is not running yet.
        if (active) setSession({ kind: 'unavailable' });
      });
    return () => { active = false; };
  }, []);

  const navigate = useCallback((path: string, nextView: View) => {
    if (window.location.pathname !== path) window.history.pushState(null, '', path);
    setView(nextView);
  }, []);

  const openLogin = useCallback(() => navigate('/login', 'login'), [navigate]);
  const openLanding = useCallback(() => navigate('/', 'landing'), [navigate]);
  const openFaq = useCallback(() => navigate(POLICY_ROUTES.faq, 'faq'), [navigate]);
  const openSupport = useCallback(() => navigate(POLICY_ROUTES.support, 'support'), [navigate]);
  const openPrivacyPolicy = useCallback(() => navigate(POLICY_ROUTES.privacyPolicy, 'privacy-policy'), [navigate]);
  const openTermsOfService = useCallback(() => navigate(POLICY_ROUTES.termsOfService, 'terms-of-service'), [navigate]);

  const handleSignedIn = useCallback((user: PublicUser) => {
    setSession({ kind: 'signed-in', user });
    setView('landing');
    window.history.pushState(null, '', '/');
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // Clear local state even if revocation fails; server session will expire.
    }
    setSession({ kind: 'signed-out' });
    setView('landing');
    window.history.pushState(null, '', '/');
  }, []);

  if (view === 'faq') return <FaqPage />;
  if (view === 'support') return <SupportPage />;
  if (view === 'privacy-policy') return <PrivacyPolicyPage />;
  if (view === 'terms-of-service') return <TermsOfServicePage />;

  if (view === 'login') {
    return <LoginPage onSignedIn={handleSignedIn} />;
  }

  if (view === 'signed-in' && session.kind === 'signed-in') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#111317] px-6 text-[#e2e2e6]">
        <div className="w-full max-w-md rounded-xl border border-[#333538] bg-[#1a1c1f] p-8 text-center">
          <div className="mb-6 flex justify-center">
            <LocaleSwitcher className="border-[#333538] bg-[#0c0e11]" />
          </div>
          <img src="/aivo-logo.svg" alt="AIVO" className="mx-auto mb-6 h-12 w-auto" />
          <h1 className="font-display text-2xl font-bold">{t('mobile.signedInToAivo')}</h1>
          <p className="mt-2 text-sm text-[#e2bfb0]">{session.user.email}</p>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="mt-6 w-full rounded-lg bg-[#ff6b00] px-4 py-3 text-sm font-semibold text-[#572000] hover:bg-[#ffb693]"
          >
            {t('mobile.signOut')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <LandingPage
      authStatus={session.kind}
      onOpenLogin={openLogin}
      onOpenAccount={openLanding}
      onOpenFaq={openFaq}
      onOpenSupport={openSupport}
      onOpenPrivacyPolicy={openPrivacyPolicy}
      onOpenTermsOfService={openTermsOfService}
    />
  );
}

export default App;

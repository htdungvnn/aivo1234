import { useCallback, useEffect, useState } from 'react';
import { POLICY_ROUTES, type PublicUser } from '@aivo/contracts';
import { fetchCurrentUser, signOut } from './lib/auth.ts';
import { viewFromPathname, type PolicyView as View } from './lib/policy-routing.ts';
import { LandingPage } from './pages/landing-page.tsx';
import { LoginPage } from './pages/login-page.tsx';
import { DashboardPage } from './pages/dashboard-page.tsx';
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
        const pathname = window.location.pathname;
        if (user && pathname === '/login') {
          window.history.replaceState(null, '', '/dashboard');
          setView('dashboard');
        } else if (!user && pathname === '/dashboard') {
          window.history.replaceState(null, '', '/login');
          setView('login');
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
    setView('dashboard');
    window.history.pushState(null, '', '/dashboard');
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // Clear local state even if revocation fails; server session will expire.
    }
    setSession({ kind: 'signed-out' });
    setView('login');
    window.history.pushState(null, '', '/login');
  }, []);

  if (view === 'faq') return <FaqPage />;
  if (view === 'support') return <SupportPage />;
  if (view === 'privacy-policy') return <PrivacyPolicyPage />;
  if (view === 'terms-of-service') return <TermsOfServicePage />;

  if (view === 'login') {
    return <LoginPage onSignedIn={handleSignedIn} />;
  }

  if (view === 'dashboard') {
    if (session.kind === 'loading') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#111317] text-[#e2bfb0]">
          Loading...
        </div>
      );
    }
    if (session.kind === 'signed-in') {
      return <DashboardPage user={session.user} onSignOut={handleSignOut} />;
    }
    window.history.replaceState(null, '', '/login');
    return <LoginPage onSignedIn={handleSignedIn} />;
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

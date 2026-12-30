import { useCallback, useEffect, useState } from 'react';
import type { PublicUser } from '@aivo/contracts';
import { fetchCurrentUser, signOut } from './lib/auth.ts';
import { LoginPage } from './pages/login-page.tsx';

type SessionState =
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'signed-in'; user: PublicUser }
  | { kind: 'error'; message: string };

export function App() {
  const [state, setState] = useState<SessionState>({ kind: 'loading' });

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((user) => {
        if (!active) return;
        setState(user ? { kind: 'signed-in', user } : { kind: 'signed-out' });
      })
      .catch(() => {
        if (active) setState({ kind: 'error', message: 'Network unavailable. Please retry.' });
      });
    return () => { active = false; };
  }, []);

  const handleSignedIn = useCallback((user: PublicUser) => {
    setState({ kind: 'signed-in', user });
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // Clear local state even if revocation fails; server session will expire.
    }
    setState({ kind: 'signed-out' });
  }, []);

  if (state.kind === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111317] text-[#e2bfb0]" role="status">
        Checking session...
      </div>
    );
  }

  if (state.kind === 'error') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#111317] text-[#e2e2e6]">
        <p>{state.message}</p>
        <button
          type="button"
          onClick={() => {
            setState({ kind: 'loading' });
            fetchCurrentUser()
              .then((user) => setState(user ? { kind: 'signed-in', user } : { kind: 'signed-out' }))
              .catch(() => setState({ kind: 'error', message: 'Network unavailable. Please retry.' }));
          }}
          className="rounded-lg bg-[#ff6b00] px-4 py-2 text-sm font-semibold text-[#572000]"
        >
          Retry
        </button>
      </div>
    );
  }

  if (state.kind === 'signed-out') {
    return <LoginPage onSignedIn={handleSignedIn} />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#111317] px-6 text-[#e2e2e6]">
      <div className="w-full max-w-md rounded-xl border border-[#333538] bg-[#1a1c1f] p-8 text-center">
        <img src="/aivo-logo.svg" alt="AIVO" className="mx-auto mb-6 h-12 w-auto" />
        <h1 className="font-display text-2xl font-bold">Signed in to AIVO</h1>
        <p className="mt-2 text-sm text-[#e2bfb0]">{state.user.email}</p>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="mt-6 w-full rounded-lg bg-[#ff6b00] px-4 py-3 text-sm font-semibold text-[#572000] hover:bg-[#ffb693]"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

export default App;

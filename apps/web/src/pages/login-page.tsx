import { useI18n } from '../lib/i18n-context.ts';
import { LocaleSwitcher } from '../components/locale-switcher.tsx';
import { useCallback, useEffect, useState } from 'react';
import { POLICY_ROUTES, SUPPORT_EMAIL, TERMS_VERSION, type AuthErrorCode, type OAuthProvider, type PublicUser } from '@aivo/contracts';

import {
  authClient,
  sendSignInOtp,
  verifySignInOtp,
} from '../lib/auth.ts';
import { TermsAcceptanceCheckbox } from '../components/policy-notices.tsx';

type LoginStep = 'email' | 'otp';
type Status = {
  kind: 'idle' | 'loading' | 'error' | 'success';
  message?: string;
  code?: AuthErrorCode;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
      <path d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z" fill="#EA4335" />
      <path d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" fill="#4285F4" />
      <path d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 12.3s.6 3.3 1.6 5.3l3.7-2.8z" fill="#FBBC05" />
      <path d="M12 23.6c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.9 7.4 23.6 12 23.6z" fill="#34A853" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5 shrink-0" fill="#1877F2" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

type LoginPageProps = {
  onSignedIn?: (user: PublicUser) => void;
};

export function LoginPage({ onSignedIn }: LoginPageProps) {
  const { t } = useI18n();
  const [step, setStep] = useState<LoginStep>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [resendCooldown, setResendCooldown] = useState(0);
  const [termsAccepted, setTermsAccepted] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => setResendCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const handleSendOtp = useCallback(async (event?: React.FormEvent) => {
    event?.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!emailPattern.test(normalized)) {
      setStatus({ kind: 'error', message: t('login.invalidEmail'), code: 'VALIDATION_ERROR' });
      return;
    }
    setStatus({ kind: 'loading' });
    try {
      await sendSignInOtp(normalized);
      setEmail(normalized);
      setOtp('');
      setStep('otp');
      setResendCooldown(60);
      setStatus({ kind: 'success', message: t('login.emailSentTo', { email: normalized }) });
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : t('login.unableToSendCode') });
    }
  }, [email, t]);

  const handleVerifyOtp = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setStatus({ kind: 'error', message: t('login.enterSixDigitCode'), code: 'VALIDATION_ERROR' });
      return;
    }
    setStatus({ kind: 'loading' });
    try {
      const user = await verifySignInOtp(email, otp, termsAccepted);
      setStatus({ kind: 'idle' });
      onSignedIn?.(user);
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : t('login.invalidOtp') });
    }
  }, [email, otp, termsAccepted, onSignedIn, t]);

  const handleSocial = useCallback(async (provider: OAuthProvider) => {
    setStatus({ kind: 'loading' });
    try {
      await authClient.signIn.social({ provider, callbackURL: `${window.location.origin}/dashboard` });
    } catch (error) {
      setStatus({
        kind: 'error',
        message: error instanceof Error ? error.message : t('login.unableToStartProvider'),
        code: 'PROVIDER_UNAVAILABLE',
      });
    }
  }, [t]);

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#111317] text-[#e2e2e6]">
      <header className="w-full px-6 py-6 md:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <a href="/" className="flex items-center" aria-label={t('common.home')}>
            <img src="/aivo-logo.svg" alt="AIVO Health Intelligence" className="h-8 w-auto object-contain" />
          </a>
          <div className="flex items-center gap-4">
            <LocaleSwitcher className="border-[#333538] bg-[#1a1c1f]" />
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm font-semibold text-[#e2bfb0] transition-colors hover:text-[#e2e2e6]">
              {t('common.support')}
            </a>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-[440px] rounded-xl border border-[#333538] bg-[#1a1c1f] p-8">
          {step === 'email' ? (
            <>
              <div className="mb-8">
                <h1 className="mb-2 font-display text-[28px] font-semibold leading-9 tracking-[-0.01em]">{t('login.welcomeBack')}</h1>
                <p className="text-base leading-6 text-[#e2bfb0]">{t('login.subtitle')}</p>
              </div>

              <div className="mb-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => void handleSocial('google')}
                  disabled={status.kind === 'loading'}
                  className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#333538] bg-[#0c0e11] px-4 py-3 text-sm font-semibold transition-colors hover:border-[#a98a7d] disabled:opacity-50"
                >
                  <GoogleIcon />
                  <span>{t('login.continueGoogle')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSocial('facebook')}
                  disabled={status.kind === 'loading'}
                  className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#333538] bg-[#0c0e11] px-4 py-3 text-sm font-semibold transition-colors hover:border-[#a98a7d] disabled:opacity-50"
                >
                  <FacebookIcon />
                  <span>{t('login.continueFacebook')}</span>
                </button>
              </div>

              <div className="relative mb-6 flex items-center py-2">
                <div className="flex-grow border-t border-[#333538]" />
                <span className="mx-4 shrink-0 text-xs font-semibold tracking-[0.05em] text-[#a98a7d]">{t('common.or')}</span>
                <div className="flex-grow border-t border-[#333538]" />
              </div>

              <form onSubmit={(e) => void handleSendOtp(e)} noValidate className="space-y-5">
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#e2e2e6]">{t('login.emailAddress')}</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    aria-invalid={status.code === 'VALIDATION_ERROR'}
                    className="w-full rounded-lg border border-[#333538] bg-[#0c0e11] px-4 py-3 text-base text-[#e2e2e6] placeholder:text-[#a98a7d]/50 focus:border-[#ff6b00] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status.kind === 'loading' || resendCooldown > 0}
                  className="w-full rounded-lg bg-[#ff6b00] px-6 py-3 text-sm font-semibold text-[#572000] transition-all hover:bg-[#ffb693] active:scale-[0.98] disabled:opacity-60"
                >
                  {status.kind === 'loading' ? t('login.sending') : resendCooldown > 0 ? t('login.resendOtpIn', { seconds: resendCooldown }) : t('login.sendOtp')}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-8">
                <h1 className="mb-2 font-display text-[28px] font-semibold leading-9 tracking-[-0.01em]">{t('login.checkYourEmail')}</h1>
                <p className="text-base leading-6 text-[#e2bfb0]">
                  {t('login.otpEnteredFor', { email: '' })}
                  <span className="font-semibold text-[#ffb693]">{email}</span>.
                </p>
              </div>
              <form onSubmit={(e) => void handleVerifyOtp(e)} className="space-y-5">
                <div>
                  <label htmlFor="otp" className="mb-2 block text-sm font-semibold text-[#e2e2e6]">{t('login.verificationCode')}</label>
                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="\d{6}"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full rounded-lg border border-[#333538] bg-[#0c0e11] px-4 py-3 text-center text-2xl tracking-[0.4em] text-[#e2e2e6] placeholder:text-[#a98a7d]/50 focus:border-[#ff6b00] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status.kind === 'loading' || otp.length !== 6}
                  className="w-full rounded-lg bg-[#ff6b00] px-6 py-3 text-sm font-semibold text-[#572000] transition-all hover:bg-[#ffb693] active:scale-[0.98] disabled:opacity-60"
                >
                  {status.kind === 'loading' ? t('login.verifying') : t('login.verifyAndSignIn')}
                </button>
                <div className="flex items-center justify-between text-sm text-[#e2bfb0]">
                  <button type="button" onClick={() => { setStep('email'); setStatus({ kind: 'idle' }); }} className="hover:text-[#e2e2e6]">
                    {t('login.useAnotherEmail')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSendOtp()}
                    disabled={resendCooldown > 0 || status.kind === 'loading'}
                    className="font-semibold text-[#ffb693] hover:text-[#e2e2e6] disabled:opacity-50"
                  >
                    {resendCooldown > 0 ? t('login.resendIn', { seconds: resendCooldown }) : t('login.resendOtp')}
                  </button>
                </div>
              </form>
            </>
          )}

          {status.kind === 'error' && (
            <p role="alert" className="mt-4 rounded-lg border border-[#93000a] bg-[#93000a]/30 px-4 py-3 text-sm text-[#ffb4ab]">
              {status.message}
            </p>
          )}
          {status.kind === 'success' && step === 'email' && (
            <div className="mt-4 rounded-lg border border-[#333538] border-l-4 border-l-[#ff6b00] bg-[#1e2023] p-4 text-sm text-[#e2e2e6]">
              {status.message}
            </div>
          )}

          <TermsAcceptanceCheckbox checked={termsAccepted} onChange={setTermsAccepted} />

          <p className="mt-4 text-center text-xs text-[#e2bfb0]/70">
            {t('login.termsVersion', { version: TERMS_VERSION })}
          </p>
        </div>
      </main>

      <footer className="w-full px-6 py-6 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-[#e2bfb0] md:flex-row">
          <p>{t('common.copyright')}</p>
          <div className="flex items-center gap-6">
            <a href={POLICY_ROUTES.faq} className="hover:text-[#e2e2e6]">{t('common.faq')}</a>
            <a href={POLICY_ROUTES.support} className="hover:text-[#e2e2e6]">{t('common.support')}</a>
            <a href={POLICY_ROUTES.privacyPolicy} className="hover:text-[#e2e2e6]">{t('common.privacyPolicy')}</a>
            <a href={POLICY_ROUTES.termsOfService} className="hover:text-[#e2e2e6]">{t('common.termsOfService')}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

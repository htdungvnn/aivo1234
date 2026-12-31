import { POLICY_ROUTES } from "@aivo/contracts";
import { useState } from "react";
import { useI18n } from '../lib/i18n-context.ts';
import { LocaleSwitcher } from '../components/locale-switcher.tsx';
export type LandingPageProps = {
  authStatus?: "loading" | "signed-out" | "signed-in" | "unavailable";
  userEmail?: string;
  onOpenLogin?: () => void;
  onOpenAccount?: () => void;
  onOpenFaq?: () => void;
  onOpenSupport?: () => void;
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsOfService?: () => void;
};

type IconProps = {
  name: string;
  className?: string;
  size?: number;
};

function Icon({ name, className = "", size }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`icon ${className}`}
      style={size ? { fontSize: `${size}px` } : undefined}
    >
      {name}
    </span>
  );
}

const navKeys = [
  'landing.nav.features',
  'landing.nav.howItWorks',
  'landing.nav.aiCoach',
  'landing.nav.nutrition',
  'landing.nav.price',
  'landing.nav.faq',
] as const;

const navHrefs = ['#features', '#how-it-works', '#ai-coach', '#nutrition', '#pricing', '#faq'] as const;

function FeaturePreview({ type }: { type: 'plans' | 'coach' | 'nutrition' | 'progress' }) {
  const { t } = useI18n();
  if (type === 'plans') {
    return (
      <div className="space-y-2 rounded-lg border border-white/5 bg-[#111317] p-3 text-xs">
        <div className="flex items-center justify-between text-[#9ca3af]">
          <span>{t('landing.features.monStrength')}</span>
          <span className="text-[#ffb693]">{t('landing.features.done')}</span>
        </div>
        <div className="flex items-center justify-between text-white">
          <span>{t('landing.features.wedMobility')}</span>
          <span className="font-semibold text-[#ff6b00]">{t('landing.features.today')}</span>
        </div>
      </div>
    );
  }
  if (type === 'coach') {
    return (
      <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#111317] p-3 text-xs text-white">
        <span>{t('landing.features.repCounter')}</span>
        <span className="rounded-full bg-[#ff6b00]/20 px-2.5 py-1 font-semibold text-[#ff6b00]">
          08 / 12
        </span>
      </div>
    );
  }
  if (type === 'nutrition') {
    return (
      <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#111317] p-3 text-xs text-white">
        <span>{t('landing.features.mealScan')}</span>
        <span className="text-[#ffb693]">~550 kcal</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/5 bg-[#111317] p-3 text-xs text-white">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#282a2d]">
        <div className="h-full w-3/4 rounded-full bg-[#ff6b00]" />
      </div>
      <span>75%</span>
    </div>
  );
}

function StepConnectors() {
  return (
    <>
      {[25, 50, 75].map((left) => (
        <div
          key={left}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center lg:flex"
          style={{ left: `${left}%` }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b00]/70" />
          <span className="h-[2px] w-3 bg-[#ff6b00]/40" />
          <Icon name="arrow_forward" size={14} className="text-[#ff6b00]" />
        </div>
      ))}
    </>
  );
}

function Header({
  authStatus = "signed-out",
  onOpenLogin,
  onOpenAccount,
}: LandingPageProps) {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const isSignedIn = authStatus === "signed-in";
  const handleAuthAction = () => {
    setMenuOpen(false);
    if (isSignedIn) onOpenAccount?.();
    else onOpenLogin?.();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#111317]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <a
          href="#"
          className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-white"
          aria-label={t('common.home')}
        >
          <img
            src="/aivo-logo.svg"
            alt="AIVO"
            className="h-8 w-8 rounded-lg object-contain"
          />
          <span>AIVO</span>
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {navKeys.map((key, index) => (
            <a
              key={navHrefs[index]}
              href={navHrefs[index]}
              className="text-sm font-semibold text-[#9ca3af] transition-colors duration-200 hover:text-[#ff6b00]"
            >
              {t(key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LocaleSwitcher className="border-white/15 bg-[#1a1c1f]" />
          <a
            href="#cta"
            onClick={(event) => {
              event.preventDefault();
              handleAuthAction();
            }}
            className="hidden items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-[#9ca3af] transition-colors duration-200 hover:text-white md:inline-flex"
          >
            {isSignedIn ? t('common.account') : t('common.signIn')}
          </a>
          <a
            href="#cta"
            onClick={(event) => {
              event.preventDefault();
              handleAuthAction();
            }}
            className="inline-flex items-center justify-center rounded-full bg-[#ff6b00] px-5 py-2.5 text-sm font-semibold text-white shadow-primary-glow transition-all duration-200 hover:bg-[#e55f00] active:scale-95"
          >
            {isSignedIn ? t('common.account') : t('common.getStarted')}
          </a>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label={t('common.menu')}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-white transition-colors hover:bg-[#1a1c1f] md:hidden"
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="space-y-3 border-t border-white/10 bg-[#1a1c1f] px-6 py-4 shadow-md md:hidden">
          {navKeys.map((key, index) => (
            <a
              key={navHrefs[index]}
              href={navHrefs[index]}
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-[#9ca3af] hover:text-[#ff6b00]"
            >
              {t(key)}
            </a>
          ))}
          <div className="flex items-center gap-3 pt-2">
            <a
              href="#cta"
              onClick={(event) => {
                event.preventDefault();
                handleAuthAction();
              }}
              className="flex-1 rounded-full border border-white/10 bg-[#111317] py-2.5 text-center text-sm font-semibold text-white"
            >
              {isSignedIn ? t('common.account') : t('common.signIn')}
            </a>
            <a
              href="#cta"
              onClick={(event) => {
                event.preventDefault();
                handleAuthAction();
              }}
              className="flex-1 rounded-full bg-[#ff6b00] py-2.5 text-center text-sm font-semibold text-white"
            >
              {isSignedIn ? t('common.account') : t('common.getStarted')}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

function Hero({ onOpenLogin, onOpenAccount, isSignedIn }: {
  onOpenLogin?: () => void;
  onOpenAccount?: () => void;
  isSignedIn: boolean;
}) {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_20%,rgba(255,107,0,0.16),transparent_55%),radial-gradient(ellipse_at_20%_75%,rgba(255,107,0,0.09),transparent_50%)] blur-sm" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#ff6b00]/15 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 -left-24 h-80 w-80 rounded-full bg-[#ff6b00]/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="space-y-6 text-center lg:col-span-6 lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ff6b00]/30 bg-[#ff6b00]/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#ff6b00]">
            <Icon name="auto_awesome" size={16} />
            <span>{t('landing.hero.badge')}</span>
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.15] tracking-[-0.02em] text-white lg:text-[56px] lg:leading-[64px]">
            {t('landing.hero.title')}
          </h1>
          <p className="mx-auto max-w-xl text-lg leading-7 text-[#9ca3af] lg:mx-0">
{t('landing.hero.subtitle')}
          </p>
          <div className="flex flex-col items-center justify-center gap-4 pt-2 sm:flex-row lg:justify-start">
            <a
              href="#cta"
              onClick={(event) => {
                event.preventDefault();
                if (isSignedIn) onOpenAccount?.();
                else onOpenLogin?.();
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ff6b00] px-7 py-3.5 text-sm font-semibold text-white shadow-primary-glow transition-all duration-200 hover:bg-[#e55f00] active:scale-95 sm:w-auto"
            >
              <span>{isSignedIn ? t('common.viewAccount') : t('common.getStarted')}</span>
              <Icon name="arrow_forward" size={18} />
            </a>
            <a
              href="#features"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/10 bg-[#1a1c1f] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#282a2d] active:scale-95 sm:w-auto"
            >
              {t('landing.hero.exploreFeatures')}
            </a>
          </div>
        </div>

        <div className="relative flex min-h-[480px] items-center justify-center lg:col-span-6 sm:min-h-[540px]">
          <div className="absolute left-0 top-12 z-10 hidden w-56 -rotate-6 rounded-xl border border-white/10 bg-[#0c0e11] p-3 shadow-ambient sm:block lg:-left-4">
            <div className="space-y-3 rounded-lg bg-[#1a1c1f] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  {t('landing.hero.dashboardTitle')}
                </span>
                <Icon name="monitoring" size={18} className="text-[#ff6b00]" />
              </div>
              <div className="space-y-1.5 rounded-lg border border-white/5 bg-[#0c0e11] p-3">
                <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                  {t('landing.hero.dailyActivity')}
                </span>
                <div className="font-display text-2xl font-semibold text-white">
                  84%
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#282a2d]">
                  <div className="h-full w-4/5 rounded-full bg-[#ff6b00]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-white/5 bg-[#0c0e11] p-2.5">
                  <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                    {t('landing.hero.active')}
                  </span>
                  <span className="font-display text-lg font-semibold text-white">
                    42m
                  </span>
                </div>
                <div className="rounded-lg border border-white/5 bg-[#0c0e11] p-2.5">
                  <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                    {t('landing.hero.goal')}
                  </span>
                  <span className="font-display text-lg font-semibold text-[#ff6b00]">
                    {t('landing.hero.onTrack')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-20 w-64 rounded-xl border border-white/15 bg-[#0c0e11] p-3 shadow-ambient-lg sm:w-72">
            <div className="relative flex aspect-[9/16] flex-col justify-between overflow-hidden rounded-lg bg-[#111317] p-4 text-white">
              <img
                src="/images/ai-coach-squat.jpg"
                alt={t('landing.hero.coachAlt')}
                className="absolute inset-0 h-full w-full object-cover opacity-55"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full border border-white/10 bg-[#0c0e11]/70 px-2.5 py-1 text-xs font-semibold tracking-wide backdrop-blur-md">
                  {t('landing.hero.coachBadge')}
                </span>
                <span className="rounded-full bg-[#ff6b00] px-2.5 py-1 text-xs font-semibold tracking-wide">
                  {t('landing.hero.live')}
                </span>
              </div>
              <div className="relative z-10 space-y-2">
                <div className="rounded-lg border border-white/10 bg-[#0c0e11]/90 p-3 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                      {t('landing.hero.squat')}
                    </span>
                    <span className="font-display text-lg font-semibold text-[#ff6b00]">
                      08 / 12
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm text-[#ffb693]">
                    <Icon name="check_circle" size={16} />
                    <span>{t('landing.hero.keepBackNeutral')}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-8 right-0 z-10 hidden w-56 rotate-6 rounded-xl border border-white/10 bg-[#0c0e11] p-3 shadow-ambient sm:block lg:-right-4">
            <div className="space-y-3 rounded-lg bg-[#1a1c1f] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  {t('landing.hero.aiNutrition')}
                </span>
                <Icon name="restaurant" size={18} className="text-[#ff6b00]" />
              </div>
              <div className="h-24 overflow-hidden rounded-lg">
                <img
                  src="/images/meal-salmon.jpg"
                  alt={t('landing.hero.salmonAlt')}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-1 rounded-lg border border-white/5 bg-[#0c0e11] p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                    {t('landing.hero.estCalories')}
                  </span>
                  <span className="text-sm font-semibold text-white">
                    ~550 kcal
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-xs font-semibold tracking-wide text-[#9ca3af]">
                  <span>P: 35g</span>
                  <span>C: 65g</span>
                  <span>F: 15g</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const { t, landing } = useI18n();
  return (
    <section id="features" className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-16 max-w-2xl space-y-3 text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.features.title')}
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
{t('landing.features.subtitle')}
          </p>
        </div>
        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {landing.features.map((feature) => (
            <div
              key={feature.titleKey}
              className="flex flex-col justify-between space-y-6 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff6b00]/15 text-[#ff6b00]">
                  <Icon name={feature.icon} />
                </div>
                <h3 className="font-display text-xl font-semibold text-white">
                  {t(feature.title)}
                </h3>
                <p className="text-sm leading-5 text-[#9ca3af]">
                  {t(feature.description)}
                </p>
              </div>
              <FeaturePreview type={feature.preview} />
            </div>
          ))}
          <StepConnectors />
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const { t, landing } = useI18n();
  return (
    <section id="how-it-works" className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.howItWorks.title')}
          </h2>
        </div>
        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {landing.steps.map((step, index) => (
            <div
              key={step.title}
              className="space-y-3 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#ff6b00] text-sm font-semibold text-white">
                {index + 1}
              </span>
              <h3 className="font-display text-xl font-semibold text-white">
                {t(step.title)}
              </h3>
              <p className="text-sm leading-5 text-[#9ca3af]">
                {t(step.description)}
              </p>
            </div>
          ))}
          <StepConnectors />
        </div>
      </div>
    </section>
  );
}

function AiCoachShowcase() {
  const { t, landing } = useI18n();
  return (
    <section id="ai-coach" className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="flex justify-center lg:col-span-6">
          <div className="w-72 rounded-xl border border-white/15 bg-[#1a1c1f] p-3.5 shadow-ambient-lg sm:w-80">
            <div className="relative flex aspect-[9/16] flex-col justify-between overflow-hidden rounded-lg bg-[#111317] p-4 text-white">
              <img
                src="/images/ai-coach-squat.jpg"
                alt={t('landing.coach.alt')}
                className="absolute inset-0 h-full w-full object-cover opacity-55"
              />
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
                viewBox="0 0 200 350"
              >
                <circle cx="100" cy="80" r="5" fill="#ff6b00" />
                <circle cx="78" cy="118" r="4" fill="#ff6b00" />
                <circle cx="122" cy="118" r="4" fill="#ff6b00" />
                <circle cx="72" cy="175" r="4" fill="#ff6b00" />
                <circle cx="128" cy="175" r="4" fill="#ff6b00" />
                <circle cx="78" cy="240" r="4" fill="#ff6b00" />
                <circle cx="122" cy="240" r="4" fill="#ff6b00" />
                <path
                  d="M100 80 L78 118 L72 175 L78 240 M100 80 L122 118 L128 175 L122 240 M78 118 L122 118 M72 175 L128 175"
                  stroke="#ff6b00"
                  strokeDasharray="4 3"
                  strokeWidth="2.5"
                />
              </svg>
              <div className="relative z-10 flex items-center justify-between">
                <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0c0e11]/75 px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-[#ff6b00]" />
                  <span>04:18</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#0c0e11]/75 backdrop-blur-md">
                    <Icon name="volume_up" size={16} />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#0c0e11]/75 backdrop-blur-md">
                    <Icon name="pause" size={16} />
                  </span>
                </div>
              </div>
              <div className="relative z-10 space-y-2 rounded-xl border border-white/10 bg-[#0c0e11]/95 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                      {t('landing.coach.exercise')}
                    </span>
                    <span className="font-display text-xl font-semibold text-white">
                      {t('landing.hero.squat')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                      {t('landing.coach.reps')}
                    </span>
                    <span className="font-display text-2xl font-semibold text-[#ff6b00]">
                      08 / 12
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 border-t border-white/10 pt-2 text-sm font-semibold text-[#ffb693]">
                  <Icon name="check_circle" size={18} />
                  <span>{t('landing.hero.keepBackNeutral')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.coach.title')}
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
{t('landing.coach.subtitle')}
          </p>
          <ul className="space-y-4 pt-2">
            {landing.coachHighlights.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <Icon name="check_circle" className="mt-0.5 text-[#ff6b00]" />
                <div>
                  <span className="block text-sm font-semibold text-white">
                    {t(item.title)}
                  </span>
                  <span className="text-sm text-[#9ca3af]">
                    {t(item.description)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#1a1c1f] p-4">
            <Icon name="verified_user" className="text-[#ff6b00]" />
            <p className="text-sm text-[#9ca3af]">
              {t('landing.coach.privacyNote')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function NutritionShowcase() {
  const { t, landing } = useI18n();
  return (
    <section id="nutrition" className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.nutrition.title')}
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
{t('landing.nutrition.subtitle')}
          </p>
          <ul className="space-y-3">
            {landing.nutritionPoints.map((point) => (
              <li
                key={point}
                className="flex items-center gap-3 text-base text-[#e2e4e9]"
              >
                <Icon
                  name="check_circle"
                  size={20}
                  className="text-[#ff6b00]"
                />
                <span>{t(point)}</span>
              </li>
            ))}
          </ul>
          <div className="pt-4">
            <span className="mb-3 block text-xs font-semibold tracking-wide text-[#9ca3af]">
              {t('landing.nutrition.howItWorks')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {landing.mealFlow.map((item, index) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide ${
                      item.accent === "solid"
                        ? "bg-[#ff6b00] text-white"
                        : item.accent
                          ? "border border-[#ff6b00]/30 bg-[#ff6b00]/20 text-[#ff6b00]"
                          : "border border-white/10 bg-[#1a1c1f] text-[#e2e4e9]"
                    }`}
                  >
                    {t(item.label)}
                  </span>
                  {index < landing.mealFlow.length - 1 && (
                    <Icon
                      name="arrow_forward"
                      size={16}
                      className="text-[#9ca3af]"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-6">
          <div className="w-full max-w-sm space-y-4 rounded-xl border border-white/10 bg-[#1a1c1f] p-4 shadow-ambient-lg">
            <div className="relative h-56 overflow-hidden rounded-lg">
              <img
                src="/images/nutrition-bowl.jpg"
                alt={t('landing.nutrition.bowlAlt')}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-[#0c0e11]/85 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
                {t('landing.nutrition.mealAnalysis')}
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {t('landing.nutrition.chickenBowl')}
                  </h3>
                  <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                    {t('landing.nutrition.illustrative')}
                  </span>
                </div>
                <span className="rounded-full bg-[#ff6b00]/20 px-3 py-1 text-sm font-semibold text-[#ff6b00]">
                  ~550 kcal
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2">
                {landing.macros.map((macro) => (
                  <div
                    key={macro.labelKey}
                    className="rounded-lg border border-white/5 bg-[#111317] p-3 text-center"
                  >
                    <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                      {t(macro.labelKey)}
                    </span>
                    <span className="font-display text-xl font-semibold text-white">
                      {macro.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HealthDashboard() {
  const { t, landing } = useI18n();
  return (
    <section className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-14 max-w-2xl space-y-3 text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.dashboard.title')}
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
{t('landing.dashboard.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient md:col-span-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  {t('landing.dashboard.overview')}
                </span>
                <h3 className="font-display text-xl font-semibold text-white">
                  {t('landing.dashboard.bodyTrends')}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {landing.legends.map((legend) => (
                  <div
                    key={legend.labelKey}
                    className="flex items-center gap-2 rounded-lg border border-white/5 bg-[#111317] px-2.5 py-1 text-xs"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: legend.color }}
                    />
                    <span className="text-[#e2e4e9]">{t(legend.labelKey)}</span>
                    <span style={{ color: legend.color }}>{legend.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative pt-2">
              <svg
                className="h-48 w-full overflow-visible"
                viewBox="0 0 600 180"
                fill="none"
              >
                <defs>
                  <linearGradient id="grad-weight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff6b00" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#ff6b00" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="grad-muscle" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="grad-fat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                  </linearGradient>
                  <filter
                    id="glow-orange"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter
                    id="glow-emerald"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter
                    id="glow-cyan"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <line
                  x1="40"
                  y1="25"
                  x2="580"
                  y2="25"
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="40"
                  y1="65"
                  x2="580"
                  y2="65"
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="40"
                  y1="105"
                  x2="580"
                  y2="105"
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="40"
                  y1="145"
                  x2="580"
                  y2="145"
                  stroke="rgba(255,255,255,0.1)"
                />
                <text
                  x="32"
                  y="29"
                  fill="#9ca3af"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="Inter, sans-serif"
                >
                  {t('landing.dashboard.high')}
                </text>
                <text
                  x="32"
                  y="69"
                  fill="#9ca3af"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="Inter, sans-serif"
                >
                  {t('landing.dashboard.mid')}
                </text>
                <text
                  x="32"
                  y="109"
                  fill="#9ca3af"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="Inter, sans-serif"
                >
                  {t('landing.dashboard.low')}
                </text>
                <text
                  x="55"
                  y="166"
                  fill="#9ca3af"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                >
                  {t('landing.dashboard.week1')}
                </text>
                <text
                  x="225"
                  y="166"
                  fill="#9ca3af"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                >
                  {t('landing.dashboard.week2')}
                </text>
                <text
                  x="395"
                  y="166"
                  fill="#9ca3af"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                >
                  {t('landing.dashboard.week3')}
                </text>
                <text
                  x="565"
                  y="166"
                  fill="#9ca3af"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                >
                  {t('landing.dashboard.week4')}
                </text>
                <path
                  d="M 55 42 C 125 44, 165 56, 225 62 C 285 68, 335 76, 395 85 C 455 94, 505 98, 565 104 L 565 145 L 55 145 Z"
                  fill="url(#grad-weight)"
                />
                <path
                  d="M 55 112 C 125 108, 165 98, 225 92 C 285 86, 335 74, 395 66 C 455 58, 505 48, 565 42 L 565 145 L 55 145 Z"
                  fill="url(#grad-muscle)"
                />
                <path
                  d="M 55 78 C 125 82, 165 86, 225 95 C 285 104, 335 108, 395 115 C 455 122, 505 124, 565 128 L 565 145 L 55 145 Z"
                  fill="url(#grad-fat)"
                />
                <path
                  d="M 55 42 C 125 44, 165 56, 225 62 C 285 68, 335 76, 395 85 C 455 94, 505 98, 565 104"
                  stroke="#ff6b00"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 55 112 C 125 108, 165 98, 225 92 C 285 86, 335 74, 395 66 C 455 58, 505 48, 565 42"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 55 78 C 125 82, 165 86, 225 95 C 285 104, 335 108, 395 115 C 455 122, 505 124, 565 128"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle
                  cx="565"
                  cy="104"
                  r="5"
                  fill="#ff6b00"
                  stroke="#1a1c1f"
                  strokeWidth="2"
                  filter="url(#glow-orange)"
                />
                <circle
                  cx="565"
                  cy="42"
                  r="5"
                  fill="#10b981"
                  stroke="#1a1c1f"
                  strokeWidth="2"
                  filter="url(#glow-emerald)"
                />
                <circle
                  cx="565"
                  cy="128"
                  r="5"
                  fill="#38bdf8"
                  stroke="#1a1c1f"
                  strokeWidth="2"
                  filter="url(#glow-cyan)"
                />
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:col-span-5">
            <div className="space-y-3 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  {t('landing.dashboard.goalProgress')}
                </span>
                <span className="text-sm font-semibold text-[#ff6b00]">
                  82%
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#282a2d]">
                <div className="h-full w-4/5 rounded-full bg-[#ff6b00]" />
              </div>
              <p className="text-sm text-[#9ca3af]">
                {t('landing.dashboard.workoutsCompleted')}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1 rounded-xl border border-white/10 bg-[#1a1c1f] p-5 shadow-ambient">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  {t('landing.hero.dailyActivity')}
                </span>
                <div className="font-display text-2xl font-semibold text-white">
                  8,420
                </div>
                <span className="text-sm text-[#ffb693]">{t('landing.dashboard.stepsToday')}</span>
              </div>
              <div className="space-y-1 rounded-xl border border-white/10 bg-[#1a1c1f] p-5 shadow-ambient">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  {t('landing.hero.aiNutrition')}
                </span>
                <div className="font-display text-2xl font-semibold text-white">
                  1,950
                </div>
                <span className="text-sm text-[#9ca3af]">{t('landing.dashboard.kcalLogged')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DailyPlanner() {
  const { t, landing } = useI18n();
  return (
    <section className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.planner.title')}
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
{t('landing.planner.subtitle')}
          </p>
        </div>
        <div className="lg:col-span-7">
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient-lg">
            {landing.plannerItems.map((item) => (
              <div
                key={item.titleKey}
                className={`flex items-center justify-between rounded-xl p-4 ${
                  item.current
                    ? "border border-white/10 bg-[#1e2023]"
                    : "border border-white/5 bg-[#111317]"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#ff6b00]/15 text-[#ff6b00]">
                    <Icon name={item.icon} />
                  </span>
                  <div>
                    <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                      {item.time}
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {t(item.title)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${
                      item.current
                        ? "bg-[#282a2d] text-[#9ca3af]"
                        : "bg-[#ff6b00]/15 text-[#ffb693]"
                    }`}
                  >
                    {t(item.status)}
                  </span>
                  <button
                    type="button"
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                      item.current
                        ? "bg-[#ff6b00] text-white hover:bg-[#e55f00]"
                        : "border border-white/10 bg-[#1a1c1f] text-[#e2e4e9] hover:bg-[#282a2d]"
                    }`}
                  >
                    {t(item.action)}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Privacy() {
  const { t, landing } = useI18n();
  return (
    <section className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-14 max-w-2xl space-y-3 text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.privacy.title')}
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
{t('landing.privacy.subtitle')}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {landing.privacyCards.map((card) => (
            <div
              key={card.titleKey}
              className="space-y-3 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff6b00]/15 text-[#ff6b00]">
                <Icon name={card.icon} />
              </span>
              <h3 className="font-display text-xl font-semibold text-white">
                {t(card.title)}
              </h3>
              <p className="text-sm leading-5 text-[#9ca3af]">
                {t(card.description)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing({ onAuthAction, isSignedIn }: {
  onAuthAction?: () => void;
  isSignedIn: boolean;
}) {
  const { t, landing } = useI18n();
  return (
    <section id="pricing" className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-16 max-w-2xl space-y-3 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ff6b00]/30 bg-[#ff6b00]/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#ff6b00]">
            <span>{t('landing.pricing.badge')}</span>
          </div>
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.pricing.title')}
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
            {t('landing.pricing.subtitle')}
          </p>
        </div>
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {landing.plans.map((plan) => (
            <div
              key={plan.nameKey}
              className={`flex flex-col justify-between space-y-6 rounded-xl bg-[#1a1c1f] p-6 ${
                plan.featured
                  ? "relative border-2 border-[#ff6b00] shadow-ambient-lg"
                  : "border border-white/10 shadow-ambient"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-white">
                    {t(plan.name)}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${plan.badgeClass}`}
                  >
                    {t(plan.badge)}
                  </span>
                </div>
                <div>
                  <div className="font-display text-2xl font-semibold text-white">
                    {t(plan.price)}
                  </div>
                  {plan.note && <p className="mt-1 text-sm text-[#ffb693]">{t(plan.note)}</p>}
                </div>
                <p className="text-sm leading-5 text-[#9ca3af]">
                  {t(plan.description)}
                </p>
                <ul className="space-y-3 border-t border-white/10 pt-2">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-[#e2e4e9]"
                    >
                      <Icon
                        name="check_circle"
                        size={18}
                        className="text-[#ff6b00]"
                      />
                      <span>{t(feature)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#cta"
                onClick={(event) => {
                  event.preventDefault();
                  onAuthAction?.();
                }}
                className={`inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200 active:scale-95 ${
                  plan.featured
                    ? "bg-[#ff6b00] text-white shadow-primary-glow hover:bg-[#e55f00]"
                    : "border border-white/15 text-white hover:bg-white/10"
                }`}
              >
                {isSignedIn ? t('common.viewAccount') : t(plan.cta)}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ onAuthAction, isSignedIn }: {
  onAuthAction?: () => void;
  isSignedIn: boolean;
}) {
  const { t } = useI18n();
  return (
    <section id="cta" className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="space-y-6 rounded-xl bg-gradient-to-br from-[#ff6b00] to-[#cc5500] p-10 text-center text-white shadow-ambient-lg lg:p-16">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.cta.title')}
          </h2>
          <p className="mx-auto max-w-xl text-lg leading-7 text-white/90">
{t('landing.cta.subtitle')}
          </p>
          <div className="flex flex-col items-center justify-center gap-4 pt-2 sm:flex-row">
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault();
                onAuthAction?.();
              }}
              className="inline-flex w-full items-center justify-center rounded-full bg-[#111317] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#1a1c1f] active:scale-95 sm:w-auto"
            >
              {isSignedIn ? t('common.viewAccount') : t('landing.cta.getStarted')}
            </a>
            <a
              href="#how-it-works"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/40 px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10 active:scale-95 sm:w-auto"
            >
              {t('landing.cta.exploreHowItWorks')}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const { t, landing } = useI18n();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-12 text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            {t('landing.faq.title')}
          </h2>
        </div>
        <div className="space-y-4">
          {landing.faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1c1f]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between p-5 text-left text-sm font-semibold text-white"
                >
                  <span>{t(faq.question)}</span>
                  <Icon
                    name="expand_more"
                    className={`transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#ff6b00]" : "text-[#9ca3af]"
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm leading-5 text-[#9ca3af]">
                    {t(faq.answer)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Footer({ onOpenFaq, onOpenSupport, onOpenPrivacyPolicy, onOpenTermsOfService }: Pick<LandingPageProps, "onOpenFaq" | "onOpenSupport" | "onOpenPrivacyPolicy" | "onOpenTermsOfService">) {
  const { t } = useI18n();
  const navigate = (path: string, handler?: () => void) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!handler || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    window.history.pushState(null, "", path);
    handler();
  };

  return (
    <footer className="w-full border-t border-white/10 bg-[#0c0e11]">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-8 pb-10 md:grid-cols-4">
          <div className="space-y-3">
            <a href="#" className="flex items-center gap-2 font-display text-xl font-bold text-white" aria-label={t('common.home')}>
              <img src="/aivo-logo.svg" alt="AIVO" className="h-7 w-7 object-contain" />
              <span>AIVO</span>
            </a>
            <p className="text-sm text-[#9ca3af]">
              {t('landing.footer.tagline')}
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">{t('landing.footer.product')}</h4>
            <ul className="space-y-2 text-sm text-[#9ca3af]">
              <li>
                <a
                  href="#features"
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  {t('landing.nav.features')}
                </a>
              </li>
              <li>
                <a
                  href="#ai-coach"
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  {t('landing.nav.aiCoach')}
                </a>
              </li>
              <li>
                <a
                  href="#nutrition"
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  {t('landing.nav.nutrition')}
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  {t('landing.nav.howItWorks')}
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">{t('landing.footer.resources')}</h4>
            <ul className="space-y-2 text-sm text-[#9ca3af]">
              <li>
                <a
                  href={POLICY_ROUTES.faq}
                  onClick={navigate(POLICY_ROUTES.faq, onOpenFaq)}
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  {t('common.faq')}
                </a>
              </li>
              <li>
                <a
                  href={POLICY_ROUTES.support}
                  onClick={navigate(POLICY_ROUTES.support, onOpenSupport)}
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  {t('common.support')}
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">{t('landing.footer.legal')}</h4>
            <ul className="space-y-2 text-sm text-[#9ca3af]">
              <li>
                <a href={POLICY_ROUTES.privacyPolicy} onClick={navigate(POLICY_ROUTES.privacyPolicy, onOpenPrivacyPolicy)} className="transition-colors hover:text-[#ff6b00]">
                  {t('common.privacyPolicy')}
                </a>
              </li>
              <li>
                <a href={POLICY_ROUTES.termsOfService} onClick={navigate(POLICY_ROUTES.termsOfService, onOpenTermsOfService)} className="transition-colors hover:text-[#ff6b00]">
                  {t('common.termsOfService')}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-sm text-[#9ca3af]">
            {t('landing.footer.copyright')}
          </p>
        </div>
      </div>
    </footer>
  );
}

export function LandingPage({
  authStatus = "signed-out",
  onOpenLogin,
  onOpenAccount,
  onOpenFaq,
  onOpenSupport,
  onOpenPrivacyPolicy,
  onOpenTermsOfService,
}: LandingPageProps) {
  const isSignedIn = authStatus === "signed-in";
  const onAuthAction = isSignedIn ? onOpenAccount : onOpenLogin;

  return (
    <>
      <Header
        authStatus={authStatus}
        onOpenLogin={onOpenLogin}
        onOpenAccount={onOpenAccount}
      />
      <main>
        <Hero
          isSignedIn={isSignedIn}
          onOpenLogin={onOpenLogin}
          onOpenAccount={onOpenAccount}
        />
        <Features />
        <HowItWorks />
        <AiCoachShowcase />
        <NutritionShowcase />
        <HealthDashboard />
        <DailyPlanner />
        <Privacy />
        <Pricing isSignedIn={isSignedIn} onAuthAction={onAuthAction} />
        <FinalCta isSignedIn={isSignedIn} onAuthAction={onAuthAction} />
        <Faq />
      </main>
      <Footer
        onOpenFaq={onOpenFaq}
        onOpenSupport={onOpenSupport}
        onOpenPrivacyPolicy={onOpenPrivacyPolicy}
        onOpenTermsOfService={onOpenTermsOfService}
      />
    </>
  );
}

export default LandingPage;

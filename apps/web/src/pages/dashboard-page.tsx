import { useI18n } from '../lib/i18n-context.ts';
import { LocaleSwitcher } from '../components/locale-switcher.tsx';
import { Icon } from '../components/layout/icon.tsx';
import type { PublicUser } from '@aivo/contracts';

export type DashboardPageProps = {
  user: PublicUser;
  onSignOut: () => void | Promise<void>;
};

type NavKey = 'dashboard' | 'fitness' | 'nutrition' | 'wellness' | 'goals' | 'reports' | 'settings';

const navKeys: NavKey[] = ['dashboard', 'fitness', 'nutrition', 'wellness', 'goals', 'reports'];

const navIcons: Record<NavKey, string> = {
  dashboard: 'dashboard',
  fitness: 'fitness_center',
  nutrition: 'restaurant',
  wellness: 'self_improvement',
  goals: 'flag',
  reports: 'assessment',
  settings: 'settings',
};

function displayName(user: PublicUser): string {
  const name = user.displayName.trim();
  return name || user.email.split('@')[0] || 'AIVO';
}

export function DashboardPage({ user, onSignOut }: DashboardPageProps) {
  const { t } = useI18n();
  const name = displayName(user);

  return (
    <div className="flex min-h-screen bg-[#111317] text-[#e2e2e6]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[#5a4136]/40 bg-[#1a1c1f] p-4 lg:flex">
        <div className="flex flex-col gap-6">
          <a href="/" className="flex items-center gap-2 px-2 pt-1" aria-label={t('common.home')}>
            <img src="/aivo-logo.svg" alt="AIVO" className="h-8 w-auto object-contain" />
          </a>
          <nav aria-label="Main Navigation" className="flex flex-col gap-1">
            {navKeys.map((key) => (
              <span
                key={key}
                aria-current={key === 'dashboard' ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold leading-5 tracking-[0.02em] ${
                  key === 'dashboard'
                    ? 'bg-[#7b3409] text-[#ffb693]'
                    : 'text-[#e2bfb0]'
                }`}
              >
                <Icon name={navIcons[key]} size={20} className={key === 'dashboard' ? 'text-[#ff6b00]' : ''} />
                <span>{key[0].toUpperCase() + key.slice(1)}</span>
              </span>
            ))}
          </nav>
        </div>
        <div className="space-y-2 border-t border-[#5a4136]/30 pt-4">
          <span className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#e2bfb0]">
            <Icon name="settings" size={20} />
            <span>Settings</span>
          </span>
          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
            <Icon name="account_circle" size={24} className="text-[#ff6b00]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#e2e2e6]">{name}</p>
              <p className="truncate text-xs text-[#e2bfb0]/80">{user.email}</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#5a4136]/40 bg-[#111317]/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center lg:hidden" aria-label={t('common.home')}>
              <img src="/aivo-logo.svg" alt="AIVO" className="h-8 w-auto object-contain" />
            </a>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#e2e2e6] md:text-[28px] md:leading-9">
                {t('dashboard.title')}
              </h1>
              <p className="text-sm text-[#e2bfb0]">{t('dashboard.subtitle')}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LocaleSwitcher className="border-[#5a4136]/40 bg-[#1a1c1f]" />
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#5a4136] bg-[#1a1c1f] px-4 py-2 text-sm font-semibold text-[#e2e2e6] transition-colors hover:bg-[#282a2d]"
            >
              <Icon name="logout" size={18} className="text-[#ff6b00]" />
              <span>{t('mobile.signOut')}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] space-y-6 px-6 pb-10 pt-2">
          <section className="flex flex-col gap-4 rounded-xl border border-[#5a4136]/40 bg-[#1a1c1f] p-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 text-sm text-[#e2bfb0]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5a4136]/50 bg-[#1e2023] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#ff6b00]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b00]" />
                  {t('dashboard.liveBiometrics')}
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#e2e2e6]">
                {t('dashboard.welcome', { name })}
              </h2>
              <p className="text-sm text-[#e2bfb0]">{t('dashboard.welcomeSubtitle')}</p>
            </div>
          </section>

          <section
            aria-label={t('dashboard.noHealthData')}
            className="rounded-xl border border-[#5a4136]/40 bg-[#1a1c1f] p-8 text-center"
          >
            <Icon name="monitoring" size={36} className="text-[#ff6b00]" />
            <h3 className="mt-4 font-display text-lg font-semibold text-[#e2e2e6]">
              {t('dashboard.noHealthData')}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#e2bfb0]">
              {t('dashboard.noHealthDataDescription')}
            </p>
            <p className="mt-4 text-xs text-[#e2bfb0]/70">
              {t('dashboard.insightsUnavailable')}
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}

export default DashboardPage;

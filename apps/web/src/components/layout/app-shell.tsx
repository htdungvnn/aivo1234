import type { ReactNode, CSSProperties } from 'react'

import { Icon } from './icon'
import { Sidebar, type NavKey } from './sidebar'

export type AppShellProps = {
  title: string
  subtitle?: string
  activeNav: NavKey
  onNavigate?: (key: NavKey) => void
  headerActions?: ReactNode
  scroll?: boolean
  children: ReactNode
}

export function AppShell({
  title,
  subtitle,
  activeNav,
  onNavigate,
  headerActions,
  scroll = true,
  children,
}: AppShellProps) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#111317] text-[#e2e2e6]">
      <Sidebar activeNav={activeNav} onNavigate={onNavigate} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#111317]">
        <header className="flex w-full shrink-0 items-center justify-between border-b border-[#5a4136] bg-[#111317] px-6 py-4">
          <div className="flex flex-col">
            <h1 className="font-display text-[28px] font-bold leading-9 tracking-[-0.01em] text-[#e2e2e6]">
              {title}
            </h1>
            {subtitle && <p className="text-sm leading-5 text-[#e2bfb0]">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-3">
            {headerActions}
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-[#5a4136] bg-[#1a1c1f] px-4 py-2 text-sm font-semibold leading-5 tracking-[0.02em] text-[#e2e2e6] transition-all duration-200 hover:bg-[#282a2d] active:scale-[0.98]"
            >
              <Icon name="calendar_today" size={18} className="text-[#ff6b00]" />
              <span>Date Range</span>
            </button>
            <button
              type="button"
              aria-label="Notifications"
              className="rounded-lg p-2 text-[#e2bfb0] transition-all duration-200 hover:bg-[#282a2d] hover:text-[#e2e2e6] active:scale-[0.98]"
            >
              <Icon name="notifications" size={22} />
            </button>
            <button
              type="button"
              aria-label="Toggle Theme"
              className="rounded-lg p-2 text-[#e2bfb0] transition-all duration-200 hover:bg-[#282a2d] hover:text-[#e2e2e6] active:scale-[0.98]"
            >
              <Icon name="dark_mode" size={22} />
            </button>
            <button
              type="button"
              aria-label="Alex user avatar"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#5a4136] bg-[#282a2d] text-[#e2bfb0] transition-all duration-200 hover:border-[#ff6b00]"
            >
              <Icon name="account_circle" size={22} />
            </button>
          </div>
        </header>

        <main
          className="min-h-0 flex-1 bg-[#111317] p-6"
          style={scroll ? ({ overflowY: 'auto' } satisfies CSSProperties) : undefined}
        >
          {children}
        </main>
      </div>
    </div>
  )
}

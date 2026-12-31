import { Icon } from './icon'

export type NavKey =
  | 'dashboard'
  | 'fitness'
  | 'nutrition'
  | 'wellness'
  | 'goals'
  | 'reports'
  | 'settings'
  | 'profile'

type NavItem = {
  key: NavKey
  label: string
  icon: string
}

const primaryNav: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { key: 'fitness', label: 'Fitness', icon: 'fitness_center' },
  { key: 'nutrition', label: 'Nutrition', icon: 'restaurant' },
  { key: 'wellness', label: 'Wellness', icon: 'self_improvement' },
  { key: 'goals', label: 'Goals', icon: 'flag' },
  { key: 'reports', label: 'Reports', icon: 'assessment' },
]

const secondaryNav: NavItem[] = [
  { key: 'settings', label: 'Settings', icon: 'settings' },
  { key: 'profile', label: 'Alex (alex@aivo.health)', icon: 'account_circle' },
]

export type SidebarProps = {
  activeNav: NavKey
  onNavigate?: (key: NavKey) => void
}

function NavLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem
  active: boolean
  onNavigate?: (key: NavKey) => void
}) {
  return (
    <a
      href={`#${item.key}`}
      aria-current={active ? 'page' : undefined}
      onClick={(event) => {
        if (onNavigate) {
          event.preventDefault()
          onNavigate(item.key)
        }
      }}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 active:scale-[0.98] ${
        active
          ? 'bg-[#7b3409] font-semibold text-[#ffb693]'
          : 'text-[#e2bfb0] hover:bg-[#282a2d] hover:text-[#e2e2e6]'
      }`}
    >
      <Icon name={item.icon} size={20} />
      <span
        className={
          item.key === 'profile'
            ? 'truncate text-sm leading-5'
            : 'text-sm font-semibold leading-5 tracking-[0.02em]'
        }
      >
        {item.label}
      </span>
    </a>
  )
}

export function Sidebar({ activeNav, onNavigate }: SidebarProps) {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col justify-between border-r border-[#5a4136] bg-[#1a1c1f] p-4">
      <div className="flex flex-col gap-6">
        <div className="flex items-center px-2 pt-1">
          <img src="/aivo-logo.svg" alt="AIVO" className="h-10 w-auto object-contain" />
        </div>

        <nav aria-label="Main Navigation" className="flex flex-col gap-1">
          {primaryNav.map((item) => (
            <NavLink
              key={item.key}
              item={item}
              active={activeNav === item.key}
              onNavigate={onNavigate}
            />
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-1 border-t border-[#5a4136] pt-4">
        {secondaryNav.map((item) => (
          <NavLink
            key={item.key}
            item={item}
            active={activeNav === item.key}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </aside>
  )
}

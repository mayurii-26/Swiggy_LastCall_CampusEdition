import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ChevronDown,
  GraduationCap,
  Leaf,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Store,
  X,
  Check,
  Wifi,
  WifiOff,
} from 'lucide-react'
import type { HealthResponse, Restaurant, User, UserRole } from '../../types'
import { CAMPUSES, ROLE_META, ROLE_NAV_ITEMS, type CampusOption } from '../../lib/navigation'
import { cleanDisplayLabel } from '../../lib/format'
import { NotificationPopover } from './NotificationPopover'
import { SearchModal } from './SearchModal'

interface AppShellProps {
  currentUser: User | null
  demoUsers: User[]
  campus: CampusOption
  activeRoute: string
  health: HealthResponse | null
  healthError: boolean
  onCampusChange: (campus: CampusOption) => void
  onRoleChange: (role: UserRole) => void
  onUserChange: (user: User) => void
  onNavigate: (routeId: string) => void
  onGlobalSearch: (query: string) => void
  onSelectRestaurant: (restaurant: Restaurant) => void
  onRefreshHealth: () => void
  children: ReactNode
}

const ROLE_ICON: Record<UserRole, typeof GraduationCap> = {
  STUDENT: GraduationCap,
  PARTNER: Store,
  ADMIN: ShieldCheck,
}

export function AppShell({
  currentUser,
  demoUsers,
  campus,
  activeRoute,
  health,
  healthError,
  onCampusChange,
  onRoleChange,
  onUserChange,
  onNavigate,
  onGlobalSearch,
  onSelectRestaurant,
  onRefreshHealth,
  children,
}: AppShellProps) {
  const role: UserRole = currentUser?.role ?? 'STUDENT'
  const navItems = ROLE_NAV_ITEMS[role]
  const usesSidebar = role === 'PARTNER' || role === 'ADMIN'

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [campusOpen, setCampusOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  const campusRef = useRef<HTMLDivElement>(null)
  const accountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (campusRef.current && !campusRef.current.contains(e.target as Node)) {
        setCampusOpen(false)
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const initials = (currentUser?.name || 'LC')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#142620]">
      {/* Shared Top Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E0D9CA] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Mobile drawer button + Brand + Campus Selector */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E0D9CA] text-[#4B5B54] hover:bg-[#F5F1E8] lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              onClick={() => onNavigate(ROLE_META[role].defaultRoute)}
              className="flex shrink-0 items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#173F35] text-[#F5F1E8] shadow-xs">
                <Leaf className="h-4.5 w-4.5 text-[#A8BDA5]" />
              </div>
              <div className="leading-none">
                <div className="font-display text-[15px] font-extrabold tracking-tight text-[#142620]">
                  Last<span className="text-[#C47C5A]">Call</span>
                </div>
                <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B7B73]">
                  Campus Edition
                </div>
              </div>
            </button>

            <div className="hidden h-6 w-px bg-[#E0D9CA] md:block" />

            {/* Campus Selector */}
            <div className="relative hidden md:block" ref={campusRef}>
              <button
                onClick={() => setCampusOpen((o) => !o)}
                className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-left transition hover:bg-[#EDE8DC] cursor-pointer"
              >
                <MapPin className="h-4 w-4 shrink-0 text-[#C47C5A]" />
                <div className="leading-tight">
                  <div className="flex items-center gap-1 text-xs font-bold text-[#142620]">
                    <span>{campus.shortName}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-[#6B7B73]" />
                  </div>
                  <div className="text-[11px] font-medium text-[#6B7B73]">{campus.city}</div>
                </div>
              </button>

              {campusOpen && (
                <div className="absolute left-0 mt-2 w-72 overflow-hidden rounded-2xl border border-[#E0D9CA] bg-white shadow-xl z-50">
                  <div className="border-b border-[#E0D9CA] px-4 py-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B7B73]">
                      Select Campus
                    </p>
                  </div>
                  <div className="p-1.5">
                    {CAMPUSES.map((c) => {
                      const active = c.id === campus.id
                      return (
                        <button
                          key={c.id}
                          onClick={() => {
                            onCampusChange(c)
                            setCampusOpen(false)
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition cursor-pointer ${
                            active ? 'bg-[#EEF3EC]' : 'hover:bg-[#F5F1E8]'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#142620]">{c.name}</p>
                            <p className="text-[11px] text-[#6B7B73]">{c.outletsLabel}</p>
                          </div>
                          {active && <Check className="h-4 w-4 text-[#173F35]" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center: Student Horizontal Nav OR Global Search */}
          {!usesSidebar ? (
            <nav className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => {
                const active = activeRoute === item.id
                const isPrimaryModule = item.id === 'discover' || item.id === 'runway'
                const activeClass =
                  item.id === 'discover'
                    ? 'bg-[#C47C5A] text-white shadow-xs'
                    : item.id === 'runway'
                      ? 'bg-[#173F35] text-[#F5F1E8] shadow-xs'
                      : 'bg-[#EEF3EC] text-[#173F35]'
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`rounded-xl px-3.5 py-2 text-[13px] font-semibold transition cursor-pointer whitespace-nowrap ${
                      active
                        ? activeClass
                        : isPrimaryModule
                          ? 'text-[#142620] hover:bg-[#EDE8DC] border border-[#E0D9CA] bg-[#FAF8F4]'
                          : 'text-[#4B5B54] hover:bg-[#EDE8DC] hover:text-[#142620]'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </nav>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 w-full max-w-sm items-center justify-between gap-2 rounded-xl border border-[#E0D9CA] bg-[#F5F1E8] px-3 text-xs text-[#6B7B73] transition hover:border-[#A8BDA5] lg:flex cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                Search meals, drops, or outlets...
              </span>
              <kbd className="rounded border border-[#E0D9CA] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#4B5B54]">
                ⌘K
              </kbd>
            </button>
          )}

          {/* Right: Search Icon (Student / mobile), Role Switcher, Notifications, Account */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border border-[#E0D9CA] bg-white text-[#4B5B54] transition hover:bg-[#F5F1E8] hover:text-[#142620] cursor-pointer ${
                usesSidebar ? 'lg:hidden' : ''
              }`}
              aria-label="Search campus meals"
              title="Search (Ctrl+K)"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Role Switcher */}
            <div className="hidden items-center rounded-xl border border-[#E0D9CA] bg-[#EDE8DC] p-0.5 sm:flex">
              {(['STUDENT', 'PARTNER', 'ADMIN'] as UserRole[]).map((r) => {
                const Icon = ROLE_ICON[r]
                const active = role === r
                return (
                  <button
                    key={r}
                    onClick={() => onRoleChange(r)}
                    className={`inline-flex items-center gap-1.5 rounded-[9px] px-2.5 py-1 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#142620] shadow-[0_1px_2px_rgba(20,38,32,0.08)]'
                        : 'text-[#4B5B54] hover:text-[#142620]'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#173F35]' : ''}`} />
                    {r === 'PARTNER' ? (
                      <>
                        <span className="xl:hidden">Partner</span>
                        <span className="hidden xl:inline">Restaurant Partner</span>
                      </>
                    ) : r === 'STUDENT' ? (
                      'Student'
                    ) : (
                      'Admin'
                    )}
                  </button>
                )
              })}
            </div>

            <NotificationPopover role={role} />

            {/* Profile / Account Menu */}
            <div className="relative" ref={accountRef}>
              <button
                onClick={() => setAccountOpen((o) => !o)}
                className="flex items-center gap-2 rounded-xl border border-[#E0D9CA] bg-white p-1 pr-2 transition hover:bg-[#F5F1E8] cursor-pointer"
                aria-label="Account menu"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#173F35] text-[11px] font-bold text-[#F5F1E8]">
                  {initials}
                </div>
                <ChevronDown className="hidden h-3.5 w-3.5 text-[#6B7B73] sm:block" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-[#E0D9CA] bg-white shadow-xl z-50">
                  {currentUser && (
                    <div className="border-b border-[#E0D9CA] bg-[#F5F1E8] px-4 py-3">
                      <p className="text-sm font-bold text-[#142620]">
                        {cleanDisplayLabel(currentUser.name)}
                      </p>
                      <p className="text-xs text-[#4B5B54]">
                        {cleanDisplayLabel(currentUser.campus_unit)}
                      </p>
                      <button
                        onClick={onRefreshHealth}
                        className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                          health && !healthError
                            ? 'border-[#C7D6C4] bg-[#EEF3EC] text-[#173F35]'
                            : 'border-[#E6C5BA] bg-[#FBF1EB] text-[#A3422E]'
                        }`}
                      >
                        {health && !healthError ? (
                          <>
                            <Wifi className="h-3 w-3" />
                            API Connected • SQLite
                          </>
                        ) : (
                          <>
                            <WifiOff className="h-3 w-3" />
                            Backend Offline — Retry
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  <div className="px-3 pt-2.5 pb-1">
                    <p className="px-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6B7B73]">
                      Switch Account
                    </p>
                  </div>
                  <div className="max-h-64 space-y-0.5 overflow-y-auto p-1.5">
                    {demoUsers.map((u) => {
                      const selected = u.id === currentUser?.id
                      return (
                        <button
                          key={u.id}
                          onClick={() => {
                            onUserChange(u)
                            setAccountOpen(false)
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition cursor-pointer ${
                            selected ? 'bg-[#EEF3EC]' : 'hover:bg-[#F5F1E8]'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <p className="truncate text-xs font-bold text-[#142620]">
                              {cleanDisplayLabel(u.name)}
                            </p>
                            <p className="truncate text-[11px] text-[#6B7B73]">
                              {cleanDisplayLabel(u.campus_unit)}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full border border-[#E0D9CA] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#4B5B54]">
                            {u.role === 'STUDENT'
                              ? 'Student'
                              : u.role === 'PARTNER'
                                ? 'Restaurant Partner'
                                : 'Admin'}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Body Frame */}
      <div className="mx-auto flex max-w-[1440px]">
        {/* Persistent Sidebar for Partner & Admin (Desktop) */}
        {usesSidebar && (
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r border-[#E0D9CA] bg-white p-4 lg:flex">
            <div className="mb-4 rounded-xl bg-[#F5F1E8] border border-[#E0D9CA] px-3 py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C47C5A]">
                {ROLE_META[role].badge}
              </p>
              <p className="mt-0.5 font-display text-sm font-bold text-[#142620]">
                {ROLE_META[role].label}
              </p>
              <p className="text-[11px] text-[#6B7B73]">{campus.shortName}</p>
            </div>

            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const active = activeRoute === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#EEF3EC] text-[#173F35] border border-[#C7D6C4]'
                        : 'text-[#4B5B54] border border-transparent hover:bg-[#F5F1E8] hover:text-[#142620]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#173F35]' : ''}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                )
              })}
            </nav>

            <div className="mt-auto border-t border-[#E0D9CA] pt-3">
              <div className="flex items-center justify-between px-1 text-[11px] font-medium text-[#6B7B73]">
                <span>Backend status</span>
                <button
                  onClick={onRefreshHealth}
                  className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                    health && !healthError ? 'text-[#173F35]' : 'text-[#A3422E]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      health && !healthError ? 'bg-[#173F35]' : 'bg-[#A3422E]'
                    }`}
                  />
                  {health && !healthError ? 'Live' : 'Offline'}
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* Main Content Slot */}
        <main
          className={`min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 ${
            !usesSidebar ? 'pb-24 lg:pb-12' : 'pb-12'
          }`}
        >
          <div className={usesSidebar ? 'mx-auto max-w-6xl' : 'mx-auto max-w-7xl'}>
            {children}
            <footer className="mt-12 border-t border-[#E0D9CA] pt-4 text-[11px] leading-relaxed text-[#6B7B73] flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-[#4B5B54]">
                LastCall – Campus Edition · Good food. Better prices. Less waste.
              </span>
              <span>
                Prototype using seeded sample data and simulated payments (no real charge).
              </span>
            </footer>
          </div>
        </main>
      </div>

      {/* Student Mobile Bottom Navigation */}
      {!usesSidebar && (
        <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[#E0D9CA] bg-white px-2 lg:hidden">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeRoute === item.id
            const activeColor = item.id === 'discover' ? 'text-[#C47C5A]' : 'text-[#173F35]'
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  active ? activeColor : 'text-[#6B7B73]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.shortLabel || item.label}</span>
              </button>
            )
          })}
        </nav>
      )}

      {/* Mobile Slide-Over Navigation Drawer (All Roles) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="fixed inset-0 bg-[#142620]/40" />
          <div
            className="relative flex w-80 max-w-[85vw] flex-col bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E0D9CA] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#173F35] text-[#F5F1E8]">
                  <Leaf className="h-4 w-4 text-[#A8BDA5]" />
                </div>
                <span className="font-display text-base font-extrabold text-[#142620]">
                  Last<span className="text-[#C47C5A]">Call</span>
                </span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5B54] hover:bg-[#EDE8DC]"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Role switcher inside drawer */}
            <div className="mt-4">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6B7B73]">
                Workspace Role
              </p>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#EDE8DC] p-1">
                {(['STUDENT', 'PARTNER', 'ADMIN'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      onRoleChange(r)
                      setMobileMenuOpen(false)
                    }}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      role === r ? 'bg-white text-[#142620] shadow-xs' : 'text-[#4B5B54]'
                    }`}
                  >
                    {r === 'PARTNER' ? 'Partner' : r === 'STUDENT' ? 'Student' : 'Admin'}
                  </button>
                ))}
              </div>
            </div>

            {/* Campus selector inside drawer */}
            <div className="mt-4">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6B7B73]">
                Campus
              </p>
              <select
                value={campus.id}
                onChange={(e) => {
                  const found = CAMPUSES.find((c) => c.id === e.target.value)
                  if (found) onCampusChange(found)
                }}
                className="w-full rounded-xl border border-[#E0D9CA] bg-[#F5F1E8] px-3 py-2 text-xs font-semibold text-[#142620] outline-none"
              >
                {CAMPUSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Nav links */}
            <nav className="mt-5 flex-1 space-y-1">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6B7B73]">
                {ROLE_META[role].label} Navigation
              </p>
              {navItems.map((item) => {
                const Icon = item.icon
                const active = activeRoute === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id)
                      setMobileMenuOpen(false)
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-[#EEF3EC] text-[#173F35] border border-[#C7D6C4]'
                        : 'text-[#4B5B54] hover:bg-[#F5F1E8]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectQuery={onGlobalSearch}
        onSelectRestaurant={onSelectRestaurant}
      />
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { Terminal } from 'lucide-react'
import type { HealthResponse, Restaurant, User, UserRole } from './types'
import { api } from './lib/api'
import { CAMPUSES, ROLE_META, ROLE_NAV_ITEMS, type CampusOption } from './lib/navigation'
import { AppShell } from './components/layout/AppShell'
import { ToastContainer, type ToastMessage } from './components/Toast'
import { ErrorState, LoadingState } from './components/ui'
import { StudentHomePage } from './pages/student/StudentHomePage'
import { DiscoverPage } from './pages/student/DiscoverPage'
import { MyReservationsPage } from './pages/student/MyReservationsPage'
import { HowItWorksPage } from './pages/student/HowItWorksPage'
import { FoodRunwayHost } from './food-runway/FoodRunwayHost'
import { PartnerWorkspace } from './pages/partner/PartnerWorkspace'
import { AdminWorkspace } from './pages/admin/AdminWorkspace'

const USER_STORAGE_KEY = 'lastcall_demo_user_id'
const CAMPUS_STORAGE_KEY = 'lastcall_campus_id'

function getInitialRouteForRole(role: UserRole): string {
  const hash = window.location.hash.replace(/^#\/?/, '')
  const [hashRole, hashPage] = hash.split('/')
  if (hashRole?.toUpperCase() === role && ROLE_NAV_ITEMS[role].some((n) => n.id === hashPage)) {
    return hashPage
  }
  return ROLE_META[role].defaultRoute
}

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [healthError, setHealthError] = useState(false)
  const [demoUsers, setDemoUsers] = useState<User[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [activeRoute, setActiveRoute] = useState<string>('home')
  const [pendingSearch, setPendingSearch] = useState<string>('')
  const [campus, setCampus] = useState<CampusOption>(() => {
    const saved = localStorage.getItem(CAMPUS_STORAGE_KEY)
    return CAMPUSES.find((c) => c.id === saved) || CAMPUSES[0]
  })
  const [booting, setBooting] = useState(true)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const lastLastCallRouteRef = useRef<string>('home')

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    setToasts((prev) => [...prev, { id, type, text }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const fetchHealth = useCallback(async () => {
    try {
      const h = await api.health()
      setHealth(h)
      setHealthError(false)
      return true
    } catch {
      setHealth(null)
      setHealthError(true)
      return false
    }
  }, [])

  const navigate = useCallback(
    (routeId: string, roleOverride?: UserRole) => {
      const targetRole = roleOverride ?? currentUser?.role ?? 'STUDENT'
      if (targetRole === 'STUDENT' && routeId !== 'runway') {
        lastLastCallRouteRef.current = routeId
      }
      setActiveRoute(routeId)
      window.location.hash = `#/${targetRole.toLowerCase()}/${routeId}`
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [currentUser?.role],
  )

  const bootstrap = useCallback(async () => {
    setBooting(true)
    const ok = await fetchHealth()
    if (!ok) {
      setBooting(false)
      return
    }
    try {
      const users = await api.getDemoUsers()
      setDemoUsers(users)

      // Check URL hash role first, else saved user, else STUDENT
      const hashRole = window.location.hash.replace(/^#\/?/, '').split('/')[0]?.toUpperCase()
      const validHashRole: UserRole | null =
        hashRole === 'STUDENT' || hashRole === 'PARTNER' || hashRole === 'ADMIN' ? hashRole : null

      const savedId = Number(localStorage.getItem(USER_STORAGE_KEY))
      const savedUser = users.find((u) => u.id === savedId)

      const loggedIn = validHashRole
        ? await api.demoLogin({ role: validHashRole })
        : savedUser
          ? await api.demoLogin({ user_id: savedUser.id })
          : await api.demoLogin({ role: 'STUDENT' })

      setCurrentUser(loggedIn)
      localStorage.setItem(USER_STORAGE_KEY, String(loggedIn.id))
      const initialRoute = getInitialRouteForRole(loggedIn.role)
      setActiveRoute(initialRoute)
      window.location.hash = `#/${loggedIn.role.toLowerCase()}/${initialRoute}`
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to initialize session')
    } finally {
      setBooting(false)
    }
  }, [fetchHealth, notify])

  useEffect(() => {
    bootstrap()
  }, [bootstrap])

  // Sync browser back/forward navigation
  useEffect(() => {
    function onHashChange() {
      if (!currentUser) return
      const [hRole, hPage] = window.location.hash.replace(/^#\/?/, '').split('/')
      if (
        hRole?.toUpperCase() === currentUser.role &&
        ROLE_NAV_ITEMS[currentUser.role].some((n) => n.id === hPage)
      ) {
        if (currentUser.role === 'STUDENT' && hPage !== 'runway') {
          lastLastCallRouteRef.current = hPage
        }
        setActiveRoute(hPage)
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [currentUser])

  function handleCampusChange(nextCampus: CampusOption) {
    setCampus(nextCampus)
    localStorage.setItem(CAMPUS_STORAGE_KEY, nextCampus.id)
    notify('success', `Switched campus to ${nextCampus.name}`)
  }

  async function handleRoleChange(role: UserRole) {
    if (currentUser?.role === role) return
    try {
      const loggedIn = await api.demoLogin({ role })
      setCurrentUser(loggedIn)
      localStorage.setItem(USER_STORAGE_KEY, String(loggedIn.id))
      navigate(ROLE_META[role].defaultRoute, role)
      notify('success', `Switched to ${ROLE_META[role].label} (${loggedIn.name})`)
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not switch role')
    }
  }

  async function handleUserChange(user: User) {
    try {
      const loggedIn = await api.demoLogin({ user_id: user.id })
      setCurrentUser(loggedIn)
      localStorage.setItem(USER_STORAGE_KEY, String(loggedIn.id))
      navigate(ROLE_META[loggedIn.role].defaultRoute, loggedIn.role)
      notify('success', `Signed in as ${loggedIn.name}`)
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not switch account')
    }
  }

  function handleGlobalSearch(query: string) {
    if (currentUser?.role === 'STUDENT') {
      setPendingSearch(query)
      navigate('discover')
    } else if (currentUser?.role === 'PARTNER') {
      navigate('listings')
    } else {
      navigate('listings')
    }
  }

  function handleSelectRestaurant(restaurant: Restaurant) {
    if (currentUser?.role === 'STUDENT') {
      setPendingSearch(restaurant.name)
      navigate('discover')
    } else if (currentUser?.role === 'ADMIN') {
      navigate('restaurants')
    } else {
      navigate('overview')
    }
  }

  // When in Student → Food Runway, mount the original standalone Food Runway experience
  // directly (full screen, unmodified UI/UX/state) with a clean return link back to LastCall.
  if (!booting && !healthError && currentUser?.role === 'STUDENT' && activeRoute === 'runway') {
    return (
      <FoodRunwayHost
        onBack={() => navigate(lastLastCallRouteRef.current || 'home', 'STUDENT')}
      />
    )
  }

  return (
    <AppShell
      currentUser={currentUser}
      demoUsers={demoUsers}
      campus={campus}
      activeRoute={activeRoute}
      health={health}
      healthError={healthError}
      onCampusChange={handleCampusChange}
      onRoleChange={handleRoleChange}
      onUserChange={handleUserChange}
      onNavigate={navigate}
      onGlobalSearch={handleGlobalSearch}
      onSelectRestaurant={handleSelectRestaurant}
      onRefreshHealth={fetchHealth}
    >
      {booting ? (
        <LoadingState label="Starting LastCall – Campus Edition..." />
      ) : healthError || !currentUser ? (
        <div className="mx-auto max-w-xl space-y-4 py-8">
          <ErrorState
            title="Cannot reach FastAPI backend"
            message={`Expected API health endpoint at ${api.baseUrl}/api/health. Ensure the backend server is running and retry.`}
            onRetry={bootstrap}
          />
          <div className="rounded-2xl border border-[#E0D9CA] bg-white p-4 text-xs text-[#4B5B54]">
            <div className="mb-1.5 flex items-center gap-1.5 font-bold text-[#142620]">
              <Terminal className="h-3.5 w-3.5 text-[#173F35]" />
              Run backend locally:
            </div>
            <code className="block rounded-xl bg-[#F5F1E8] border border-[#E8E2D5] p-3 font-mono text-[#142620]">
              cd backend && .venv\Scripts\Activate.ps1 && uvicorn app.main:app --reload --port 8000
            </code>
          </div>
        </div>
      ) : currentUser.role === 'STUDENT' ? (
        activeRoute === 'discover' ? (
          <DiscoverPage
            currentUser={currentUser}
            campus={campus}
            initialSearch={pendingSearch}
            onClearInitialSearch={() => setPendingSearch('')}
            onNavigate={navigate}
            notify={notify}
            onDataChange={fetchHealth}
          />
        ) : activeRoute === 'reservations' ? (
          <MyReservationsPage
            currentUser={currentUser}
            onNavigate={navigate}
            notify={notify}
            onDataChange={fetchHealth}
          />
        ) : activeRoute === 'how-it-works' ? (
          <HowItWorksPage onNavigate={navigate} />
        ) : (
          <StudentHomePage
            currentUser={currentUser}
            campus={campus}
            onNavigate={navigate}
            notify={notify}
            onDataChange={fetchHealth}
          />
        )
      ) : currentUser.role === 'PARTNER' ? (
        <PartnerWorkspace
          currentUser={currentUser}
          activeRoute={activeRoute}
          onNavigate={navigate}
          notify={notify}
          onDataChange={fetchHealth}
        />
      ) : (
        <AdminWorkspace
          campus={campus}
          activeRoute={activeRoute}
          onNavigate={navigate}
          notify={notify}
          onDataChange={fetchHealth}
        />
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </AppShell>
  )
}

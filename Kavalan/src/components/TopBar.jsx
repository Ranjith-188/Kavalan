import { Link, NavLink, useNavigate } from 'react-router-dom'
import { topNavItems } from '../data/mockData'
import { useAppState } from '../context/AppStateContext'
import { useAuth } from '../context/AuthContext'
import { usePwaInstall } from '../hooks/usePwaInstall'

function TopBar({ onEmergency, emergencyLoading = false }) {
  const { language, isOfflineMode, isBrowserOnline, offlineForced, toggleOfflineMode } = useAppState()
  const { user, signOut } = useAuth()
  const { canInstall, promptInstall } = usePwaInstall()
  const navigate = useNavigate()

  const role = user?.role || 'student'
  const isAdmin = role === 'admin'
  const isVolunteer = role === 'volunteer'

  const navLabels = {
    '/dashboard': { en: 'Dashboard', ta: 'டாஷ்போர்ட்' },
    '/map-view': { en: 'Map View', ta: 'வரைபடம்' },
    '/reports': { en: 'Reports', ta: 'அறிக்கைகள்' },
    '/forecast': { en: '72hr Forecast', ta: '72 மணி கணிப்பு' },
    '/profile': { en: 'Profile', ta: 'சுயவிவரம்' },
  }

  // Filter which nav items are allowed based on role
  const allowedPaths = ['/dashboard', '/map-view', '/profile', '/forecast']
  if (isAdmin || isVolunteer) {
    allowedPaths.push('/reports')
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/login')
    } catch {
      // silently fail
    }
  }

  return (
    <header className="panel flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-extrabold tracking-tight text-[var(--teal)]">
          KAVALAN | காவலன்
        </h1>
        <nav className="flex items-center gap-2">
          {topNavItems
            .filter((item) => allowedPaths.includes(item.path))
            .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
                  isActive
                    ? 'bg-[rgba(0,201,177,0.18)] text-[var(--teal)] glow-teal'
                    : 'bg-[rgba(16,34,66,0.7)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              {navLabels[item.path]?.[language] ?? item.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-3">
        {canInstall && (
          <button
            onClick={promptInstall}
            className="rounded-md bg-[rgba(0,201,177,0.18)] px-3 py-2 text-xs font-bold uppercase tracking-wide text-[var(--teal)]"
            title={language === 'ta' ? 'இந்த பயன்பாட்டை நிறுவவும்' : 'Install this app'}
          >
            {language === 'ta' ? 'நிறுவ' : 'Install'}
          </button>
        )}

        {/* Auth: Sign In or Sign Out */}
        {user ? (
          <div className="flex items-center gap-2">
            <span
              className="max-w-[120px] truncate rounded-md bg-[rgba(0,201,177,0.1)] px-2 py-1.5 text-[11px] font-bold text-[var(--teal)]"
              title={`${user.email} (${role})`}
            >
              {user.email}
            </span>
            <button
              onClick={handleSignOut}
              className="rounded-md bg-[rgba(255,71,87,0.14)] px-3 py-2 text-xs font-bold uppercase tracking-wide text-[var(--red)] transition hover:bg-[rgba(255,71,87,0.25)]"
            >
              {language === 'ta' ? 'வெளியேறு' : 'Sign Out'}
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="rounded-md bg-[rgba(0,201,177,0.14)] px-3 py-2 text-xs font-bold uppercase tracking-wide text-[var(--teal)]"
          >
            {language === 'ta' ? 'உள்நுழை' : 'Sign In'}
          </Link>
        )}

        <button
          onClick={toggleOfflineMode}
          className={`rounded-md px-3 py-2 text-xs font-bold uppercase tracking-wide ${
            isOfflineMode
              ? 'bg-[rgba(255,71,87,0.18)] text-[var(--red)]'
              : 'bg-[rgba(0,201,177,0.15)] text-[var(--teal)]'
          }`}
          title={
            offlineForced
              ? language === 'ta'
                ? 'கையேடு ஆஃப்லைன் இயக்கம்'
                : 'Manual offline override'
              : language === 'ta'
                ? 'உலாவி இணைப்பு நிலை'
                : 'Using browser network status'
          }
        >
          {language === 'ta'
            ? isOfflineMode
              ? 'ஆஃப்லைன் இயங்குகிறது'
              : 'ஆன்லைன்'
            : isOfflineMode
              ? 'Offline Mode Active'
              : 'Online'}
        </button>
        <span className="text-[11px] text-[var(--text-muted)]">
          {isBrowserOnline ? (language === 'ta' ? 'இணைப்பு: சரி' : 'Link: OK') : (language === 'ta' ? 'இணைப்பு: துண்டிப்பு' : 'Link: Down')}
        </span>
        {isAdmin && (
          <button
            onClick={onEmergency}
            disabled={emergencyLoading}
            className="rounded-md bg-[rgba(255,71,87,0.15)] px-3 py-2 text-xs font-bold text-[var(--red)] disabled:opacity-60"
          >
            {language === 'ta' ? 'அவசரம்' : 'Emergency'}
          </button>
        )}
      </div>
    </header>
  )
}

export default TopBar

import { useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Forecast from './pages/Forecast'
import LoginPage from './pages/LoginPage'
import MapView from './pages/MapView'
import Reports from './pages/Reports'
import StudentProfile from './pages/StudentProfile'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import { getAllRisk, triggerWardAlert } from './services/riskApi'
import { useAuth } from './context/AuthContext'

function SmsModal({ isOpen, onClose, onSend, loading }) {
  const [phone, setPhone] = useState('+91')

  if (!isOpen) return null

  const handleSend = () => {
    const cleaned = phone.replace(/\s/g, '')
    if (cleaned.length < 10) return
    onSend(cleaned)
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[rgba(3,8,18,0.85)]" onClick={onClose}>
      <div
        className="panel relative w-full max-w-[420px] p-6"
        onClick={(e) => e.stopPropagation()}
        style={{ boxShadow: '0 0 60px rgba(255,71,87,0.3), 0 0 0 1px rgba(255,71,87,0.15)' }}
      >
        {/* Decorative pulse */}
        <div
          className="absolute inset-0 rounded-[10px] opacity-20"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(255,71,87,0.3) 0%, transparent 70%)',
            animation: 'pulse-red 2s ease-in-out infinite',
          }}
        />

        <div className="relative">
          <div className="text-center">
            <p className="text-4xl">🚨</p>
            <h3 className="mt-2 text-lg font-extrabold text-[var(--red)]">
              Emergency SMS Alert
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Send a real-time flood alert via SMS to a phone number
            </p>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-xs font-semibold text-[var(--text-muted)]">
              Recipient Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full rounded-md bg-[rgba(4,12,24,0.8)] px-3 py-3 text-base font-bold outline-none ring-1 ring-[rgba(255,71,87,0.15)] transition focus:ring-[rgba(255,71,87,0.5)]"
            />
            <p className="mt-1.5 text-[10px] text-[var(--text-muted)]">
              Include country code (e.g. +91 for India). Twilio trial accounts can only send to verified numbers.
            </p>
          </div>

          <div className="mt-5 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 rounded-md bg-[rgba(122,143,168,0.12)] py-3 text-sm font-bold text-[var(--text-muted)] transition hover:bg-[rgba(122,143,168,0.2)]"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={loading || phone.replace(/\s/g, '').length < 10}
              className="flex-1 rounded-md bg-[var(--red)] py-3 text-sm font-extrabold text-white shadow-[0_0_20px_rgba(255,71,87,0.4)] transition hover:shadow-[0_0_32px_rgba(255,71,87,0.6)] disabled:opacity-50"
            >
              {loading ? 'Sending SMS...' : '📲 Send Alert SMS'}
            </button>
          </div>

          <button
            onClick={() => { onSend(null) }}
            disabled={loading}
            className="mt-3 w-full rounded-md bg-[rgba(255,179,0,0.12)] py-2.5 text-xs font-bold text-[var(--amber)] transition hover:bg-[rgba(255,179,0,0.2)] disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Trigger Alert Without SMS'}
          </button>
        </div>
      </div>
    </div>
  )
}

function AppShell() {
  const [emergencyMessage, setEmergencyMessage] = useState('')
  const [emergencyLoading, setEmergencyLoading] = useState(false)
  const [smsModalOpen, setSmsModalOpen] = useState(false)

  const openEmergencyModal = () => {
    if (emergencyLoading) return
    setSmsModalOpen(true)
  }

  const handleEmergencySend = async (phoneNumber) => {
    setSmsModalOpen(false)
    setEmergencyLoading(true)
    try {
      const wards = await getAllRisk()
      const highestRiskWard = [...wards].sort((a, b) => b.riskScore - a.riskScore)[0]
      if (!highestRiskWard) {
        setEmergencyMessage('No ward risk data available.')
      } else {
        const response = await triggerWardAlert(highestRiskWard.id, phoneNumber)
        setEmergencyMessage(response.message)
      }
    } catch {
      setEmergencyMessage('Emergency trigger failed. Check backend connection.')
    } finally {
      setEmergencyLoading(false)
      window.setTimeout(() => setEmergencyMessage(''), 8000)
    }
  }

  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-[1fr_240px]">
        <main className="relative overflow-hidden px-5 pb-6 pt-4">
          <TopBar onEmergency={openEmergencyModal} emergencyLoading={emergencyLoading} />
          {emergencyMessage && (
            <div className="mt-3 rounded-md bg-[rgba(255,71,87,0.12)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] shadow-[0_0_18px_rgba(255,71,87,0.26)]">
              {emergencyMessage}
            </div>
          )}
          <div className="mt-4">
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/map-view" element={<MapView />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/forecast" element={<Forecast />} />
              <Route path="/profile" element={<StudentProfile />} />
              <Route path="/profile/:id" element={<StudentProfile />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
          {isAdmin && (
            <button onClick={openEmergencyModal} className="emergency-fab" title="Trigger Emergency Alert">
              ✶
            </button>
          )}
        </main>
        <Sidebar />
      </div>

      {/* SMS Alert Modal */}
      <SmsModal
        isOpen={smsModalOpen}
        onClose={() => setSmsModalOpen(false)}
        onSend={handleEmergencySend}
        loading={emergencyLoading}
      />
    </div>
  )
}

function App() {
  const location = useLocation()
  if (location.pathname === '/') {
    return <Navigate to="/login" replace />
  }
  if (location.pathname === '/login') {
    return <LoginPage />
  }

  return <AppShell />
}

export default App

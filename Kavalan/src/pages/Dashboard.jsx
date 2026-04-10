import { useEffect, useState } from 'react'
import AlertPanel from '../components/AlertPanel'
import ChartPanel from '../components/ChartPanel'
import PersonnelCard from '../components/PersonnelCard'
import RiskCard from '../components/RiskCard'
import { useAppState } from '../context/AppStateContext'
import { useAuth } from '../context/AuthContext'
import { getDashboardCopy } from '../i18n/dashboard'
import { dashboardPersonnel } from '../data/mockData'
import { subscribeToStudents, updateStudentStatus, registerGuest } from '../services/studentService'

function CheckInPanel({ language, user }) {
  const [checkedIn, setCheckedIn] = useState(false)
  const [showInput, setShowInput] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [loading, setLoading] = useState(false)
  const t = language === 'ta'

  const handleCheckInClick = async () => {
    if (user) {
      setLoading(true)
      try {
        await updateStudentStatus(user.uid)
        setCheckedIn(true)
      } catch(e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    } else {
      setShowInput(true)
    }
  }

  const handleGuestSubmit = async () => {
    if (!guestName.trim()) return
    setLoading(true)
    try {
      await registerGuest(guestName.trim())
      setCheckedIn(true)
      setShowInput(false)
    } catch(e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="panel p-5 bg-[rgba(0,201,177,0.06)] ring-1 ring-[rgba(0,201,177,0.3)] shadow-[0_0_20px_rgba(0,201,177,0.1)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-[var(--teal)]">
          {t ? 'பாதுகாப்பு செக்-இன்' : 'Safety Check-in'}
        </h3>
        <span className="text-2xl">🛡️</span>
      </div>
      <p className="text-xs mb-4 text-[var(--text-muted)] leading-relaxed">
        {t 
          ? 'நீங்கள் பாதுகாப்பாக இருப்பதையும், உடனடி ஆபத்தில் இல்லை என்பதையும் உறுதிப்படுத்த செக்-இன் செய்யவும். இது வளாக அவசரகால மீட்புக் குழுக்களுக்கு உதவும்.' 
          : 'Please check in to confirm that you are safe and not in immediate danger. This assists campus emergency rescue teams.'}
      </p>
      {!showInput && !checkedIn && (
        <button 
          onClick={handleCheckInClick}
          disabled={loading}
          className="w-full py-3 bg-[var(--teal)] text-[#00211d] rounded-md font-extrabold text-sm transition hover:bg-[#00e6cd] disabled:opacity-50"
        >
          {loading ? (t ? 'செயலாக்குகிறது...' : 'Processing...') : (t ? 'நான் பாதுகாப்பாக இருக்கிறேன்' : 'I am Safe')}
        </button>
      )}

      {showInput && !checkedIn && (
        <div className="flex gap-2">
          <input
            type="text"
            placeholder={t ? 'உங்கள் முழு பெயர்' : 'Enter your full name'}
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            className="flex-1 rounded-md bg-[rgba(4,12,24,0.6)] px-3 py-2 text-sm outline-none ring-1 ring-[rgba(0,201,177,0.3)] focus:ring-[rgba(0,201,177,0.8)]"
          />
          <button 
            onClick={handleGuestSubmit}
            disabled={loading || !guestName.trim()}
            className="rounded-md bg-[var(--teal)] px-4 py-2 font-bold text-[#00211d] disabled:opacity-50"
          >
            {t ? 'சமர்ப்பி' : 'Submit'}
          </button>
        </div>
      )}

      {checkedIn && (
        <button 
          disabled
          className="w-full py-3 rounded-md font-extrabold text-sm bg-[#00211d] text-[var(--teal)] ring-1 ring-[var(--teal)]"
        >
         {t ? 'பதியப்பட்டது - பாதுகாப்பானது' : 'Checked In Route - Safe'}
        </button>
      )}
    </div>
  )
}

function Dashboard() {
  const { language } = useAppState()
  const { user } = useAuth()
  const t = getDashboardCopy(language)
  const [registeredStudents, setRegisteredStudents] = useState([])

  const role = user?.role || 'student'
  const isAdmin = role === 'admin'
  const canCheckIn = role === 'student' || role === 'volunteer'

  useEffect(() => {
    const unsubscribe = subscribeToStudents((students) => {
      setRegisteredStudents(students)
    })
    return unsubscribe
  }, [])

  // Merge mock personnel with real registered students
  const registeredAsPersonnel = registeredStudents.map((s) => ({
    name: s.name,
    status: s.status || 'Safe',
    location: s.location || 'Lobby',
    id: s.id,
    uid: s.uid,
    time: s.time || '--:--',
  }))

  const allPersonnel = [...dashboardPersonnel, ...registeredAsPersonnel]

  // Dynamic counts
  const baseSafe = 128
  const baseMissing = 12
  const totalSafe = baseSafe + registeredStudents.length
  const totalStudents = totalSafe + baseMissing
  const evacPercent = Math.round((totalSafe / totalStudents) * 100)

  return (
    <div className="grid grid-cols-[1fr_320px] gap-4">
      <section>
        <div className={`grid gap-3 ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <RiskCard title={t.statusAccounted} value={String(totalSafe)} subtitle={t.studentsSafe} severity="safe" />
          
          {isAdmin && (
            <RiskCard
              title={t.statusUnaccounted}
              value={String(baseMissing)}
              subtitle={t.studentsMissing}
              severity="critical"
            />
          )}

          <RiskCard title={t.evacuationProgress} value={`${evacPercent}%`} subtitle={t.complete} severity="warning">
            <div className="mt-2 h-1.5 rounded-full bg-[rgba(255,255,255,0.1)]">
              <div className={`h-1.5 rounded-full bg-[var(--teal)] shadow-[0_0_12px_rgba(0,201,177,0.6)]`} style={{ width: `${evacPercent}%` }} />
            </div>
          </RiskCard>
        </div>

        {canCheckIn && (
          <div className="mt-4">
            <CheckInPanel language={language} user={user} />
          </div>
        )}

        {isAdmin && (
          <section className="panel mt-4 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--teal)]">
                {t.personnelTracking}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">{t.selectedCount(allPersonnel.length, totalStudents)}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {allPersonnel.map((person) => (
                <PersonnelCard key={person.id} person={person} copy={t} />
              ))}
            </div>
          </section>
        )}

        <section className="panel mt-4 p-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
            {t.environmentalStress}
          </h3>
          <div className="mt-4 space-y-3">
            <ChartPanel title={t.precipHeavy} value={82} color="var(--red)" />
            <ChartPanel title={t.adyarRiver} value={71} color="var(--teal)" />
            <ChartPanel title={t.drainageSaturation} value={64} color="#9AB6FF" />
          </div>
        </section>
      </section>

      <section className="space-y-4">
        <AlertPanel />
        <article className="panel p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            {t.forecast72}
          </h3>
          <div className="mt-8 grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-sm font-extrabold">34%</p>
              <p className="text-[11px] text-[var(--text-muted)]">{t.t24}</p>
            </div>
            <div>
              <p className="text-sm font-extrabold">67%</p>
              <p className="text-[11px] text-[var(--text-muted)]">{t.t48}</p>
            </div>
            <div>
              <p className="text-sm font-extrabold text-[var(--red)]">89%</p>
              <p className="text-[11px] text-[var(--text-muted)]">{t.t72}</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-[var(--text-muted)]">{t.inundationNote}</p>
        </article>
      </section>
    </div>
  )
}

export default Dashboard

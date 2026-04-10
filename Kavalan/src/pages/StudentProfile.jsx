import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAppState } from '../context/AppStateContext'
import { studentProfiles, dashboardPersonnel } from '../data/mockData'
import { subscribeToStudents } from '../services/studentService'
import PersonnelCard from '../components/PersonnelCard'
import { getDashboardCopy } from '../i18n/dashboard'

const tabsEn = ['Overview', 'Activity', 'Emergency']
const tabsTa = ['கண்ணோட்டம்', 'செயல்பாடு', 'அவசரம்']

function StatusBadge({ status }) {
  const isSafe = status === 'Safe'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
        isSafe
          ? 'bg-[rgba(0,201,177,0.14)] text-[var(--teal)]'
          : 'bg-[rgba(255,71,87,0.14)] text-[var(--red)]'
      }`}
    >
      <span
        className={`inline-block h-2 w-2 rounded-full ${isSafe ? 'bg-[var(--teal)]' : 'bg-[var(--red)]'}`}
        style={{ boxShadow: isSafe ? '0 0 8px rgba(0,201,177,0.7)' : '0 0 8px rgba(255,71,87,0.7)' }}
      />
      {status}
    </span>
  )
}

function InfoRow({ label, value, accent = false }) {
  return (
    <div className="flex items-center justify-between border-b border-[rgba(122,143,168,0.08)] py-2.5 last:border-b-0">
      <span className="text-xs font-semibold text-[var(--text-muted)]">{label}</span>
      <span className={`text-sm font-bold ${accent ? 'text-[var(--teal)]' : 'text-[var(--text-primary)]'}`}>
        {value}
      </span>
    </div>
  )
}

function OverviewTab({ data, language }) {
  const t = language === 'ta'
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Personal Info */}
      <div className="panel p-4">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--teal)]">
          {t ? 'தனிப்பட்ட தகவல்' : 'Personal Information'}
        </h4>
        <InfoRow label={t ? 'முழு பெயர்' : 'Full Name'} value={data.name} />
        <InfoRow label={t ? 'மாணவர் எண்' : 'Student ID'} value={data.id} accent />
        <InfoRow label={t ? 'மின்னஞ்சல்' : 'Email'} value={data.email} />
        <InfoRow label={t ? 'தொலைபேசி' : 'Phone'} value={data.phone} />
        <InfoRow label={t ? 'இரத்தக் குழு' : 'Blood Group'} value={data.bloodGroup} accent />
      </div>

      {/* Academic Info */}
      <div className="panel p-4">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--teal)]">
          {t ? 'கல்வி விவரங்கள்' : 'Academic Details'}
        </h4>
        <InfoRow label={t ? 'துறை' : 'Department'} value={data.department} />
        <InfoRow label={t ? 'ஆண்டு' : 'Year'} value={data.year} />
        <InfoRow label={t ? 'வளாகம்' : 'Campus'} value={data.campus} />
        <InfoRow label={t ? 'விடுதி' : 'Hostel'} value={data.hostel} />
        <InfoRow label={t ? 'சேர்ந்தது' : 'Enrolled Since'} value={data.enrolledSince} />
      </div>

      {/* Ward & Zone */}
      <div className="panel p-4">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--teal)]">
          {t ? 'பகுதி நிலை' : 'Zone Assignment'}
        </h4>
        <InfoRow label={t ? 'வார்டு' : 'Assigned Ward'} value={data.ward} accent />
        <InfoRow label={t ? 'மண்டலம்' : 'Zone'} value={data.zone} />
        <InfoRow label={t ? 'கடைசி செக்-இன்' : 'Last Check-in'} value={data.lastCheckIn} />
      </div>

      {/* Skills / Certifications */}
      <div className="panel p-4">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--teal)]">
          {t ? 'சான்றிதழ்கள்' : 'Certifications & Skills'}
        </h4>
        <div className="flex flex-wrap gap-2">
          {(data.skills || []).length > 0 ? data.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-[rgba(0,201,177,0.1)] px-3 py-1.5 text-xs font-semibold text-[var(--teal)] ring-1 ring-[rgba(0,201,177,0.18)]"
            >
              {skill}
            </span>
          )) : (
            <span className="text-xs text-[var(--text-muted)]">{t ? 'இன்னும் சேர்க்கப்படவில்லை' : 'None registered yet'}</span>
          )}
        </div>
      </div>
    </div>
  )
}

const typeIcon = {
  checkin: '📍',
  drill: '🏃',
  briefing: '📋',
  alert: '⚠️',
}

const typeColor = {
  checkin: 'var(--teal)',
  drill: '#9AB6FF',
  briefing: 'var(--amber)',
  alert: 'var(--red)',
}

function ActivityTab({ data, language }) {
  const t = language === 'ta'
  return (
    <div className="panel p-4">
      <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-[var(--teal)]">
        {t ? 'இன்றைய செயல்பாட்டு பதிவு' : "Today's Activity Log"}
      </h4>
      <div className="relative space-y-0">
        {/* Timeline line */}
        <div className="absolute left-[18px] top-2 bottom-2 w-px bg-[rgba(0,201,177,0.12)]" />
        {(data.activityLog || []).map((entry, i) => (
          <div key={i} className="relative flex items-start gap-4 py-3">
            {/* Timeline dot */}
            <div
              className="relative z-10 flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full text-base"
              style={{
                background: `rgba(${typeColor[entry.type] === 'var(--teal)' ? '0,201,177' : typeColor[entry.type] === 'var(--red)' ? '255,71,87' : typeColor[entry.type] === 'var(--amber)' ? '255,179,0' : '154,182,255'},0.12)`,
                boxShadow: `0 0 12px rgba(${typeColor[entry.type] === 'var(--teal)' ? '0,201,177' : typeColor[entry.type] === 'var(--red)' ? '255,71,87' : typeColor[entry.type] === 'var(--amber)' ? '255,179,0' : '154,182,255'},0.3)`,
              }}
            >
              {typeIcon[entry.type]}
            </div>
            <div className="flex-1 pt-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{entry.event}</p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">{entry.time}</p>
            </div>
            {i === 0 && (
              <span className="mt-1 shrink-0 rounded-full bg-[rgba(0,201,177,0.14)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--teal)]">
                {t ? 'சமீபத்திய' : 'Latest'}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function EmergencyTab({ data, language }) {
  const t = language === 'ta'
  return (
    <div className="space-y-4">
      {/* Emergency contacts */}
      <div className="panel p-4">
        <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-[var(--red)]">
          {t ? 'அவசர தொடர்புகள்' : 'Emergency Contacts'}
        </h4>
        {(data.emergencyContacts || []).length > 0 ? (
          <div className="space-y-3">
            {data.emergencyContacts.map((contact, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg bg-[rgba(255,71,87,0.06)] p-3 ring-1 ring-[rgba(255,71,87,0.12)]"
              >
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{contact.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{contact.relation}</p>
                </div>
                <a
                  href={`tel:${contact.phone.replace(/\s/g, '')}`}
                  className="rounded-md bg-[rgba(255,71,87,0.15)] px-3 py-2 text-xs font-bold text-[var(--red)] transition hover:bg-[rgba(255,71,87,0.25)]"
                >
                  {contact.phone}
                </a>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)]">{t ? 'அவசர தொடர்புகள் சேர்க்கப்படவில்லை' : 'No emergency contacts added yet'}</p>
        )}
      </div>

      {/* Medical info */}
      <div className="panel p-4">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--amber)]">
          {t ? 'மருத்துவ தகவல்' : 'Medical Information'}
        </h4>
        <InfoRow label={t ? 'இரத்தக் குழு' : 'Blood Group'} value={data.bloodGroup} accent />
        <InfoRow label={t ? 'ஒவ்வாமை' : 'Allergies'} value="None reported" />
        <InfoRow label={t ? 'மருந்துகள்' : 'Medications'} value="None" />
        <InfoRow label={t ? 'நிலை' : 'Medical Condition'} value="Healthy" />
      </div>

      {/* SOS Button */}
      <button className="w-full rounded-xl bg-[var(--red)] py-4 text-base font-extrabold text-white shadow-[0_0_32px_rgba(255,71,87,0.45)] transition hover:shadow-[0_0_48px_rgba(255,71,87,0.65)]">
        {t ? '🆘 அவசர SOS அழைப்பு' : '🆘 Trigger SOS Alert'}
      </button>
    </div>
  )
}

function StudentProfile() {
  const { language } = useAppState()
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState(0)
  const [firestoreStudents, setFirestoreStudents] = useState([])
  const tabs = language === 'ta' ? tabsTa : tabsEn

  useEffect(() => {
    const unsubscribe = subscribeToStudents((students) => {
      setFirestoreStudents(students)
    })
    return unsubscribe
  }, [])

  // Look up from mock data first, then Firestore
  let data = null
  if (!id) {
    const t = getDashboardCopy('en') // We can just use the generic English or Tamil dictionary here for the cards
    const tLocal = getDashboardCopy(language)
    const registeredAsPersonnel = firestoreStudents.map((s) => ({
      name: s.name,
      status: s.status || 'Safe',
      location: s.location || 'Lobby',
      id: s.id,
      uid: s.uid,
      time: s.time || '--:--',
    }))
    const allPersonnel = [...dashboardPersonnel, ...registeredAsPersonnel]

    return (
      <section className="space-y-4">
        <div className="panel p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[rgba(122,143,168,0.08)] pb-4">
            <h2 className="text-lg font-extrabold tracking-wide text-[var(--teal)]">
              {language === 'ta' ? 'மாணவர் அடைவு' : 'Student Directory'}
            </h2>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              {allPersonnel.length} {language === 'ta' ? 'மாணவர்கள்' : 'Students total'}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {allPersonnel.map((person) => (
              <PersonnelCard key={person.id} person={person} copy={tLocal} />
            ))}
          </div>
        </div>
      </section>
    )
  }

  // Else, check mock data (keyed by numeric ID)
  data = studentProfiles[id]
  // If not in mock, check Firestore students (the URL id could be the UID or the #-prefixed short id)
  if (!data) {
    const fromFirestore = firestoreStudents.find(
      (s) => s._docId === id || s.id === `#${id}` || s.uid === id
    )
    if (fromFirestore) {
      data = fromFirestore
    }
  }

  if (!data) {
    return (
      <div className="panel flex flex-col items-center justify-center gap-4 p-12 text-center">
        <p className="text-5xl">🔍</p>
        <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
          {language === 'ta' ? 'மாணவர் கிடைக்கவில்லை' : 'Student Not Found'}
        </h2>
        <p className="text-sm text-[var(--text-muted)]">
          {language === 'ta' ? 'இந்த எண்ணுக்கு மாணவர் தரவு இல்லை' : `No student data found for ID #${id}`}
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-md bg-[var(--teal)] px-5 py-2 text-sm font-bold text-[#00211d]"
        >
          {language === 'ta' ? 'டாஷ்போர்ட்டுக்கு திரும்பு' : 'Back to Dashboard'}
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Profile Header */}
      <div className="panel relative overflow-hidden p-5">
        {/* Decorative gradient */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(ellipse at 20% 0%, rgba(0,201,177,0.25) 0%, transparent 50%), radial-gradient(ellipse at 80% 100%, rgba(154,182,255,0.15) 0%, transparent 50%)',
          }}
        />
        <div className="relative flex items-center gap-5">
          {/* Avatar */}
          <div
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-3xl font-extrabold text-[var(--teal)]"
            style={{
              background: 'linear-gradient(145deg, rgba(0,201,177,0.18), rgba(0,201,177,0.06))',
              boxShadow: '0 0 24px rgba(0,201,177,0.2), inset 0 1px 0 rgba(255,255,255,0.06)',
              border: '1px solid rgba(0,201,177,0.15)',
            }}
          >
            {data.name.charAt(0)}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                {data.name}
              </h2>
              <StatusBadge status={data.status} />
            </div>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {data.department} · {data.year}
            </p>
            <div className="mt-2 flex items-center gap-3">
              <span className="rounded-md bg-[rgba(0,201,177,0.1)] px-2 py-0.5 text-xs font-bold text-[var(--teal)]">
                {data.id}
              </span>
              <span className="rounded-md bg-[rgba(154,182,255,0.1)] px-2 py-0.5 text-xs font-bold text-[#9AB6FF]">
                {data.ward}
              </span>
              <span className="rounded-md bg-[rgba(255,179,0,0.1)] px-2 py-0.5 text-xs font-bold text-[var(--amber)]">
                {data.zone}
              </span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex shrink-0 gap-3">
            {[
              { label: language === 'ta' ? 'செக்-இன்கள்' : 'Check-ins', value: String(data.stats?.checkins ?? 0), color: 'var(--teal)' },
              { label: language === 'ta' ? 'பயிற்சிகள்' : 'Drills', value: String(data.stats?.drills ?? 0), color: '#9AB6FF' },
              { label: language === 'ta' ? 'எச்சரிக்கைகள்' : 'Alerts', value: String(data.stats?.alerts ?? 0), color: 'var(--amber)' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center rounded-xl px-4 py-2"
                style={{
                  background: `rgba(${stat.color === 'var(--teal)' ? '0,201,177' : stat.color === 'var(--amber)' ? '255,179,0' : '154,182,255'},0.08)`,
                }}
              >
                <span className="text-xl font-extrabold" style={{ color: stat.color }}>
                  {stat.value}
                </span>
                <span className="text-[10px] font-semibold text-[var(--text-muted)]">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2">
        {tabs.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className={`rounded-md px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
              activeTab === i
                ? 'bg-[rgba(0,201,177,0.18)] text-[var(--teal)] shadow-[0_0_16px_rgba(0,201,177,0.2)]'
                : 'bg-[rgba(16,34,66,0.7)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 0 && <OverviewTab data={data} language={language} />}
      {activeTab === 1 && <ActivityTab data={data} language={language} />}
      {activeTab === 2 && <EmergencyTab data={data} language={language} />}
    </div>
  )
}

export default StudentProfile

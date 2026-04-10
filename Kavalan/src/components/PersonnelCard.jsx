import { useNavigate } from 'react-router-dom'

const locationKeyByEn = {
  Lobby: 'locationLobby',
  Riverbank: 'locationRiverbank',
  Hostel: 'locationHostel',
  'Zone 4': 'locationZone4',
  Admin: 'locationAdmin',
  Canteen: 'locationCanteen',
}

function PersonnelCard({ person, copy }) {
  const navigate = useNavigate()
  const isWarning = person.status === 'Warning'
  const statusLabel = isWarning ? copy.statusWarning : copy.statusSafe
  const locKey = locationKeyByEn[person.location]
  const locationLabel = locKey ? copy[locKey] : person.location

  const handleClick = () => {
    // For Firestore students, use uid; for mock students, strip the # from their id
    const profileId = person.uid || person.id.replace('#', '')
    navigate(`/profile/${profileId}`)
  }

  return (
    <article
      onClick={handleClick}
      className="panel flex cursor-pointer items-center gap-3 p-3 transition-all duration-200 hover:ring-1 hover:ring-[rgba(0,201,177,0.3)] hover:shadow-[0_0_18px_rgba(0,201,177,0.12)]"
    >
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-extrabold text-[var(--teal)]"
        style={{
          background: 'linear-gradient(145deg, rgba(0,201,177,0.15), rgba(0,201,177,0.05))',
          border: '1px solid rgba(0,201,177,0.1)',
        }}
      >
        {person.name.charAt(0)}
      </div>
      <div>
        <p className="text-sm font-bold">{person.name}</p>
        <p className="text-[11px] text-[var(--text-muted)]">{person.id}</p>
      </div>
      <div className="ml-auto text-right">
        <p
          className={`text-xs font-bold uppercase ${
            isWarning ? 'text-[var(--amber)]' : 'text-[var(--teal)]'
          }`}
        >
          {statusLabel}
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          {locationLabel} · {person.time}
        </p>
      </div>
    </article>
  )
}

export default PersonnelCard

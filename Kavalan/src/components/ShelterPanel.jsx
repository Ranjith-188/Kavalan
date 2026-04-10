function ShelterPanel({ ward, onClose }) {
  if (!ward) return null

  return (
    <aside className="absolute right-3 top-3 z-[1001] h-[calc(100%-24px)] w-[340px] rounded-[10px] bg-[var(--bg-panel)] p-4 shadow-[0_0_24px_rgba(0,201,177,0.18)] transition-transform duration-300">
      <button
        onClick={onClose}
        className="absolute right-3 top-3 rounded-md bg-[rgba(255,255,255,0.08)] px-2 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        ✕
      </button>
      <h3 className="pr-8 text-lg font-extrabold text-[var(--teal)]">
        {ward.name} - Available Shelters
      </h3>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{ward.zone}</p>

      <div className="mt-4 h-[calc(100%-74px)] space-y-3 overflow-y-auto pr-1">
        {ward.shelters.map((shelter) => {
          const availability = shelter.capacity_total - shelter.capacity_used
          const isFull = availability <= 0

          return (
            <article
              key={shelter.name}
              className="rounded-[10px] bg-[rgba(8,19,36,0.82)] p-3 shadow-[0_0_0_1px_rgba(0,201,177,0.08)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">🏠 {shelter.name}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">📍 {shelter.distance_km} km away</p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                    isFull
                      ? 'bg-[rgba(255,71,87,0.15)] text-[var(--red)]'
                      : 'bg-[rgba(0,201,177,0.15)] text-[var(--teal)]'
                  }`}
                >
                  {isFull ? 'FULL' : 'AVAILABLE'}
                </span>
              </div>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Capacity: {shelter.capacity_used}/{shelter.capacity_total}
              </p>
              <div className="mt-3 flex gap-2">
                <button className="flex-1 rounded-md bg-[rgba(0,201,177,0.14)] px-2 py-2 text-xs font-bold text-[var(--teal)]">
                  Navigate
                </button>
                <button className="flex-1 rounded-md bg-[rgba(255,255,255,0.08)] px-2 py-2 text-xs font-bold text-[var(--text-primary)]">
                  Mark as Destination
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </aside>
  )
}

export default ShelterPanel

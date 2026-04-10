function WardPopup({ ward }) {
  const topShelter = ward.shelters?.[0]?.name ?? 'N/A'

  return (
    <div className="min-w-[220px]">
      <p className="text-sm font-bold text-[var(--teal)]">{ward.name}</p>
      <p className="text-xs text-[var(--text-muted)]">{ward.zone}</p>
      <div className="mt-2 space-y-1 text-xs">
        <p>Risk Score: <strong>{ward.riskScore}/10</strong></p>
        <p>Rainfall: <strong>{ward.rainfall} mm</strong></p>
        <p>Shelter: <strong>{topShelter}</strong></p>
      </div>
      <button className="mt-3 w-full rounded-md bg-[var(--teal)] px-3 py-2 text-xs font-bold text-[#01251f]">
        Generate Tamil Alert
      </button>
    </div>
  )
}

export default WardPopup

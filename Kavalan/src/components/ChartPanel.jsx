function ChartPanel({ title, value, color = 'var(--teal)' }) {
  return (
    <div className="panel p-3">
      <p className="text-[11px] uppercase tracking-wide text-[var(--text-muted)]">{title}</p>
      <div className="mt-2 h-2 rounded-full bg-[rgba(255,255,255,0.08)]">
        <div
          className="h-2 rounded-full"
          style={{ width: `${value}%`, background: color, boxShadow: `0 0 12px ${color}` }}
        />
      </div>
      <p className="mt-2 text-right text-sm font-bold">{value}%</p>
    </div>
  )
}

export default ChartPanel

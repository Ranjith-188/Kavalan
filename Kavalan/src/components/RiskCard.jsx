const accentBySeverity = {
  safe: 'text-[var(--teal)]',
  critical: 'text-[var(--red)]',
  warning: 'text-[var(--amber)]',
}

function RiskCard({ title, value, subtitle, severity = 'safe', children }) {
  return (
    <article className="panel p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        {title}
      </p>
      <p className={`mt-1 text-4xl font-extrabold ${accentBySeverity[severity]}`}>{value}</p>
      <p className="text-sm text-[var(--text-primary)]">{subtitle}</p>
      {children}
    </article>
  )
}

export default RiskCard

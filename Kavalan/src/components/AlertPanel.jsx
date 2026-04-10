import { useAppState } from '../context/AppStateContext'
import { getDashboardCopy } from '../i18n/dashboard'

function AlertPanel() {
  const { language } = useAppState()
  const t = getDashboardCopy(language)

  return (
    <section className="panel p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--teal)]">{t.aiRisk}</p>
      <p className="mt-3 text-sm italic text-[var(--text-primary)]">{t.aiQuote}</p>
      <button className="mt-3 rounded-md bg-[rgba(0,201,177,0.2)] px-3 py-2 text-xs font-bold text-[var(--teal)]">
        {t.viewLocations}
      </button>
      <div className="mt-4 rounded-md bg-[rgba(255,71,87,0.08)] p-3 text-xs text-[var(--text-primary)]">
        {t.clusterWarning}
      </div>
    </section>
  )
}

export default AlertPanel

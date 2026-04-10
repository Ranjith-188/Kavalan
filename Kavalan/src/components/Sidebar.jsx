import { useAppState } from '../context/AppStateContext'

function Sidebar() {
  const { language, setLanguage } = useAppState()

  return (
    <aside className="border-l border-[rgba(122,143,168,0.12)] bg-[linear-gradient(180deg,#09172d_0%,#081527_100%)] p-4">
      <div className="panel mb-4 p-3">
        <p className="text-sm font-bold">{language === 'ta' ? 'வார்ட் 172 அதிகாரி' : 'Ward 172 Officer'}</p>
        <p className="text-xs text-[var(--text-muted)]">{language === 'ta' ? 'சென்னை தெற்கு' : 'Chennai South'}</p>
      </div>
      <div className="panel mb-4 space-y-2 p-2">
        <button
          onClick={() => setLanguage('en')}
          className={`w-full rounded-md py-2 text-sm font-bold ${
            language === 'en'
              ? 'bg-[rgba(0,201,177,0.16)] text-[var(--teal)]'
              : 'bg-[rgba(18,36,66,0.9)] text-[var(--text-muted)]'
          }`}
        >
          EN
        </button>
        <button
          onClick={() => setLanguage('ta')}
          className={`w-full rounded-md py-2 text-sm font-bold ${
            language === 'ta'
              ? 'bg-[rgba(0,201,177,0.16)] text-[var(--teal)]'
              : 'bg-[rgba(18,36,66,0.9)] text-[var(--text-muted)]'
          }`}
        >
          தமிழ்
        </button>
      </div>
      <button className="w-full rounded-md bg-[var(--teal)] py-2 text-sm font-extrabold text-[#01251f] shadow-[0_0_18px_rgba(0,201,177,0.4)]">
        {language === 'ta' ? 'அதிகாரப்பூர்வ மையம்' : 'Official Desk'}
      </button>
    </aside>
  )
}

export default Sidebar

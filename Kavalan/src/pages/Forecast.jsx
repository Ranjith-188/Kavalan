import { useEffect, useMemo, useState } from 'react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getAllRisk, getWardForecast, triggerWardAlert } from '../services/riskApi'

function Forecast() {
  const [wards, setWards] = useState([])
  const [selectedWardId, setSelectedWardId] = useState('ward-021')
  const [forecastSeries, setForecastSeries] = useState([])
  const [alertMessage, setAlertMessage] = useState('')

  useEffect(() => {
    getAllRisk().then(setWards).catch(() => setWards([]))
  }, [])

  useEffect(() => {
    getWardForecast(selectedWardId)
      .then(setForecastSeries)
      .catch(() => setForecastSeries([]))
  }, [selectedWardId])

  const peak = useMemo(() => {
    if (!forecastSeries.length) return 0
    return Math.max(...forecastSeries.map((item) => item.risk))
  }, [forecastSeries])

  const wardLabel = useMemo(() => {
    return wards.find((ward) => ward.id === selectedWardId)?.name ?? selectedWardId
  }, [selectedWardId, wards])

  return (
    <div className="grid min-h-[calc(100vh-150px)] grid-cols-[1fr_280px] gap-4">
      <section className="panel p-5">
        <h2 className="text-5xl font-extrabold tracking-tight">72-Hour Risk Outlook</h2>
        <p className="mt-2 text-[var(--text-muted)]">
          Advanced atmospheric modeling for {wardLabel}. Probability data is refreshed every 15
          minutes based on live telemetry.
        </p>
        <select
          value={selectedWardId}
          onChange={(event) => setSelectedWardId(event.target.value)}
          className="mt-3 rounded-md bg-[rgba(4,12,24,0.8)] px-3 py-2 text-sm outline-none"
        >
          {wards.map((ward) => (
            <option key={ward.id} value={ward.id}>
              {ward.name}
            </option>
          ))}
        </select>
        <div className="mt-5 h-[320px] rounded-[10px] bg-[rgba(9,24,46,0.7)] p-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecastSeries}>
              <XAxis dataKey="hour" stroke="#7A8FA8" tickLine={false} axisLine={false} />
              <YAxis stroke="#7A8FA8" tickLine={false} axisLine={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="risk"
                stroke="#00C9B1"
                strokeWidth={3}
                dot={{ r: 2, fill: '#00C9B1' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-5 gap-3">
          {[
            ['Precipitation', '142 mm'],
            ['Inundation', '0.4 m'],
            ['Soil Saturation', '92 %'],
            ['Wind Velocity', '42 kt'],
            ['Grid Load', 'High Risk'],
          ].map(([label, value]) => (
            <article key={label} className="panel p-3">
              <p className="text-[11px] uppercase text-[var(--text-muted)]">{label}</p>
              <p className="mt-2 text-2xl font-extrabold">{value}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <article className="panel p-4 text-center">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Peak Probability</p>
          <p className="mt-2 text-8xl font-extrabold text-[var(--amber)]">{peak * 10}%</p>
          <p className="text-sm text-[var(--text-muted)]">
            Confidence interval indicates storm surge confluence at T+36h.
          </p>
          <button
            onClick={async () => {
              try {
                const response = await triggerWardAlert(selectedWardId)
                setAlertMessage(response.message)
              } catch {
                setAlertMessage('Failed to trigger SMS alert.')
              }
            }}
            className="mt-4 w-full rounded-md bg-[var(--red)] py-3 text-sm font-extrabold text-[#34080d]"
          >
            Send SMS Alert
          </button>
          {alertMessage && (
            <p className="mt-3 rounded-md bg-[rgba(255,71,87,0.1)] p-2 text-xs text-[var(--text-primary)]">
              {alertMessage}
            </p>
          )}
        </article>
      </section>
    </div>
  )
}

export default Forecast

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'

function toRiskLevel(score) {
  if (score >= 7) return 'high'
  if (score >= 4) return 'medium'
  return 'low'
}

export async function getAllRisk() {
  const response = await fetch(`${API_BASE}/api/risk/all`)
  if (!response.ok) throw new Error('Failed to fetch risk data')
  const data = await response.json()
  return data.map((row) => ({
    id: row.ward_id,
    wardNo: row.number,
    number: row.number,
    name: row.name,
    zone: 'Chennai',
    riskScore: row.risk_score,
    risk: toRiskLevel(row.risk_score),
    rainfall: row.rainfall,
    soilMoisture: row.soil_moisture,
    tideLevel: row.tide_level,
    shelters: row.shelters ?? [],
    centroid: [13.0827, 80.2707],
  }))
}

export async function getRiskById(id) {
  const response = await fetch(`${API_BASE}/api/ward/${id}`)
  if (!response.ok) return null
  return response.json()
}

export async function getWardForecast(id) {
  const response = await fetch(`${API_BASE}/api/risk/${id}/forecast`)
  if (!response.ok) throw new Error('Failed to fetch forecast')
  const data = await response.json()
  return data.map((point) => ({
    hour: `${point.hour}H`,
    risk: point.risk_score,
    rainfall: point.rainfall,
  }))
}

export async function triggerWardAlert(wardId, phoneNumber = null) {
  const payload = { ward_id: wardId }
  if (phoneNumber) {
    payload.phone_number = phoneNumber
  }

  const response = await fetch(`${API_BASE}/api/alert/trigger`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error('Failed to trigger alert')
  return response.json()
}

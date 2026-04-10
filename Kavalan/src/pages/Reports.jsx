import { useEffect, useMemo, useRef, useState } from 'react'
import { CircleMarker, GeoJSON, MapContainer, Popup, TileLayer, useMapEvents } from 'react-leaflet'
import { getAllRisk } from '../services/riskApi'

const wardGeoJsonUrl =
  'https://raw.githubusercontent.com/datameet/Municipal_Spatial_Data/master/Chennai/Wards.geojson'

function MapClickPicker({ onPick }) {
  useMapEvents({
    click(event) {
      onPick?.(event.latlng)
    },
  })
  return null
}

function Reports() {
  const [toastVisible, setToastVisible] = useState(false)
  const [toastText, setToastText] = useState('Report Verified - Map Updated')
  const [wardMeta, setWardMeta] = useState([])
  const [wardFeatures, setWardFeatures] = useState([])
  const toastTimeoutRef = useRef(null)
  const [roadBlocks, setRoadBlocks] = useState([
    {
      id: 'rb-1',
      roadName: 'Marina Beach Road',
      waterLevel: 'Knee Deep',
      status: 'Totally Blocks',
      lat: 13.048,
      lng: 80.282,
    },
    {
      id: 'rb-2',
      roadName: 'Adyar Bridge North',
      waterLevel: 'Waist Deep',
      status: 'Partially Blocks',
      lat: 13.014,
      lng: 80.258,
    },
  ])
  const [form, setForm] = useState({
    roadName: 'Marina Beach Road',
    waterLevel: 'Knee Deep',
    status: 'Totally Blocks',
  })
  const [pickedLatLng, setPickedLatLng] = useState(null)

  useEffect(() => {
    getAllRisk().then(setWardMeta).catch(() => setWardMeta([]))
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch(wardGeoJsonUrl, { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => setWardFeatures(data.features ?? []))
      .catch(() => setWardFeatures([]))
    return () => controller.abort()
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current)
    }
  }, [])

  const wardData = useMemo(() => {
    if (!wardFeatures.length || !wardMeta.length) return []
    return wardMeta
      .map((meta) => {
        const feature = wardFeatures.find(
          (item) => Number(item?.properties?.Ward_No) === Number(meta.number),
        )
        if (!feature) return null
        return { ...meta, feature }
      })
      .filter(Boolean)
  }, [wardFeatures, wardMeta])

  const submitReport = (event) => {
    event.preventDefault()
    if (!form.roadName?.trim()) return
    if (!pickedLatLng) {
      setToastText('Click the map to pin the road block location.')
      setToastVisible(true)
      if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current)
      toastTimeoutRef.current = window.setTimeout(() => setToastVisible(false), 2200)
      return
    }
    const newBlock = {
      id: `rb-${Date.now()}`,
      roadName: form.roadName,
      waterLevel: form.waterLevel,
      status: form.status,
      lat: Number(pickedLatLng.lat.toFixed(6)),
      lng: Number(pickedLatLng.lng.toFixed(6)),
    }
    setRoadBlocks((prev) => [newBlock, ...prev].slice(0, 6))
    setToastText(`Report Verified: ${form.roadName}`)
    setToastVisible(true)
    if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current)
    toastTimeoutRef.current = window.setTimeout(() => setToastVisible(false), 2200)
    setPickedLatLng(null)
  }

  return (
    <div className="grid min-h-[calc(100vh-150px)] grid-cols-[300px_1fr] gap-4">
      <section className="space-y-4">
        <form onSubmit={submitReport} className="panel space-y-3 p-4">
          <h3 className="text-xl font-extrabold text-[var(--teal)]">Report Road Block</h3>
          <label className="text-xs text-[var(--text-muted)]">Location</label>
          <input
            value={form.roadName}
            onChange={(event) => setForm((prev) => ({ ...prev, roadName: event.target.value }))}
            placeholder="Road name / landmark"
            className="w-full rounded-md bg-[rgba(4,12,24,0.8)] px-3 py-2 outline-none"
          />
          <div className="text-[11px] text-[var(--text-muted)]">
            {pickedLatLng
              ? `Pinned: ${pickedLatLng.lat.toFixed(5)}, ${pickedLatLng.lng.toFixed(5)}`
              : 'Tip: Click the map to pin the road-block location before submitting.'}
          </div>
          <label className="text-xs text-[var(--text-muted)]">Water Level</label>
          <select
            value={form.waterLevel}
            onChange={(event) => setForm((prev) => ({ ...prev, waterLevel: event.target.value }))}
            className="w-full rounded-md bg-[rgba(4,12,24,0.8)] px-3 py-2 outline-none"
          >
            <option>Knee Deep</option>
            <option>Waist Deep</option>
            <option>Chest Deep</option>
          </select>
          <label className="text-xs text-[var(--text-muted)]">Status</label>
          <select
            value={form.status}
            onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
            className="w-full rounded-md bg-[rgba(4,12,24,0.8)] px-3 py-2 outline-none"
          >
            <option>Totally Blocks</option>
            <option>Partially Blocks</option>
            <option>Slow Traffic</option>
          </select>
          <div className="grid grid-cols-3 gap-2">
            <div className="panel h-20 bg-[rgba(255,255,255,0.03)]" />
            <div className="panel h-20 bg-[rgba(255,71,87,0.12)]" />
            <div className="panel flex h-20 items-center justify-center text-2xl text-[var(--teal)]">📷</div>
          </div>
          <button className="w-full rounded-md bg-[var(--teal)] py-3 text-sm font-extrabold text-[#00231f]">
            Submit Verified Report
          </button>
        </form>

        <section className="panel p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--amber)]">Road Blockage Intel</h4>
          <div className="mt-3 space-y-2">
            {roadBlocks.map((block) => (
              <article key={block.id} className="rounded-md bg-[rgba(8,19,36,0.82)] p-2">
                <p className="text-sm font-bold">{block.roadName}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {block.waterLevel} - {block.status}
                </p>
              </article>
            ))}
          </div>
        </section>
      </section>

      <section className="relative panel p-2">
        <MapContainer center={[13.03, 80.25]} zoom={12} className="h-full min-h-[620px]">
          <MapClickPicker onPick={(latlng) => setPickedLatLng(latlng)} />
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          {wardData.map((ward) => (
            <GeoJSON
              key={ward.id}
              data={ward.feature}
              style={{ color: '#00C9B1', fillColor: '#00C9B1', fillOpacity: 0.06, weight: 1.4, opacity: 0.4 }}
            />
          ))}
          {pickedLatLng && (
            <CircleMarker
              center={[pickedLatLng.lat, pickedLatLng.lng]}
              radius={8}
              pathOptions={{ color: '#00C9B1', fillColor: '#00C9B1', fillOpacity: 0.9 }}
            >
              <Popup>
                <p className="text-xs font-bold">Pinned location</p>
                <p className="text-xs">Submit to verify report</p>
              </Popup>
            </CircleMarker>
          )}
          {roadBlocks.map((block) => (
            <CircleMarker
              key={block.id}
              center={[block.lat, block.lng]}
              radius={6}
              pathOptions={{ color: '#FF4757', fillColor: '#FF4757', fillOpacity: 1 }}
            >
              <Popup>
                <p className="text-xs font-bold">{block.roadName}</p>
                <p className="text-xs">{block.status}</p>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
        {toastVisible && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-md bg-[rgba(15,40,71,0.95)] px-5 py-3 text-sm font-semibold text-[var(--teal)] shadow-[0_0_18px_rgba(0,201,177,0.4)]">
            {toastText}
          </div>
        )}
      </section>
    </div>
  )
}

export default Reports

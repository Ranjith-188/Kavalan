import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import * as turf from '@turf/turf'
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import SearchBar from '../components/SearchBar'
import ShelterPanel from '../components/ShelterPanel'
import WardPopup from '../components/WardPopup'
import { mapRoadLines } from '../data/mockData'
import { getAllRisk } from '../services/riskApi'
import { wardCentersByNumber } from '../data/wardCenters'

const riskColors = {
  high: '#FF4757',
  medium: '#FFB300',
  low: '#00C9B1',
}

const defaultCenter = [13.0827, 80.2707]
const defaultZoom = 11
const chennaiGeoJsonUrl =
  'https://raw.githubusercontent.com/datameet/Municipal_Spatial_Data/master/Chennai/CMA.geojson'

function MapFocus({ ward, panelOpen }) {
  const map = useMap()

  useEffect(() => {
    if (ward) {
      map.flyTo(ward.centroid, 13, { duration: 0.8 })
      return
    }
    map.flyTo(defaultCenter, defaultZoom, { duration: 0.9 })
  }, [map, panelOpen, ward])

  return null
}

function MapBackgroundClick({ onMapBackgroundClick }) {
  useMapEvents({
    click(event) {
      const target = event.originalEvent?.target
      const clickedInteractiveLayer =
        target?.classList?.contains('leaflet-interactive') ||
        target?.closest?.('.leaflet-interactive')

      if (!clickedInteractiveLayer) {
        onMapBackgroundClick()
      }
    },
  })

  return null
}

function MapResizeHandler({ deps }) {
  const map = useMap()

  useEffect(() => {
    // Leaflet needs this when its container size changes (e.g. panel slides in/out).
    const raf = window.requestAnimationFrame(() => {
      map.invalidateSize({ animate: false })
    })
    const timeout = window.setTimeout(() => {
      map.invalidateSize({ animate: false })
    }, 220)

    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(timeout)
    }
  }, [map, ...(deps ?? [])])

  return null
}

function MapView() {
  const [wardMeta, setWardMeta] = useState([])
  const [selectedWard, setSelectedWard] = useState(null)
  const [granuleMode, setGranuleMode] = useState(true)
  const [boundaryGeoJson, setBoundaryGeoJson] = useState(null)

  useEffect(() => {
    getAllRisk().then((response) => {
      setWardMeta(response)
    })
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch(chennaiGeoJsonUrl, { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => setBoundaryGeoJson(data))
      .catch(() => null)

    return () => controller.abort()
  }, [])

  const wardData = useMemo(() => {
    if (!wardMeta.length) return []
    return wardMeta
      .map((meta) => {
        const center = wardCentersByNumber[Number(meta.number)]
        if (!center) return null
        return {
          ...meta,
          name: `${meta.name}`,
          zone: meta.zone ?? 'Chennai',
          centroid: center,
        }
      })
      .filter(Boolean)
  }, [wardMeta])

  const wardCells = useMemo(() => {
    if (!boundaryGeoJson || !wardData.length) return []

    // CMA.geojson is a FeatureCollection; union to a single polygon/multipolygon for clipping.
    const boundaryFeatures = boundaryGeoJson?.features ?? []
    if (!boundaryFeatures.length) return []

    const boundaryPolygon = turf.combine(boundaryGeoJson)
    const boundary = boundaryPolygon?.features?.[0]
    if (!boundary) return []

    const points = turf.featureCollection(
      wardData.map((ward) =>
        turf.point([ward.centroid[1], ward.centroid[0]], { id: ward.id, number: ward.number, risk: ward.risk }),
      ),
    )

    const bbox = turf.bbox(boundary)
    const vor = turf.voronoi(points, { bbox })
    if (!vor?.features?.length) return []

    const byId = new Map(wardData.map((w) => [w.id, w]))

    return vor.features
      .map((cell) => {
        if (!cell) return null

        // Assign cell to nearest ward center.
        const centroid = turf.centroid(cell)
        const nearest = turf.nearestPoint(centroid, points)
        const wardId = nearest?.properties?.id
        if (!wardId) return null

        const ward = byId.get(wardId)
        if (!ward) return null

        let clipped = null
        try {
          clipped = turf.intersect(cell, boundary)
        } catch {
          clipped = null
        }
        const geom = clipped?.geometry ?? cell.geometry
        return turf.feature(geom, { id: ward.id, risk: ward.risk })
      })
      .filter(Boolean)
  }, [boundaryGeoJson, wardData])

  const markers = useMemo(
    () => wardData.map((ward) => ({ id: ward.id, position: ward.centroid, label: ward.name })),
    [wardData],
  )
  const panelOpen = Boolean(selectedWard)

  return (
    <section className="relative panel h-[calc(100vh-150px)] overflow-hidden p-2">
      <SearchBar wards={wardData} onSelectWard={setSelectedWard} />
      <button
        onClick={() => setGranuleMode((current) => !current)}
        className="absolute right-5 top-5 z-[999] rounded-full bg-[rgba(15,40,71,0.92)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--teal)]"
      >
        Granule Mode
      </button>

      <div className={`h-full transition-[margin] duration-300 ${panelOpen ? 'mr-[350px]' : 'mr-0'}`}>
        <MapContainer center={defaultCenter} zoom={defaultZoom} className="h-full">
          <MapBackgroundClick onMapBackgroundClick={() => setSelectedWard(null)} />
          <MapFocus ward={selectedWard} panelOpen={panelOpen} />
          <MapResizeHandler deps={[panelOpen]} />
        <TileLayer
          attribution="&copy; OpenStreetMap contributors &copy; CARTO"
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        {wardCells.map((cell) => {
          const id = cell.properties?.id
          const ward = wardData.find((w) => w.id === id)
          if (!ward) return null

          const active = selectedWard?.id === ward.id
          const color = riskColors[ward.risk]
          const isDimmed = panelOpen && !active

          return (
            <GeoJSON
              key={`cell-${ward.id}`}
              data={cell}
              eventHandlers={{
                click: (event) => {
                  event.originalEvent?.stopPropagation?.()
                  setSelectedWard(ward)
                },
              }}
              style={{
                color,
                fillColor: color,
                fillOpacity: active ? 0.35 : isDimmed ? 0.06 : 0.18,
                weight: active ? 3.5 : 2,
                opacity: active ? 1 : isDimmed ? 0.22 : 0.75,
                interactive: true,
              }}
            >
              <Popup className="ward-tooltip">
                <WardPopup ward={ward} />
              </Popup>
            </GeoJSON>
          )
        })}

        {granuleMode &&
          mapRoadLines.map((line, index) => (
            <Polyline
              key={`road-${index + 1}`}
              positions={line}
              pathOptions={{ color: '#34d7ca', opacity: 0.5, dashArray: '8 8' }}
            />
          ))}

        {/* keep small center markers for quick scanning */}
        {granuleMode &&
          markers.map((marker) => (
            <CircleMarker
              key={marker.id}
              center={marker.position}
              radius={3}
              pathOptions={{ color: '#00C9B1', fillColor: '#00C9B1', fillOpacity: 0.85, weight: 1.5 }}
            />
          ))}

        <CircleMarker
          center={[13.0827, 80.2707]}
          radius={12}
          pathOptions={{
            color: '#00C9B1',
            fillColor: '#00C9B1',
            fillOpacity: 0.2,
            opacity: 0.5,
            weight: 2,
            className: 'user-location-pulse',
          }}
        />

        <CircleMarker
          center={[13.0827, 80.2707]}
          radius={5}
          pathOptions={{
            color: '#9efff3',
            fillColor: '#00C9B1',
            fillOpacity: 1,
            className: 'user-location-dot',
          }}
        >
          <Popup>Your location</Popup>
        </CircleMarker>
        </MapContainer>
      </div>

      {panelOpen && <ShelterPanel ward={selectedWard} onClose={() => setSelectedWard(null)} />}
    </section>
  )
}

export default MapView

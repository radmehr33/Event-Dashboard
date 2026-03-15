import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// SVG icons for each disaster type
const MARKER_SVGS = {
  earthquake: (color) => `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 2L8 10l-6 2 4.5 4.5L5 22l7-3.5L19 22l-1.5-5.5L22 12l-6-2z" fill="${color}" stroke="white" stroke-width="1"/></svg>`,
  tsunami: (color) => `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M2 16c2-2 4-3 6-1s4 1 6-1 4-1 6 1" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/><path d="M2 12c2-2 4-3 6-1s4 1 6-1 4-1 6 1" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" opacity="0.5"/></svg>`,
  hurricane: (color) => `<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="3" fill="${color}"/><path d="M12 2c3 3 4 6 2 10m-2-10c-4 2-6 5-4 10m4 10c-3-3-4-6-2-10m2 10c4-2 6-5 4-10" fill="none" stroke="${color}" stroke-width="1.5"/></svg>`,
  volcano: (color) => `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 20L10 8l2-4 2 4 6 12z" fill="${color}" stroke="white" stroke-width="1"/><circle cx="12" cy="6" r="2" fill="orange" opacity="0.8"/></svg>`,
  wildfire: (color) => `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 2c1 4 5 6 5 11a5 5 0 01-10 0c0-5 4-7 5-11z" fill="${color}" stroke="white" stroke-width="1"/></svg>`,
  flood: (color) => `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M2 18c2-2 4-3 6-1s4 1 6-1 4-1 6 1" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/><path d="M2 14c2-2 4-3 6-1s4 1 6-1 4-1 6 1" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/><path d="M2 10c2-2 4-3 6-1s4 1 6-1 4-1 6 1" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" opacity="0.4"/></svg>`,
  tornado: (color) => `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 4h12M8 8h10M10 12h6M11 16h4M12 20h2" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  heatwave: (color) => `<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="5" fill="${color}"/><g stroke="${color}" stroke-width="2"><line x1="12" y1="1" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.78" y2="4.22"/></g></svg>`,
}

function createMarkerIcon(disaster) {
  const svgFn = MARKER_SVGS[disaster.markerIcon] || MARKER_SVGS.earthquake
  const svg = svgFn(disaster.color)
  const size = disaster.severity === 'CRITICAL' ? 38 : disaster.severity === 'SEVERE' ? 34 : 30

  const bgColor = disaster.color + '22'
  const borderColor = disaster.color

  const html = `
    <div class="disaster-marker ${disaster.severity === 'CRITICAL' ? 'critical' : ''}"
         style="width:${size}px;height:${size}px;background:${bgColor};border-color:${borderColor}">
      <div class="disaster-marker-inner">${svg}</div>
    </div>
  `

  return L.divIcon({
    html,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  })
}

function formatTime(date) {
  const now = new Date()
  const diff = Math.floor((now - date) / 1000)
  if (diff < 5) return 'Just now'
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  return date.toISOString().slice(11, 19) + ' UTC'
}

function severityStyle(severity) {
  switch (severity) {
    case 'CRITICAL': return 'background:rgba(255,0,68,0.2);color:#ff3366'
    case 'SEVERE': return 'background:rgba(255,170,0,0.2);color:#ffaa00'
    default: return 'background:rgba(68,136,255,0.2);color:#4488ff'
  }
}

function createPopupContent(d) {
  return `
    <div class="popup-content">
      <div class="popup-type" style="color:${d.color}">${d.icon} ${d.type}</div>
      <div class="popup-location">${d.name}</div>
      <div class="popup-details">${d.details}</div>
      <span class="popup-severity" style="${severityStyle(d.severity)}">${d.severity}</span>
      <div class="popup-time">${formatTime(d.timestamp)}</div>
    </div>
  `
}

function DisasterMarkers({ disasters }) {
  const map = useMap()
  const markersRef = useRef({})

  useEffect(() => {
    const currentIds = new Set(disasters.map(d => d.id))

    // Remove old markers
    for (const id of Object.keys(markersRef.current)) {
      if (!currentIds.has(Number(id))) {
        map.removeLayer(markersRef.current[id])
        delete markersRef.current[id]
      }
    }

    // Add new markers
    for (const d of disasters) {
      if (!markersRef.current[d.id]) {
        const marker = L.marker([d.lat, d.lon], {
          icon: createMarkerIcon(d),
          zIndexOffset: d.severity === 'CRITICAL' ? 1000 : d.severity === 'SEVERE' ? 500 : 0,
        })
        marker.bindPopup(createPopupContent(d), { maxWidth: 260 })
        marker.addTo(map)
        markersRef.current[d.id] = marker
      }
    }
  }, [disasters, map])

  return null
}

export default function EventMap({ disasters }) {
  return (
    <MapContainer
      center={[20, 20]}
      zoom={2.5}
      minZoom={2}
      maxZoom={10}
      zoomControl={true}
      scrollWheelZoom={true}
      style={{ width: '100%', height: '100%' }}
      maxBounds={[[-85, -Infinity], [85, Infinity]]}
      maxBoundsViscosity={0.8}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
      />
      <DisasterMarkers disasters={disasters} />
    </MapContainer>
  )
}

import { useState, useEffect, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import TabsBar from './components/TabsBar'
import Toolbar from './components/Toolbar'
import Globe from './components/Globe'
import NotificationPanel from './components/NotificationPanel'
import './App.css'

const DISASTER_TYPES = [
  { type: 'EARTHQUAKE', icon: '⚡', color: '#ff5c5c', severity: ['MODERATE', 'SEVERE', 'CRITICAL'] },
  { type: 'TSUNAMI', icon: '🌊', color: '#4ad8da', severity: ['SEVERE', 'CRITICAL'] },
  { type: 'HURRICANE', icon: '🌀', color: '#ff8844', severity: ['MODERATE', 'SEVERE', 'CRITICAL'] },
  { type: 'VOLCANIC ERUPTION', icon: '🌋', color: '#ff3366', severity: ['SEVERE', 'CRITICAL'] },
  { type: 'WILDFIRE', icon: '🔥', color: '#ff6622', severity: ['MODERATE', 'SEVERE'] },
  { type: 'FLOOD', icon: '💧', color: '#44aaff', severity: ['MODERATE', 'SEVERE'] },
  { type: 'TORNADO', icon: '🌪', color: '#aa55ff', severity: ['MODERATE', 'SEVERE'] },
  { type: 'HEATWAVE', icon: '☀', color: '#ffaa00', severity: ['MODERATE', 'SEVERE'] },
]

const LOCATIONS = [
  { name: 'Tokyo, Japan', lat: 35.68, lon: 139.69 },
  { name: 'San Francisco, USA', lat: 37.77, lon: -122.42 },
  { name: 'Jakarta, Indonesia', lat: -6.21, lon: 106.85 },
  { name: 'Mexico City, Mexico', lat: 19.43, lon: -99.13 },
  { name: 'Istanbul, Turkey', lat: 41.01, lon: 28.98 },
  { name: 'Manila, Philippines', lat: 14.60, lon: 120.98 },
  { name: 'Santiago, Chile', lat: -33.45, lon: -70.67 },
  { name: 'Kathmandu, Nepal', lat: 27.72, lon: 85.32 },
  { name: 'Reykjavik, Iceland', lat: 64.15, lon: -21.94 },
  { name: 'Dhaka, Bangladesh', lat: 23.81, lon: 90.41 },
  { name: 'Port-au-Prince, Haiti', lat: 18.54, lon: -72.34 },
  { name: 'Christchurch, NZ', lat: -43.53, lon: 172.64 },
  { name: 'Lima, Peru', lat: -12.05, lon: -77.04 },
  { name: 'Naples, Italy', lat: 40.85, lon: 14.27 },
  { name: 'Tehran, Iran', lat: 35.69, lon: 51.39 },
  { name: 'Bogota, Colombia', lat: 4.71, lon: -74.07 },
  { name: 'Taipei, Taiwan', lat: 25.03, lon: 121.57 },
  { name: 'Mumbai, India', lat: 19.08, lon: 72.88 },
  { name: 'Lagos, Nigeria', lat: 6.52, lon: 3.38 },
  { name: 'Sydney, Australia', lat: -33.87, lon: 151.21 },
  { name: 'Anchorage, USA', lat: 61.22, lon: -149.90 },
  { name: 'Honolulu, USA', lat: 21.31, lon: -157.86 },
  { name: 'Nairobi, Kenya', lat: -1.29, lon: 36.82 },
  { name: 'Cairo, Egypt', lat: 30.04, lon: 31.24 },
  { name: 'São Paulo, Brazil', lat: -23.55, lon: -46.63 },
  { name: 'Moscow, Russia', lat: 55.76, lon: 37.62 },
  { name: 'Seoul, South Korea', lat: 37.57, lon: 126.98 },
  { name: 'Bangkok, Thailand', lat: 13.76, lon: 100.50 },
  { name: 'Lisbon, Portugal', lat: 38.72, lon: -9.14 },
  { name: 'Osaka, Japan', lat: 34.69, lon: 135.50 },
]

function generateDetails(type, severity, magnitude, location) {
  switch (type) {
    case 'EARTHQUAKE': return `M${magnitude} seismic event near ${location}. Depth: ${(5 + Math.random() * 50).toFixed(0)}km`
    case 'TSUNAMI': return `Wave height: ${(1 + Math.random() * 15).toFixed(1)}m. ETA: ${5 + Math.floor(Math.random() * 45)}min`
    case 'HURRICANE': return `Cat-${Math.ceil(Math.random() * 5)} winds: ${(100 + Math.random() * 180).toFixed(0)}km/h`
    case 'VOLCANIC ERUPTION': return `VEI-${Math.ceil(Math.random() * 5)} eruption. Ash: ${(1 + Math.random() * 20).toFixed(0)}km`
    case 'WILDFIRE': return `${(100 + Math.random() * 50000).toFixed(0)} hectares. Spread: ${(1 + Math.random() * 10).toFixed(1)}km/h`
    case 'FLOOD': return `Water level: ${(1 + Math.random() * 8).toFixed(1)}m above normal`
    case 'TORNADO': return `EF-${Math.ceil(Math.random() * 5)}. Path width: ${(50 + Math.random() * 2000).toFixed(0)}m`
    case 'HEATWAVE': return `Temperature: ${(38 + Math.random() * 18).toFixed(1)}°C. Duration: ${1 + Math.floor(Math.random() * 14)} days`
    default: return `${severity} event in ${location}`
  }
}

let counter = 0
function generateDisaster() {
  counter++
  const d = DISASTER_TYPES[Math.floor(Math.random() * DISASTER_TYPES.length)]
  const loc = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)]
  const severity = d.severity[Math.floor(Math.random() * d.severity.length)]
  const magnitude = d.type === 'EARTHQUAKE' ? (3 + Math.random() * 6).toFixed(1) : null
  const latOff = (Math.random() - 0.5) * 4
  const lonOff = (Math.random() - 0.5) * 4
  return {
    id: counter, type: d.type, icon: d.icon, color: d.color,
    name: loc.name, lat: loc.lat + latOff, lon: loc.lon + lonOff,
    severity, magnitude,
    timestamp: new Date(),
    details: generateDetails(d.type, severity, magnitude, loc.name),
  }
}

export default function App() {
  const [disasters, setDisasters] = useState([])
  const [notifications, setNotifications] = useState([])
  const [totalCount, setTotalCount] = useState(45037)
  const [activeTab, setActiveTab] = useState('live')
  const [activeView, setActiveView] = useState('map')
  const [searchQuery, setSearchQuery] = useState('')

  const addDisaster = useCallback(() => {
    const d = generateDisaster()
    setDisasters(prev => [...prev, d].slice(-50))
    setNotifications(prev => [d, ...prev].slice(0, 20))
    setTotalCount(prev => prev + 1)
  }, [])

  useEffect(() => {
    for (let i = 0; i < 12; i++) setTimeout(() => addDisaster(), i * 300)
    const interval = setInterval(() => addDisaster(), 4000 + Math.random() * 6000)
    return () => clearInterval(interval)
  }, [addDisaster])

  const resetView = useCallback(() => setDisasters([]), [])

  return (
    <div className="app">
      <Sidebar />
      <div className="main-content">
        <TopBar />
        <TabsBar activeTab={activeTab} onTabChange={setActiveTab} />
        <Toolbar
          activeView={activeView}
          onViewChange={setActiveView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <div className="map-area">
          <div className="event-count-badge">
            <div className="badge-count">
              Showing {disasters.length} of {totalCount.toLocaleString()} events
            </div>
            <div className="badge-reset" onClick={resetView}>
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
              Reset View
            </div>
          </div>

          <Canvas
            camera={{ position: [0, 0, 2.8], fov: 45 }}
            gl={{ antialias: true, alpha: false }}
            style={{ background: '#080c14' }}
          >
            <color attach="background" args={['#080c14']} />
            <ambientLight intensity={0.4} />
            <directionalLight position={[5, 3, 5]} intensity={1.5} color="#aabbdd" />
            <directionalLight position={[-5, -2, -3]} intensity={0.15} color="#223344" />
            <Globe disasters={disasters} />
            <OrbitControls
              enableZoom
              enablePan={false}
              minDistance={1.5}
              maxDistance={5}
              autoRotate
              autoRotateSpeed={0.3}
              rotateSpeed={0.5}
            />
          </Canvas>

          <NotificationPanel notifications={notifications} />
        </div>
      </div>
    </div>
  )
}

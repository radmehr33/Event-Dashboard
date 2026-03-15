import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { feature } from 'topojson-client'

function latLonToVec3(lat, lon, radius = 1.01) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

function coordsToPoints(coords, radius) {
  return coords.map(([lon, lat]) => latLonToVec3(lat, lon, radius))
}

function buildBorderLines(geoFeatures, radius = 1.002) {
  const lines = []
  for (const feat of geoFeatures) {
    const geom = feat.geometry
    if (!geom) continue
    let polygons = []
    if (geom.type === 'Polygon') polygons = geom.coordinates
    else if (geom.type === 'MultiPolygon') polygons = geom.coordinates.flat()
    for (const ring of polygons) {
      const pts = coordsToPoints(ring, radius)
      if (pts.length > 1) lines.push(pts)
    }
  }
  return lines
}

const COUNTRY_NAMES = {
  '36': 'Australia', '76': 'Brazil', '124': 'Canada', '156': 'China',
  '250': 'France', '276': 'Germany', '356': 'India', '360': 'Indonesia',
  '364': 'Iran', '380': 'Italy', '392': 'Japan', '484': 'Mexico',
  '566': 'Nigeria', '586': 'Pakistan', '604': 'Peru', '643': 'Russia',
  '682': 'Saudi Arabia', '710': 'South Africa', '724': 'Spain',
  '792': 'Turkey', '804': 'Ukraine', '826': 'UK', '840': 'USA',
  '32': 'Argentina', '152': 'Chile', '170': 'Colombia', '818': 'Egypt',
  '231': 'Ethiopia', '404': 'Kenya', '434': 'Libya', '180': 'DR Congo',
  '12': 'Algeria', '764': 'Thailand', '704': 'Vietnam', '410': 'S. Korea',
  '398': 'Kazakhstan', '50': 'Bangladesh', '608': 'Philippines',
  '4': 'Afghanistan', '148': 'Chad', '562': 'Niger', '104': 'Myanmar',
  '554': 'New Zealand', '352': 'Iceland', '496': 'Mongolia',
}

function computeCentroid(feat) {
  const geom = feat.geometry
  if (!geom) return null
  let allCoords = []
  if (geom.type === 'Polygon') {
    allCoords = geom.coordinates[0]
  } else if (geom.type === 'MultiPolygon') {
    let maxLen = 0, maxRing = null
    for (const poly of geom.coordinates) {
      if (poly[0].length > maxLen) { maxLen = poly[0].length; maxRing = poly[0] }
    }
    allCoords = maxRing || geom.coordinates[0][0]
  }
  if (!allCoords.length) return null
  let cLon = 0, cLat = 0
  for (const [lon, lat] of allCoords) { cLon += lon; cLat += lat }
  return { lat: cLat / allCoords.length, lon: cLon / allCoords.length }
}

function makeTextTexture(text, fontSize = 64, color = '#6a8ab0') {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.font = `${fontSize}px Inter, Arial, sans-serif`
  const w = ctx.measureText(text).width + 12
  const h = fontSize * 1.3
  canvas.width = w
  canvas.height = h
  ctx.font = `${fontSize}px Inter, Arial, sans-serif`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, w / 2, h / 2)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return { tex, aspect: w / h }
}

function CountryLabel({ name, lat, lon }) {
  const { tex, aspect } = useMemo(() => makeTextTexture(name, 64, '#7a9ac0'), [name])
  const pos = useMemo(() => latLonToVec3(lat, lon, 1.008), [lat, lon])
  const s = 0.028
  return (
    <sprite position={pos} scale={[s * aspect, s, 1]} renderOrder={1}>
      <spriteMaterial map={tex} transparent opacity={0.55} depthWrite={false} depthTest={false} sizeAttenuation />
    </sprite>
  )
}

function CountryBorders() {
  const [borderLines, setBorderLines] = useState([])
  const [labels, setLabels] = useState([])

  useEffect(() => {
    import('world-atlas/countries-110m.json').then(topology => {
      const countries = feature(topology, topology.objects.countries)
      setBorderLines(buildBorderLines(countries.features, 1.003))
      const ls = []
      for (const feat of countries.features) {
        const name = COUNTRY_NAMES[String(feat.id)]
        if (!name) continue
        const c = computeCentroid(feat)
        if (c) ls.push({ name, lat: c.lat, lon: c.lon, id: String(feat.id) })
      }
      setLabels(ls)
    })
  }, [])

  return (
    <group>
      {borderLines.map((lp, i) => (
        <line key={`b-${i}`}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={lp.length} array={new Float32Array(lp.flatMap(p => [p.x, p.y, p.z]))} itemSize={3} />
          </bufferGeometry>
          <lineBasicMaterial color="#4488cc" transparent opacity={0.35} />
        </line>
      ))}
      {labels.map(l => <CountryLabel key={l.id} name={l.name} lat={l.lat} lon={l.lon} />)}
    </group>
  )
}

const ICON_COLORS = {
  'EARTHQUAKE': { bg: '#ff5c5c', symbol: '⚡' },
  'TSUNAMI': { bg: '#4ad8da', symbol: '≋' },
  'HURRICANE': { bg: '#ff8844', symbol: '◎' },
  'VOLCANIC ERUPTION': { bg: '#ff3366', symbol: '▲' },
  'WILDFIRE': { bg: '#ff6622', symbol: '♨' },
  'FLOOD': { bg: '#44aaff', symbol: '≋' },
  'TORNADO': { bg: '#aa55ff', symbol: '⌀' },
  'HEATWAVE': { bg: '#ffaa00', symbol: '☀' },
}

function makeIconTexture(type, severity) {
  const info = ICON_COLORS[type] || { bg: '#ffffff', symbol: '?' }
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const ringColor = severity === 'CRITICAL' ? '#ff0044' : severity === 'SEVERE' ? '#ffaa00' : info.bg

  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2)
  ctx.fillStyle = info.bg + '44'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2)
  ctx.strokeStyle = ringColor
  ctx.lineWidth = 5
  ctx.stroke()

  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 52px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(info.symbol, size / 2, size / 2 + 2)

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function DisasterMarker({ lat, lon, color, severity, type }) {
  const pos = useMemo(() => latLonToVec3(lat, lon, 1.02), [lat, lon])
  const iconTex = useMemo(() => makeIconTexture(type, severity), [type, severity])
  const markerSize = severity === 'CRITICAL' ? 0.04 : severity === 'SEVERE' ? 0.032 : 0.026

  return (
    <group position={pos}>
      <sprite scale={[markerSize, markerSize, 1]} renderOrder={3}>
        <spriteMaterial map={iconTex} transparent depthWrite={false} sizeAttenuation />
      </sprite>
    </group>
  )
}

function GlobeGrid() {
  const gridLines = useMemo(() => {
    const pts = []
    for (let lat = -80; lat <= 80; lat += 30) {
      const lp = []
      for (let lon = 0; lon <= 360; lon += 4) lp.push(latLonToVec3(lat, lon, 1.002))
      pts.push(lp)
    }
    for (let lon = 0; lon < 360; lon += 30) {
      const lp = []
      for (let lat = -90; lat <= 90; lat += 4) lp.push(latLonToVec3(lat, lon, 1.002))
      pts.push(lp)
    }
    return pts
  }, [])

  return (
    <>
      {gridLines.map((lp, i) => (
        <line key={`g-${i}`}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={lp.length} array={new Float32Array(lp.flatMap(p => [p.x, p.y, p.z]))} itemSize={3} />
          </bufferGeometry>
          <lineBasicMaterial color="#223355" transparent opacity={0.15} />
        </line>
      ))}
    </>
  )
}

function EarthSphere() {
  const earthTex = useLoader(THREE.TextureLoader, '/earth-blue-marble.jpg')
  const bumpTex = useLoader(THREE.TextureLoader, '/earth-topology.png')
  const waterTex = useLoader(THREE.TextureLoader, '/earth-water.png')

  // Darken the satellite texture for the dark dashboard look
  useMemo(() => {
    earthTex.colorSpace = THREE.SRGBColorSpace
  }, [earthTex])

  return (
    <mesh>
      <sphereGeometry args={[1, 64, 64]} />
      <meshPhongMaterial
        map={earthTex}
        bumpMap={bumpTex}
        bumpScale={0.05}
        specularMap={waterTex}
        specular={new THREE.Color('#222244')}
        shininess={15}
        color="#667788"
      />
    </mesh>
  )
}

export default function Globe({ disasters }) {
  return (
    <group>
      <EarthSphere />
      <GlobeGrid />
      <CountryBorders />

      {disasters.map(d => (
        <DisasterMarker key={d.id} lat={d.lat} lon={d.lon} color={d.color} severity={d.severity} type={d.type} />
      ))}
    </group>
  )
}

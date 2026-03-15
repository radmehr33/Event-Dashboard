import { useMemo } from 'react'
import './MiniMap.css'

export default function MiniMap({ disasters }) {
  const dots = useMemo(() => {
    return disasters.slice(-30).map(d => {
      const x = ((d.lon + 180) / 360) * 100
      const y = ((90 - d.lat) / 180) * 100
      return { x, y, color: d.color, id: d.id, severity: d.severity }
    })
  }, [disasters])

  return (
    <div className="minimap">
      <div className="minimap-frame">
        <div className="minimap-header">
          <span className="minimap-title">GLOBAL VIEW</span>
          <span className="minimap-dot-indicator"></span>
        </div>
        <div className="minimap-content">
          {/* Grid lines */}
          <svg className="minimap-grid" viewBox="0 0 100 100" preserveAspectRatio="none">
            {[20, 40, 50, 60, 80].map(y => (
              <line key={`h${y}`} x1="0" y1={y} x2="100" y2={y} stroke="rgba(68,136,255,0.15)" strokeWidth="0.3" />
            ))}
            {[20, 40, 50, 60, 80].map(x => (
              <line key={`v${x}`} x1={x} y1="0" x2={x} y2="100" stroke="rgba(68,136,255,0.15)" strokeWidth="0.3" />
            ))}
            {/* Simplified continent outlines */}
            {/* North America */}
            <polygon points="15,22 22,20 28,22 30,28 28,35 22,40 18,38 12,32 10,28" fill="rgba(34,85,170,0.25)" stroke="rgba(68,136,255,0.2)" strokeWidth="0.3" />
            {/* South America */}
            <polygon points="25,42 30,42 32,48 30,55 28,65 24,68 22,62 20,52 22,45" fill="rgba(34,85,170,0.25)" stroke="rgba(68,136,255,0.2)" strokeWidth="0.3" />
            {/* Europe */}
            <polygon points="46,22 52,20 56,22 54,28 50,30 46,28" fill="rgba(34,85,170,0.25)" stroke="rgba(68,136,255,0.2)" strokeWidth="0.3" />
            {/* Africa */}
            <polygon points="46,32 54,30 58,35 56,50 52,58 48,60 44,55 42,45 44,36" fill="rgba(34,85,170,0.25)" stroke="rgba(68,136,255,0.2)" strokeWidth="0.3" />
            {/* Asia */}
            <polygon points="56,18 72,16 82,20 85,28 80,35 74,38 68,36 62,32 58,28 56,24" fill="rgba(34,85,170,0.25)" stroke="rgba(68,136,255,0.2)" strokeWidth="0.3" />
            {/* Australia */}
            <polygon points="78,55 86,52 90,55 88,62 82,64 78,60" fill="rgba(34,85,170,0.25)" stroke="rgba(68,136,255,0.2)" strokeWidth="0.3" />
          </svg>

          {/* Disaster dots */}
          {dots.map(dot => (
            <div
              key={dot.id}
              className={`minimap-dot ${dot.severity === 'CRITICAL' ? 'critical' : ''}`}
              style={{
                left: `${dot.x}%`,
                top: `${dot.y}%`,
                '--dot-color': dot.color,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

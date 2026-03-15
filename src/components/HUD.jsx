import { useState, useEffect } from 'react'
import './HUD.css'

export default function HUD({ threatLevel, activeCount }) {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const utcTime = time.toISOString().slice(11, 19) + 'Z'
  const utcDate = time.toISOString().slice(0, 10)

  const threatColors = {
    ELEVATED: '#44aa44',
    HIGH: '#ffaa00',
    SEVERE: '#ff4444',
    CRITICAL: '#ff0044',
  }

  const threatPercent = {
    ELEVATED: '40%',
    HIGH: '65%',
    SEVERE: '85%',
    CRITICAL: '100%',
  }

  return (
    <div className="hud">
      {/* Top left - branding */}
      <div className="hud-top-left">
        <div className="hud-logo">
          <span className="logo-icon">◉</span>
          <div className="logo-text">
            <div className="logo-title">HORUS-EYE</div>
            <div className="logo-subtitle">GLOBAL DISASTER TRACKING</div>
          </div>
        </div>
        <div className="threat-display">
          <span className="threat-label">THREAT LEVEL</span>
          <span
            className="threat-value"
            style={{ color: threatColors[threatLevel] }}
          >
            {threatLevel} ({threatPercent[threatLevel]})
          </span>
        </div>
      </div>

      {/* Top center - timestamp */}
      <div className="hud-top-center">
        <div className="hud-time">{utcTime}</div>
        <div className="hud-date">{utcDate}</div>
      </div>

      {/* Top right - live indicator & count */}
      <div className="hud-top-right">
        <div className="active-count">{activeCount}+</div>
        <div className="live-badge">
          <span className="live-dot"></span>
          LIVE
        </div>
      </div>

      {/* Classification bar */}
      <div className="classification-bar">
        <span>CLASSIFICATION: UNCLASSIFIED</span>
        <span>// HORUS-EYE //</span>
        <span>// MODE: LIVE</span>
      </div>

      {/* Bottom left - coords */}
      <div className="hud-bottom-left">
        <div className="coord-line">LAT: ---.----</div>
        <div className="coord-line">LON: ---.----</div>
      </div>

      {/* Corner decorations */}
      <div className="corner corner-tl"></div>
      <div className="corner corner-tr"></div>
      <div className="corner corner-bl"></div>
      <div className="corner corner-br"></div>
    </div>
  )
}

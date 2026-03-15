import { useEffect, useRef, useState } from 'react'
import './NotificationPanel.css'

const SEVERITY_COLORS = {
  MODERATE: { bg: 'rgba(68,136,255,0.06)', border: '#2a3a55', accent: '#4488ff' },
  SEVERE: { bg: 'rgba(255,170,0,0.06)', border: '#3a3520', accent: '#ffaa00' },
  CRITICAL: { bg: 'rgba(255,0,68,0.08)', border: '#3a2028', accent: '#ff3355' },
}

function formatTime(date) {
  const now = new Date()
  const diff = Math.floor((now - date) / 1000)
  if (diff < 5) return 'Just now'
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  return date.toISOString().slice(11, 19) + ' UTC'
}

function NotificationCard({ notification }) {
  const ref = useRef()
  const colors = SEVERITY_COLORS[notification.severity] || SEVERITY_COLORS.MODERATE

  useEffect(() => {
    if (ref.current) {
      ref.current.style.animation = 'notif-slide-in 0.35s ease-out'
    }
  }, [])

  return (
    <div
      ref={ref}
      className="notif-card"
      style={{
        background: colors.bg,
        borderColor: colors.border,
        borderLeftColor: colors.accent,
      }}
    >
      <div className="notif-row">
        <span className="notif-icon">{notification.icon}</span>
        <span className="notif-type" style={{ color: colors.accent }}>
          {notification.type}
        </span>
        <span className="notif-sev" style={{
          color: colors.accent,
          background: colors.accent + '18',
          borderColor: colors.accent + '33',
        }}>
          {notification.severity}
        </span>
      </div>
      <div className="notif-location">{notification.name}</div>
      <div className="notif-details">{notification.details}</div>
      <div className="notif-time">{formatTime(notification.timestamp)}</div>
      {notification.severity === 'CRITICAL' && <div className="notif-pulse-bar" />}
    </div>
  )
}

export default function NotificationPanel({ notifications }) {
  return (
    <div className="notif-panel">
      <div className="notif-header">
        <span className="notif-header-title">Live Alerts</span>
        <span className="notif-header-count">{notifications.length}</span>
      </div>
      <div className="notif-list">
        {notifications.map(n => (
          <NotificationCard key={n.id} notification={n} />
        ))}
        {notifications.length === 0 && (
          <div className="notif-empty">No active alerts</div>
        )}
      </div>
    </div>
  )
}

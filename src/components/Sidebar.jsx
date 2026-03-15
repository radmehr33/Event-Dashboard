import {
  LayoutDashboard,
  Globe,
  ChevronDown,
  ChevronRight,
  Radio,
  FolderOpen,
  Brain,
  FileBarChart,
  MessageSquare,
  Settings,
  ChevronUp,
} from 'lucide-react'
import { useState } from 'react'

export default function Sidebar() {
  const [eventExpanded, setEventExpanded] = useState(true)
  const [zoneExpanded, setZoneExpanded] = useState(false)

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-star">✦</span>
        <span>StarView</span>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Tools</div>
        <div className="sidebar-item">
          <LayoutDashboard className="icon" size={18} />
          Dashboard
        </div>
        <div
          className="sidebar-item active"
          onClick={() => setEventExpanded(!eventExpanded)}
        >
          <Globe className="icon" size={18} />
          Event Dashboard
          {eventExpanded ? (
            <ChevronDown className="chevron" size={14} />
          ) : (
            <ChevronRight className="chevron" size={14} />
          )}
        </div>
        {eventExpanded && (
          <div className="sidebar-submenu">
            <div className="sidebar-item active">Live Events</div>
            <div className="sidebar-item">Covered Events</div>
            <div className="sidebar-item">Event Trigger</div>
          </div>
        )}
        <div
          className="sidebar-item"
          onClick={() => setZoneExpanded(!zoneExpanded)}
        >
          <FolderOpen className="icon" size={18} />
          Zone Portfolio
          {zoneExpanded ? (
            <ChevronDown className="chevron" size={14} />
          ) : (
            <ChevronRight className="chevron" size={14} />
          )}
        </div>
        <div className="sidebar-item">
          <Brain className="icon" size={18} />
          Intelligence Hub
        </div>
        <div className="sidebar-item">
          <FileBarChart className="icon" size={18} />
          Reports
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Guide</div>
        <div className="sidebar-item">
          <MessageSquare className="icon" size={18} />
          Contact Us
        </div>
        <div className="sidebar-item">
          <Settings className="icon" size={18} />
          Settings
          <ChevronRight className="chevron" size={14} />
        </div>
      </div>

      <div className="sidebar-spacer" />

      <div className="sidebar-user">
        <div className="sidebar-user-avatar">R</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">Radmehr Mohebi</div>
          <div className="sidebar-user-email">rad@starview.pro</div>
        </div>
        <ChevronUp className="sidebar-user-settings" size={16} />
      </div>
    </aside>
  )
}

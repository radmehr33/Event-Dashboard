import { Menu, Bell } from 'lucide-react'

export default function TopBar() {
  return (
    <div className="topbar">
      <div className="topbar-left">
        <Menu className="topbar-hamburger" size={20} />
        <span className="topbar-title">Event Dashboard</span>
      </div>
      <div className="topbar-right">
        <Bell className="topbar-bell" size={20} />
      </div>
    </div>
  )
}

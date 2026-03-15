import {
  Globe,
  Table,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  Filter,
  Maximize2,
  Bell,
  Plus,
} from 'lucide-react'

export default function Toolbar({ activeView, onViewChange, searchQuery, onSearchChange }) {
  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <button
          className={`view-btn ${activeView === 'map' ? 'active' : ''}`}
          onClick={() => onViewChange('map')}
        >
          <Globe className="icon" size={15} />
          Map View
        </button>
        <button
          className={`view-btn ${activeView === 'table' ? 'active' : ''}`}
          onClick={() => onViewChange('table')}
        >
          <Table className="icon" size={15} />
          Table View
        </button>
        <button
          className={`view-btn ${activeView === 'card' ? 'active' : ''}`}
          onClick={() => onViewChange('card')}
        >
          <LayoutGrid className="icon" size={15} />
          Card View
        </button>
      </div>

      <div className="toolbar-right">
        <div className="search-box">
          <Search className="icon" size={15} />
          <input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <button className="toolbar-icon-btn">
          <SlidersHorizontal className="icon" size={16} />
        </button>
        <button className="toolbar-icon-btn">
          <Filter className="icon" size={16} />
        </button>
        <button className="toolbar-icon-btn">
          <Maximize2 className="icon" size={16} />
        </button>

        <button className="toolbar-btn">
          <Bell className="icon" size={15} />
          Set Trigger
        </button>
        <button className="toolbar-btn toolbar-btn-primary">
          <Plus className="icon" size={15} />
          Add Event
        </button>
      </div>
    </div>
  )
}

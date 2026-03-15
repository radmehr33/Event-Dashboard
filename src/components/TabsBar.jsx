export default function TabsBar({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'live', label: 'Live Events' },
    { id: 'covered', label: 'Covered Events' },
    { id: 'trigger', label: 'Event Trigger' },
  ]

  return (
    <div className="tabs-bar">
      {tabs.map(tab => (
        <div
          key={tab.id}
          className={`tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </div>
      ))}
    </div>
  )
}

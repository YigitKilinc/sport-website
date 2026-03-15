import { Link, useLocation } from 'react-router-dom'

const leagues = [
  { id: 'superlig',      name: 'Süper Lig',        flag: '🇹🇷', color: '#E30A17' },
  { id: 'premierleague', name: 'Premier Lig',       flag: '🏴',  color: '#3D195B' },
  { id: 'ucl',           name: 'Şampiyonlar Ligi',  flag: '🇪🇺', color: '#00338D' },
  { id: 'laliga',        name: 'La Liga',            flag: '🇪🇸', color: '#EE8207' },
  { id: 'bundesliga',    name: 'Bundesliga',         flag: '🇩🇪', color: '#D20515' },
]

export default function Sidebar() {
  const location = useLocation()

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <div className="sidebar-title">📊 Popüler Ligler</div>
        {leagues.map(l => (
          <Link
            key={l.id}
            to={`/lig/${l.id}`}
            className={`sidebar-item ${location.pathname === `/lig/${l.id}` ? 'active' : ''}`}
          >
            <span className="sidebar-flag">{l.flag}</span>
            <span>{l.name}</span>
            <span className="sidebar-dot" style={{ background: l.color, marginLeft: 'auto' }} />
          </Link>
        ))}
      </div>

      <div className="sidebar-section">
        <div className="sidebar-title">⚡ Hızlı Erişim</div>
        <Link to="/" className={`sidebar-item ${location.pathname === '/' ? 'active' : ''}`}>
          📡 Canlı Skorlar
        </Link>
        <div className="sidebar-item" style={{ cursor: 'default', opacity: 0.5 }}>📅 Fikstür</div>
        <div className="sidebar-item" style={{ cursor: 'default', opacity: 0.5 }}>🏆 Puan Durumu</div>
      </div>
    </aside>
  )
}

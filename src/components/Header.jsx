import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getMatches } from '../api/client'

export default function Header() {
  const location = useLocation()
  const [liveMatches, setLiveMatches] = useState([])

  useEffect(() => {
    getMatches('status=live')
      .then(setLiveMatches)
      .catch(() => {})
  }, [])

  const navLinks = [
    { to: '/', label: 'Canlı Skorlar' },
    { to: '/lig/superlig', label: 'Süper Lig' },
    { to: '/lig/ucl', label: 'Şampiyonlar Ligi' },
    { to: '/lig/premierleague', label: 'Premier Lig' },
  ]

  const tickerItems = liveMatches.length > 0 ? liveMatches : [
    { id: 'demo', homeTeamId: 'gs', awayTeamId: 'fb', homeScore: 2, awayScore: 1, minute: 67 }
  ]

  return (
    <header className="header">
      {/* Ticker */}
      <div className="header-ticker">
        <div className="ticker-inner">
          {[...tickerItems, ...tickerItems].map((m, i) => (
            <span key={i} className="ticker-item">
              <span className="ticker-live-badge">CANLI</span>
              <span>{m.homeTeamName ? m.homeTeamName.toUpperCase() : m.homeTeamId?.toUpperCase()}</span>
              <span className="ticker-score">{m.homeScore ?? '-'} - {m.awayScore ?? '-'}</span>
              <span>{m.awayTeamName ? m.awayTeamName.toUpperCase() : m.awayTeamId?.toUpperCase()}</span>
              <span style={{ opacity: 0.6 }}>{m.minute ? `${m.minute}'` : ''}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main header */}
      <div className="header-main">
        <Link to="/" className="logo">
          <div className="logo-icon">⚽</div>
          <span className="logo-text">SportLive</span>
        </Link>

        <nav className="header-nav">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-link ${location.pathname === link.to ? 'active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

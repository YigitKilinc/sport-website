import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getMatch } from '../api/client'
import { TEAM_NAMES, TEAM_LOGOS } from '../components/MatchCard'

const EVENT_ICONS = { goal: '⚽', yellow: '🟨', red: '🟥', sub: '🔄' }

function StatBar({ label, home, away }) {
  const total = home + away || 1
  const homePct = (home / total * 100).toFixed(0)
  const awayPct = (away / total * 100).toFixed(0)
  return (
    <div className="stat-row">
      <div className="stat-row-labels">
        <span className="stat-values">{home}</span>
        <span className="stat-label">{label}</span>
        <span className="stat-values">{away}</span>
      </div>
      <div className="stat-bar-track">
        <div className="stat-bar-home" style={{ width: `${homePct}%` }} />
        <div className="stat-bar-away" style={{ width: `${awayPct}%` }} />
      </div>
    </div>
  )
}

function Timeline({ events, homeTeamId }) {
  if (!events || events.length === 0) {
    return <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>Henüz olay yok</div>
  }
  return (
    <div className="events-timeline">
      {events.map(ev => {
        const isHome = ev.teamId === homeTeamId
        const icon = EVENT_ICONS[ev.type] || '•'
        return (
          <div key={ev.id} className="event-row">
            {isHome ? (
              <>
                <div className="event-home">
                  <div className="event-info">
                    <div className={`event-icon ${ev.type}`}>{icon}</div>
                    <div>
                      <div className="event-player">{ev.player}</div>
                      {ev.assist && <div className="event-assist">🅰 {ev.assist}</div>}
                    </div>
                  </div>
                </div>
                <div className="event-minute-badge">{ev.minute}'</div>
                <div />
              </>
            ) : (
              <>
                <div />
                <div className="event-minute-badge">{ev.minute}'</div>
                <div className="event-away">
                  <div className="event-info" style={{ flexDirection: 'row-reverse' }}>
                    <div className={`event-icon ${ev.type}`}>{icon}</div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="event-player">{ev.player}</div>
                      {ev.assist && <div className="event-assist">🅰 {ev.assist}</div>}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function MatchPage() {
  const { id } = useParams()
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('ozet')

  useEffect(() => {
    getMatch(id)
      .then(data => { setMatch(data); setLoading(false) })
      .catch(() => { setError('Karşılaşma detayı alınamadı.'); setLoading(false) })
  }, [id])

  // Live minute simulation
  useEffect(() => {
    if (!match || match.status !== 'live') return
    const interval = setInterval(() => {
      setMatch(prev => prev?.minute < 90 ? { ...prev, minute: prev.minute + 1 } : prev)
    }, 30000)
    return () => clearInterval(interval)
  }, [match?.id])

  if (loading) return <div className="loading-state"><div className="spinner" /><span>Detaylar yükleniyor...</span></div>
  if (error || !match) return <div className="error-state">⚠️ {error}</div>

  const homeName = match.homeTeamName || TEAM_NAMES[match.homeTeamId] || match.homeTeamId
  const awayName = match.awayTeamName || TEAM_NAMES[match.awayTeamId] || match.awayTeamId
  const homeLogo = match.homeTeamLogo || TEAM_LOGOS[match.homeTeamId]
  const awayLogo = match.awayTeamLogo || TEAM_LOGOS[match.awayTeamId]

  const LEAGUE_NAMES = { superlig: 'Süper Lig', premierleague: 'Premier Lig', ucl: 'Şampiyonlar Ligi', laliga: 'La Liga', bundesliga: 'Bundesliga' }

  return (
    <div>
      {/* Hero */}
      <div className="match-hero">
        <div className="match-hero-league">
          {LEAGUE_NAMES[match.leagueId] || match.leagueId} • {match.date}
        </div>
        <div className="match-hero-teams">
          <div className="hero-team-info">
            <div className="hero-team-logo">
              {homeLogo ? <img src={homeLogo} alt={homeName} width="48" height="48" /> : '⚽'}
            </div>
            <div className="hero-team-name">{homeName}</div>
          </div>

          <div className="hero-score-block">
            {match.status === 'upcoming'
              ? <div className="hero-score" style={{ fontSize: '32px', color: 'var(--text-muted)' }}>{match.time || 'v'}</div>
              : <div className="hero-score">{match.homeScore} - {match.awayScore}</div>
            }
            {match.status === 'live' && (
              <div className="hero-minute">
                <span className="live-dot" />
                {match.minute}' CANLI
              </div>
            )}
            {match.status === 'finished' && (
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>MAÇ SONU</div>
            )}
          </div>

          <div className="hero-team-info">
            <div className="hero-team-logo">
              {awayLogo ? <img src={awayLogo} alt={awayName} width="48" height="48" /> : '⚽'}
            </div>
            <div className="hero-team-name">{awayName}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[['ozet', 'Özet'], ['istat', 'İstatistikler'], ['kadro', 'Kadro']].map(([key, label]) => (
          <button
            key={key}
            className={`tab-btn ${activeTab === key ? 'active' : ''}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'ozet' && (
        <div className="card">
          <div className="card-header">Karşılaşma Özeti & Olaylar</div>
          <Timeline events={match.events} homeTeamId={match.homeTeamId} />
        </div>
      )}

      {activeTab === 'istat' && match.stats && (
        <div className="card">
          <div className="card-header">
            <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>{homeName}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>İstatistikler</span>
            <span style={{ color: '#3b82f6', fontWeight: 700 }}>{awayName}</span>
          </div>
          <div className="stat-bars">
            <StatBar label="Topla Oynama (%)" home={match.stats.homePossession} away={match.stats.awayPossession} />
            <StatBar label="Toplam Şut" home={match.stats.homeShots} away={match.stats.awayShots} />
            <StatBar label="İsabetli Şut" home={match.stats.homeShotsOnTarget} away={match.stats.awayShotsOnTarget} />
            <StatBar label="Korner" home={match.stats.homeCorners} away={match.stats.awayCorners} />
            <StatBar label="Faul" home={match.stats.homeFouls} away={match.stats.awayFouls} />
          </div>
        </div>
      )}

      {activeTab === 'kadro' && (
        <div className="card">
          <div className="card-header">Kadrolar</div>
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔜</div>
            Kadro bilgileri henüz mevcut değil
          </div>
        </div>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getMatches, getStandings, getLeagues } from '../api/client'
import MatchCard from '../components/MatchCard'
import { TEAM_NAMES, TEAM_LOGOS } from '../components/MatchCard'

const LEAGUE_INFO = {
  superlig:      { name: 'Süper Lig',       flag: '🇹🇷', ucl: 4, uel: 2, rel: 3 },
  premierleague: { name: 'Premier Lig',     flag: '🏴',  ucl: 4, uel: 2, rel: 3 },
  ucl:           { name: 'Şampiyonlar Ligi',flag: '🇪🇺', ucl: 0, uel: 0, rel: 0 },
  laliga:        { name: 'La Liga',          flag: '🇪🇸', ucl: 4, uel: 2, rel: 3 },
  bundesliga:    { name: 'Bundesliga',       flag: '🇩🇪', ucl: 4, uel: 2, rel: 2 },
}

function getZoneClass(rank, info) {
  if (rank <= info.ucl)               return 'zone-ucl'
  if (rank <= info.ucl + info.uel)    return 'zone-uel'
  const total = 18
  if (rank > total - info.rel)        return 'zone-relegation'
  return ''
}

export default function LeaguePage() {
  const { id } = useParams()
  const [matches, setMatches] = useState([])
  const [standings, setStandings] = useState([])
  const [info, setInfo] = useState({ name: id, flag: '🏆', logoUrl: null })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('puan')

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getMatches(`league=${id}`),
      getStandings(id),
      getLeagues()
    ])
      .then(([matchData, standingData, leagueData]) => {
        setMatches(matchData)
        setStandings(standingData)
        const currentLeague = leagueData.find(l => l.id === id)
        if (currentLeague) setInfo(currentLeague)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  if (loading) {
    return <div className="loading-state"><div className="spinner" /><span>Lig verileri yükleniyor...</span></div>
  }

  return (
    <div>
      {/* Lig başlığı */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
        <span style={{ fontSize: '40px' }}>
          {info.logoUrl ? <img src={info.logoUrl} alt={info.name} width="50" height="50" style={{ objectFit: 'contain' }} /> : info.flag}
        </span>
        <div>
          <h1 style={{ fontFamily: 'Oswald, sans-serif', fontSize: '28px', fontWeight: 700 }}>{info.name}</h1>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>2024/25 Sezonu</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-btn ${activeTab === 'puan' ? 'active' : ''}`} onClick={() => setActiveTab('puan')}>Puan Durumu</button>
        <button className={`tab-btn ${activeTab === 'maclar' ? 'active' : ''}`} onClick={() => setActiveTab('maclar')}>Karşılaşmalar</button>
      </div>

      {/* Puan tablosu */}
      {activeTab === 'puan' && (
        <div className="card">
          <table className="standings-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Takım</th>
                <th>O</th>
                <th>G</th>
                <th>B</th>
                <th>M</th>
                <th>AG</th>
                <th>AV</th>
                <th>P</th>
                <th>Son 5</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row, i) => {
                const rank = i + 1
                const zoneClass = getZoneClass(rank, info)
                const teamName = TEAM_NAMES[row.teamId] || row.teamId
                const teamLogo = TEAM_LOGOS[row.teamId]
                const gd = row.goalsFor - row.goalsAgainst
                return (
                  <tr key={row.teamId} className={zoneClass}>
                    <td><span className="rank-number">{rank}</span></td>
                    <td>
                      <div className="team-cell">
                        <span className="team-cell-logo">
                          {teamLogo ? <img src={teamLogo} alt={teamName} width="20" height="20" /> : '⚽'}
                        </span>
                        {teamName}
                      </div>
                    </td>
                    <td>{row.played}</td>
                    <td>{row.won}</td>
                    <td>{row.drawn}</td>
                    <td>{row.lost}</td>
                    <td>{row.goalsFor}</td>
                    <td style={{ color: gd > 0 ? 'var(--accent-green)' : gd < 0 ? 'var(--accent-red)' : 'inherit' }}>
                      {gd > 0 ? `+${gd}` : gd}
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{row.points}</td>
                    <td>
                      <div className="form-badges">
                        {(row.form || []).map((f, fi) => (
                          <span key={fi} className={`form-badge form-${f}`}>{f}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {standings.length > 0 && (
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: '16px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-green)', display: 'inline-block' }} />
                Şampiyonlar Ligi
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-orange)', display: 'inline-block' }} />
                Avrupa Ligi
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-red)', display: 'inline-block' }} />
                Küme Düşme
              </span>
            </div>
          )}
        </div>
      )}

      {/* Maçlar */}
      {activeTab === 'maclar' && (
        <div className="card">
          {matches.length === 0
            ? <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Bu lig için sonuç bulunamadı.</div>
            : matches.map(m => <MatchCard key={m.id} match={m} />)
          }
        </div>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { getMatches, getLeagues } from '../api/client'
import MatchCard from '../components/MatchCard'

const LEAGUE_INFO = {
  superlig:      { name: 'Süper Lig',        flag: '🇹🇷', color: '#E30A17' },
  premierleague: { name: 'Premier Lig',       flag: '🏴',  color: '#3D195B' },
  ucl:           { name: 'Şampiyonlar Ligi',  flag: '🇪🇺', color: '#00338D' },
  laliga:        { name: 'La Liga',            flag: '🇪🇸', color: '#EE8207' },
  bundesliga:    { name: 'Bundesliga',         flag: '🇩🇪', color: '#D20515' },
}

const NEWS = [
  { id: 1, title: 'Galatasaray, Şampiyonlar Ligi yolunda kritik virajda',     time: '18 dk önce', category: 'Süper Lig',   emoji: '🏆' },
  { id: 2, title: "Haaland'ın rekor kırma tehdidi: Bu sezon 38 gol",           time: '35 dk önce', category: 'Premier Lig', emoji: '⚽' },
  { id: 3, title: 'Real Madrid, Vinicius için dev sözleşme uzatma görüşmesi', time: '1 saat önce', category: 'La Liga',     emoji: '👑' },
  { id: 4, title: "Beşiktaş'ta yeni dönem: Teknik direktör arayışı hızlandı",  time: '2 saat önce', category: 'Süper Lig', emoji: '🦅' },
  { id: 5, title: "Fenerbahçe'nin yıldızına dev talip: Transfer teklifi hazır", time: '3 saat önce', category: 'Süper Lig',  emoji: '🔵' },
]

function groupMatchesByLeague(matches) {
  return matches.reduce((acc, m) => {
    if (!acc[m.leagueId]) acc[m.leagueId] = []
    acc[m.leagueId].push(m)
    return acc
  }, {})
}

export default function HomePage() {
  const [matches, setMatches] = useState([])
  const [leagues, setLeagues] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      getMatches(),
      getLeagues() // client.js'den gelen fonksiyon
    ])
      .then(([matchData, leagueData]) => {
        setMatches(matchData)
        const leagueMap = {}
        leagueData.forEach(l => leagueMap[l.id] = l)
        setLeagues(leagueMap)
        setLoading(false)
      })
      .catch(err => {
        setError('Veritabanına bağlanılamadı. Lütfen backend sunucusunu kontrol edin.')
        setLoading(false)
      })
  }, [])

  // Live-simulate minute updates every 30s
  useEffect(() => {
    const interval = setInterval(() => {
      setMatches(prev => prev.map(m =>
        m.status === 'live' && m.minute < 90
          ? { ...m, minute: m.minute + 1 }
          : m
      ))
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  const liveMatches = matches.filter(m => m.status === 'live')
  const grouped = groupMatchesByLeague(matches)

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <span>Karşılaşmalar yükleniyor...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="error-state">
        <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚠️</div>
        <div style={{ fontWeight: 700, marginBottom: '4px' }}>Bağlantı Sorunu</div>
        <div style={{ fontSize: '13px', opacity: 0.8 }}>{error}</div>
        <div style={{ marginTop: '8px', fontSize: '12px', opacity: 0.6 }}>
          İpucu: Backend projesini Maven ile başlattığınızdan emin olun.
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Canlı maçlar özet */}
      {liveMatches.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div className="section-header">
            <span className="section-title">📡 Canlı Maçlar</span>
            <span className="section-badge">CANLI • {liveMatches.length}</span>
          </div>
          <div className="card">
            {liveMatches.map(m => <MatchCard key={m.id} match={m} />)}
          </div>
        </div>
      )}

      {/* Ana grid: maçlar + sağ panel */}
      <div className="home-grid">
        <div>
          {Object.entries(grouped).map(([leagueId, leagueMatches]) => {
            const info = leagues[leagueId] || { name: leagueId, flag: '🏆', color: '#666' }
            const nonLive = leagueMatches.filter(m => m.status !== 'live')
            if (nonLive.length === 0) return null
            return (
              <div key={leagueId} className="league-group">
                <div className="card">
                  <div className="card-header">
                    <div className="league-badge">
                      <span>{info.logoUrl ? <img src={info.logoUrl} alt={info.name} width="16" height="16" /> : info.flag}</span>
                      <span>{info.name}</span>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {nonLive.length} maç
                    </span>
                  </div>
                  {nonLive.map(m => <MatchCard key={m.id} match={m} />)}
                </div>
              </div>
            )
          })}
        </div>

        {/* Sağ panel - haberler */}
        <div className="right-panel">
          <div className="card">
            <div className="card-header">
              <span>📰 Son Haberler</span>
            </div>
            <div className="news-list">
              {NEWS.map(n => (
                <div key={n.id} className="news-item">
                  <span className="news-emoji">{n.emoji}</span>
                  <div className="news-content">
                    <div className="news-title">{n.title}</div>
                    <div className="news-meta">
                      <span className="news-category">{n.category}</span>
                      <span>{n.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

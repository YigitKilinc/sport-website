import { Link } from 'react-router-dom'

const TEAM_LOGOS = {
  gs: 'https://media.api-sports.io/football/teams/610.png',
  fb: 'https://media.api-sports.io/football/teams/611.png',
  bjk: 'https://media.api-sports.io/football/teams/541.png',
  ts: 'https://media.api-sports.io/football/teams/549.png',
  sams: 'https://media.api-sports.io/football/teams/1410.png',
  eyup: 'https://media.api-sports.io/football/teams/4849.png',
  ba: 'https://media.api-sports.io/football/teams/601.png',
  sivas: 'https://media.api-sports.io/football/teams/562.png',
  antalya: 'https://media.api-sports.io/football/teams/609.png',
  kasimpasa: 'https://media.api-sports.io/football/teams/559.png',
  konya: 'https://media.api-sports.io/football/teams/563.png',
  goztepe: 'https://media.api-sports.io/football/teams/560.png',
  alanya: 'https://media.api-sports.io/football/teams/564.png',
}

const TEAM_NAMES = {
  gs: 'Galatasaray', fb: 'Fenerbahçe', bjk: 'Beşiktaş', ts: 'Trabzonspor',
  sams: 'Samsunspor', eyup: 'Eyüpspor', ba: 'Başakşehir', sivas: 'Sivasspor',
  antalya: 'Antalyaspor', kasimpasa: 'Kasımpaşa', konya: 'Konyaspor', goztepe: 'Göztepe',
  alanya: 'Alanyaspor',
}

function MatchStatus({ match }) {
  if (match.status === 'live') {
    return (
      <div className="match-status status-live">
        <span className="live-dot" />
        {match.minute}'
      </div>
    )
  }
  if (match.status === 'upcoming') {
    return <div className="match-status status-upcoming">{match.time}</div>
  }
  return <div className="match-status status-finished">MS</div>
}

export default function MatchCard({ match }) {
  const homeTeam = match.homeTeamName || TEAM_NAMES[match.homeTeamId] || match.homeTeamId
  const awayTeam = match.awayTeamName || TEAM_NAMES[match.awayTeamId] || match.awayTeamId
  const homeLogo = match.homeTeamLogo || TEAM_LOGOS[match.homeTeamId]
  const awayLogo = match.awayTeamLogo || TEAM_LOGOS[match.awayTeamId]

  const scoreDisplay = match.status === 'upcoming'
    ? <span className="match-score" style={{ fontSize: '16px', color: 'var(--text-muted)', letterSpacing: 0 }}>v</span>
    : <span className="match-score">{match.homeScore ?? 0} - {match.awayScore ?? 0}</span>

  return (
    <Link to={`/mac/${match.id}`} className="match-card">
      <div className="team-side">
        <div className="team-logo">
          {homeLogo ? <img src={homeLogo} alt={homeTeam} style={{ width: '24px', height: '24px', objectFit: 'contain' }} /> : '⚽'}
        </div>
        <span className="team-name">{homeTeam}</span>
      </div>

      <div className="match-center">
        {scoreDisplay}
        <MatchStatus match={match} />
      </div>

      <div className="team-side away">
        <div className="team-logo">
          {awayLogo ? <img src={awayLogo} alt={awayTeam} style={{ width: '24px', height: '24px', objectFit: 'contain' }} /> : '⚽'}
        </div>
        <span className="team-name">{awayTeam}</span>
      </div>
    </Link>
  )
}

export { TEAM_NAMES, TEAM_LOGOS }

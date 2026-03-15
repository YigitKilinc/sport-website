const BASE_URL = 'http://localhost:8080/api'

async function apiFetch(path) {
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  return res.json()
}

export const getLeagues    = ()         => apiFetch('/leagues')
export const getMatches    = (params)   => apiFetch(`/matches${params ? `?${params}` : ''}`)
export const getMatch      = (id)       => apiFetch(`/matches/${id}`)
export const getTeam       = (id)       => apiFetch(`/teams/${id}`)
export const getStandings  = (leagueId) => apiFetch(`/standings/${leagueId}`)

package com.sporsite.backend.service;

import com.sporsite.backend.model.*;
import com.sporsite.backend.repository.*;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DataService {

    private final LeagueRepository leagueRepository;
    private final TeamRepository teamRepository;
    private final MatchRepository matchRepository;
    private final StandingRepository standingRepository;
    private final com.sporsite.backend.client.SportsApiClient sportsApiClient;

    public DataService(LeagueRepository leagueRepository, TeamRepository teamRepository,
                       MatchRepository matchRepository, StandingRepository standingRepository,
                       com.sporsite.backend.client.SportsApiClient sportsApiClient) {
        this.leagueRepository = leagueRepository;
        this.teamRepository = teamRepository;
        this.matchRepository = matchRepository;
        this.standingRepository = standingRepository;
        this.sportsApiClient = sportsApiClient;
    }

    @PostConstruct
    @Transactional
    public void init() {
        if (leagueRepository.count() == 0) {
            initLeagues();
        }
    }

    private void initLeagues() {
        leagueRepository.save(new League("superlig", "Trendyol Süper Lig", "Türkiye", "🇹🇷", "#E30A17", "https://media.api-sports.io/football/leagues/203.png"));
        leagueRepository.save(new League("premierleague", "Premier League", "İngiltere", "🏴", "#3D195B", "https://media.api-sports.io/football/leagues/39.png"));
        leagueRepository.save(new League("ucl", "UEFA Şampiyonlar Ligi", "Avrupa", "🇪🇺", "#00338D", "https://media.api-sports.io/football/leagues/2.png"));
    }

    // Removed mock initialization for matches and standings

    public List<Team> getAllTeams() { return teamRepository.findAll(); }
    public Team getTeamById(String id) { return teamRepository.findById(id).orElse(null); }
    public List<League> getAllLeagues() { return leagueRepository.findAll(); }
    
    public List<Match> getAllMatches() { 
        return matchRepository.findAll().stream().map(this::populateMatchInfo).collect(Collectors.toList()); 
    }
    public List<Match> getLiveMatches() { 
        return matchRepository.findByStatus("live").stream().map(this::populateMatchInfo).collect(Collectors.toList()); 
    }
    public List<Match> getMatchesByLeague(String leagueId) { 
        return matchRepository.findByLeagueId(leagueId).stream().map(this::populateMatchInfo).collect(Collectors.toList()); 
    }
    public Optional<Match> getMatchById(String id) { 
        return matchRepository.findById(id).map(this::populateMatchInfo); 
    }

    private Match populateMatchInfo(Match m) {
        Team h = teamRepository.findById(m.getHomeTeamId()).orElse(null);
        Team a = teamRepository.findById(m.getAwayTeamId()).orElse(null);
        if (h != null) { m.setHomeTeamName(h.getName()); m.setHomeTeamLogo(h.getLogo()); }
        if (a != null) { m.setAwayTeamName(a.getName()); m.setAwayTeamLogo(a.getLogo()); }
        return m;
    }

    public List<StandingRow> getStandings(String leagueId) { return standingRepository.findByLeagueId(leagueId); }

    @org.springframework.scheduling.annotation.Scheduled(fixedRate = 60000) // Her 1 dakikada bir çalıştır
    public void syncLiveMatches() {
        try {
            // Canlı maçları çek
            sportsApiClient.getLiveMatches().subscribe(json -> {
                System.out.println("API'den canlı maçlar alınıyor...");
                parseAndSaveLiveMatches(json);
            }, error -> {
                System.err.println("API canlı maç hatası: " + error.getMessage());
            });
            
            // Bugünün tüm maçlarını da çek
            String today = java.time.LocalDate.now().toString();
            sportsApiClient.getScheduledFixtures(today).subscribe(json -> {
                System.out.println("API'den günün maçları alınıyor...");
                parseAndSaveLiveMatches(json);
            }, error -> {
                System.err.println("API fikstür hatası: " + error.getMessage());
            });
        } catch(Exception e) {
            e.printStackTrace();
        }
    }

    private void parseAndSaveLiveMatches(String json) {
        System.out.println("GELEN JSON: " + json.substring(0, Math.min(json.length(), 500)));
        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            com.fasterxml.jackson.databind.JsonNode root = mapper.readTree(json);
            com.fasterxml.jackson.databind.JsonNode responseNode = root.get("response");

            if (responseNode != null && responseNode.isArray()) {
                for (com.fasterxml.jackson.databind.JsonNode fixtureNode : responseNode) {
                    
                    com.fasterxml.jackson.databind.JsonNode fixture = fixtureNode.get("fixture");
                    com.fasterxml.jackson.databind.JsonNode league = fixtureNode.get("league");
                    com.fasterxml.jackson.databind.JsonNode teams = fixtureNode.get("teams");
                    com.fasterxml.jackson.databind.JsonNode goals = fixtureNode.get("goals");
                    com.fasterxml.jackson.databind.JsonNode eventsNode = fixtureNode.get("events");
                    
                    String matchId = fixture.get("id").asText();
                    String status = fixture.get("status").get("short").asText();
                    int elapsed = fixture.get("status").get("elapsed").asInt(0);
                    
                    // live status mapping
                    if (status.equals("1H") || status.equals("2H") || status.equals("HT") || status.equals("ET") || status.equals("P")) {
                        status = "live";
                    } else if (status.equals("FT") || status.equals("AET") || status.equals("PEN")) {
                        status = "finished";
                    } else if (status.equals("NS")) {
                        status = "upcoming";
                    }

                    String homeTeamId = teams.get("home").get("id").asText();
                    String awayTeamId = teams.get("away").get("id").asText();
                    
                    // Update or create teams
                    saveTeamIfNotExists(teams.get("home"));
                    saveTeamIfNotExists(teams.get("away"));

                    // Fetch existing match or create new
                    Match match = matchRepository.findById(matchId).orElse(new Match());
                    match.setId(matchId);
                    match.setLeagueId(league.get("id").asText());
                    // League Name handling can be added if needed, sticking to ID for now

                    match.setHomeTeamId(homeTeamId);
                    match.setAwayTeamId(awayTeamId);
                    
                    match.setHomeScore(goals.get("home").isNull() ? 0 : goals.get("home").asInt());
                    match.setAwayScore(goals.get("away").isNull() ? 0 : goals.get("away").asInt());
                    match.setMinute(elapsed);
                    match.setStatus(status);
                    
                    // Parse date and time from the date provided
                    String[] dateTimeParts = fixture.get("date").asText().split("T");
                    if (dateTimeParts.length > 1) {
                        match.setDate(dateTimeParts[0]);
                        match.setTime(dateTimeParts[1].substring(0, 5)); // HH:mm
                    }

                    // Sourced basic events
                    List<MatchEvent> events = new ArrayList<>();
                    if (eventsNode != null && eventsNode.isArray()) {
                        for (com.fasterxml.jackson.databind.JsonNode ev : eventsNode) {
                            MatchEvent event = new MatchEvent();
                            
                            // To ensure uniqueness using hash or index might be required but simple approach:
                            String type = ev.get("type").asText().toLowerCase();
                            String detail = ev.get("detail").asText().toLowerCase();

                            String evtType = "other";
                            if (type.equals("goal")) evtType = "goal";
                            else if (type.equals("card") && detail.contains("yellow")) evtType = "yellow";
                            else if (type.equals("card") && detail.contains("red")) evtType = "red";
                            else if (type.equals("subst")) evtType = "sub";

                            if (evtType.equals("other")) continue; // Sadece önemli eventleri al
                            
                            event.setId(matchId + "-" + ev.get("time").get("elapsed").asText() + "-" + ev.get("team").get("id").asText() + "-" + evtType + "-" + java.util.UUID.randomUUID().toString().substring(0, 8));
                            event.setMinute(ev.get("time").get("elapsed").asInt(0));
                            event.setType(evtType);
                            event.setTeamId(ev.get("team").get("id").asText());
                            event.setPlayer(ev.get("player").get("name").asText());
                            event.setAssist(ev.has("assist") && !ev.get("assist").isNull() && ev.get("assist").has("name") && !ev.get("assist").get("name").isNull() ? ev.get("assist").get("name").asText() : null);
                            events.add(event);
                        }
                    }
                    
                    // Prevent duplicate exception
                    if (match.getEvents() != null) {
                        match.getEvents().clear();
                        match.getEvents().addAll(events);
                    } else {
                        match.setEvents(events);
                    }
                    
                    matchRepository.save(match);
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void saveTeamIfNotExists(com.fasterxml.jackson.databind.JsonNode teamNode) {
        String teamId = teamNode.get("id").asText();
        if (!teamRepository.existsById(teamId)) {
            Team team = new Team();
            team.setId(teamId);
            team.setName(teamNode.get("name").asText());
            team.setShortName(teamNode.get("name").asText().length() > 3 ? teamNode.get("name").asText().substring(0, 3).toUpperCase() : teamNode.get("name").asText().toUpperCase());
            team.setLogo(teamNode.get("logo").asText());
            teamRepository.save(team);
        }
    }
}

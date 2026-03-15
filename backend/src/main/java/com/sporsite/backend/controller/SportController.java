package com.sporsite.backend.controller;

import com.sporsite.backend.model.*;
import com.sporsite.backend.service.DataService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class SportController {

    private final DataService dataService;

    public SportController(DataService dataService) {
        this.dataService = dataService;
    }

    // ─── LEAGUES ─────────────────────────────────────────────────────────────
    @GetMapping("/leagues")
    public List<League> getLeagues() {
        return dataService.getAllLeagues();
    }

    // ─── TEAMS ───────────────────────────────────────────────────────────────
    @GetMapping("/teams")
    public List<Team> getTeams() {
        return dataService.getAllTeams();
    }

    @GetMapping("/teams/{id}")
    public Team getTeam(@PathVariable String id) {
        return dataService.getTeamById(id);
    }

    // ─── MATCHES ─────────────────────────────────────────────────────────────
    @GetMapping("/matches")
    public List<Match> getMatches(@RequestParam(required = false) String league,
                                   @RequestParam(required = false) String status) {
        List<Match> result;
        if (league != null) {
            result = dataService.getMatchesByLeague(league);
        } else if ("live".equals(status)) {
            result = dataService.getLiveMatches();
        } else {
            result = dataService.getAllMatches();
        }
        return result;
    }

    @GetMapping("/matches/{id}")
    public Optional<Match> getMatch(@PathVariable String id) {
        return dataService.getMatchById(id);
    }

    // ─── STANDINGS ───────────────────────────────────────────────────────────
    @GetMapping("/standings/{leagueId}")
    public List<StandingRow> getStandings(@PathVariable String leagueId) {
        return dataService.getStandings(leagueId);
    }
}

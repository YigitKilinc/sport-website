package com.sporsite.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "matches")
public class Match {
    @Id
    private String id;
    private String leagueId;
    private String homeTeamId;
    private String awayTeamId;
    private Integer homeScore;
    private Integer awayScore;
    @jakarta.persistence.Column(name = "\"minute\"")
    private Integer minute;
    private String status; // live, upcoming, finished
    private String date;
    private String time;
    private int week;

    // Dinamik isim ve logolar (Frontend kolaylığı için)
    private String homeTeamName;
    private String homeTeamLogo;
    private String awayTeamName;
    private String awayTeamLogo;

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinColumn(name = "match_id")
    private List<MatchEvent> events;

    @Embedded
    private MatchStats stats;
}

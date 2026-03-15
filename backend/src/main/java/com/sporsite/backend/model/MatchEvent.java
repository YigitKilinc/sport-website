package com.sporsite.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "match_events")
public class MatchEvent {
    @Id
    private String id;
    @jakarta.persistence.Column(name = "\"minute\"")
    private int minute;
    private String type; // goal, yellow, red, sub
    private String teamId;
    private String player;
    private String assist;
}

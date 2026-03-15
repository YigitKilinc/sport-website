package com.sporsite.backend.repository;

import com.sporsite.backend.model.Match;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatchRepository extends JpaRepository<Match, String> {
    List<Match> findByLeagueId(String leagueId);
    List<Match> findByStatus(String status);
}

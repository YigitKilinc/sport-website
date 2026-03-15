package com.sporsite.backend.repository;

import com.sporsite.backend.model.StandingRow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StandingRepository extends JpaRepository<StandingRow, Long> {
    List<StandingRow> findByLeagueId(String leagueId);
}

package com.sporsite.backend.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Component
public class SportsApiClient {
    private final WebClient webClient;

    public SportsApiClient(WebClient.Builder webClientBuilder, @Value("${api-sports.key}") String apiKey) {
        this.webClient = webClientBuilder
                .baseUrl("https://v3.football.api-sports.io")
                .defaultHeader("x-apisports-key", apiKey)
                .build();
    }

    public Mono<String> getLiveMatches() {
        return this.webClient.get()
                .uri("/fixtures?live=all")
                .retrieve()
                .bodyToMono(String.class);
    }

    public Mono<String> getScheduledFixtures(String date) {
        return this.webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/fixtures")
                        .queryParam("date", date)
                        .queryParam("timezone", "Europe/Istanbul")
                        .build())
                .retrieve()
                .bodyToMono(String.class);
    }

    public Mono<String> getLeagues() {
        return this.webClient.get()
                .uri("/leagues")
                .retrieve()
                .bodyToMono(String.class);
    }

    public Mono<String> getStandings(int leagueId, int season) {
        return this.webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/standings")
                        .queryParam("league", leagueId)
                        .queryParam("season", season)
                        .build())
                .retrieve()
                .bodyToMono(String.class);
    }
}

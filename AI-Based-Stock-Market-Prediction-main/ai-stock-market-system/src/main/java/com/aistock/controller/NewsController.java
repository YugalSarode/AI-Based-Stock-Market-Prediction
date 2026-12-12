package com.aistock.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.Map;

@RestController
@RequestMapping("/api/news")
@CrossOrigin(origins = "http://localhost:5173")
public class NewsController {

    private final RestClient restClient;

    public NewsController() {
        this.restClient = RestClient.create();
    }

    @GetMapping("/sentiment/{symbol}")
    public ResponseEntity<String> getNewsSentiment(@PathVariable String symbol) {
        try {
            // Forward the request to the Python NLP model
            Map<String, String> payload = Map.of("symbol", symbol);
            
            String pythonResponse = restClient.post()
                    .uri("http://localhost:5000/sentiment")
                    .header("Content-Type", "application/json")
                    .body(payload)
                    .retrieve()
                    .body(String.class);

            return ResponseEntity.ok(pythonResponse);
            
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("{\"error\": \"Failed to analyze news sentiment from Python service.\"}");
        }
    }
}
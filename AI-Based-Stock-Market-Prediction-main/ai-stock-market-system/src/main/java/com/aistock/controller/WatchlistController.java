package com.aistock.controller;

import com.aistock.model.Watchlist;
import com.aistock.repository.WatchlistRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/watchlist")
@CrossOrigin(origins = "http://localhost:5173")
public class WatchlistController {

    private final WatchlistRepository watchlistRepository;

    public WatchlistController(WatchlistRepository watchlistRepository) {
        this.watchlistRepository = watchlistRepository;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<Watchlist>> getUserWatchlist(@PathVariable String userId) {
        return ResponseEntity.ok(watchlistRepository.findByUserId(userId));
    }

    @PostMapping("/add")
    public ResponseEntity<?> addToWatchlist(@RequestBody Map<String, String> payload) {
        String userId = payload.getOrDefault("userId", "default_user");
        String symbol = payload.get("symbol");
        String companyName = payload.getOrDefault("companyName", symbol);

        if (symbol == null || symbol.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Symbol is required"));
        }

        if (watchlistRepository.findByUserIdAndSymbol(userId, symbol).isPresent()) {
            return ResponseEntity.ok(Map.of("message", "Stock already in watchlist"));
        }

        Watchlist item = watchlistRepository.save(new Watchlist(userId, symbol.toUpperCase(), companyName));
        return ResponseEntity.ok(item);
    }

    @DeleteMapping("/remove/{userId}/{symbol}")
    public ResponseEntity<?> removeFromWatchlist(@PathVariable String userId, @PathVariable String symbol) {
        watchlistRepository.deleteByUserIdAndSymbol(userId, symbol.toUpperCase());
        return ResponseEntity.ok(Map.of("message", "Removed from watchlist"));
    }
}
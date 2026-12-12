package com.aistock.controller;

import com.aistock.model.Holding;
import com.aistock.repository.PortfolioRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/portfolio")
@CrossOrigin(origins = "http://localhost:5173")
public class PortfolioController {

    private final PortfolioRepository portfolioRepository;

    public PortfolioController(PortfolioRepository portfolioRepository) {
        this.portfolioRepository = portfolioRepository;
    }

    // Get all holdings for a user
    @GetMapping("/{userId}")
    public ResponseEntity<List<Holding>> getUserPortfolio(@PathVariable String userId) {
        return ResponseEntity.ok(portfolioRepository.findByUserId(userId));
    }

    // Add a new stock holding
    @PostMapping("/add")
    public ResponseEntity<?> addHolding(@RequestBody Holding holding) {
        if (holding.getUserId() == null || holding.getUserId().isEmpty()) {
            holding.setUserId("default_user");
        }
        holding.setSymbol(holding.getSymbol().toUpperCase());
        holding.setPurchaseDate(LocalDateTime.now());
        
        Holding savedHolding = portfolioRepository.save(holding);
        return ResponseEntity.ok(savedHolding);
    }

    // Remove (sell) a holding
    @DeleteMapping("/remove/{id}")
    public ResponseEntity<?> removeHolding(@PathVariable String id) {
        portfolioRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Holding removed successfully"));
    }
}
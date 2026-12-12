package com.aistock.controller;

import com.aistock.model.Alert;
import com.aistock.repository.AlertRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alerts")
@CrossOrigin(origins = "http://localhost:5173")
public class AlertController {

    private final AlertRepository alertRepository;

    public AlertController(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<Alert>> getUserAlerts(@PathVariable String userId) {
        return ResponseEntity.ok(alertRepository.findByUserId(userId));
    }

    @PostMapping("/create")
    public ResponseEntity<Alert> createAlert(@RequestBody Alert alert) {
        if (alert.getUserId() == null || alert.getUserId().isEmpty()) {
            alert.setUserId("default_user");
        }
        Alert savedAlert = alertRepository.save(alert);
        return ResponseEntity.ok(savedAlert);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteAlert(@PathVariable String id) {
        alertRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Alert deleted successfully"));
    }
}
package com.aistock.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "alerts")
public class Alert {

    @Id
    private String id;
    private String userId;
    private String symbol;
    private String alertType; // e.g., "TARGET_REACHED", "STOP_LOSS", "HIGH_RISK"
    private String message;
    private boolean active;
    private LocalDateTime createdAt;

    public Alert() {
        this.active = true;
        this.createdAt = LocalDateTime.now();
    }

    public Alert(String userId, String symbol, String alertType, String message) {
        this.userId = userId;
        this.symbol = symbol.toUpperCase();
        this.alertType = alertType;
        this.message = message;
        this.active = true;
        this.createdAt = LocalDateTime.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public String getAlertType() { return alertType; }
    public void setAlertType(String alertType) { this.alertType = alertType; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
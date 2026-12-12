package com.aistock.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "watchlists")
public class Watchlist {

    @Id
    private String id;
    private String userId;
    private String symbol;
    private String companyName;
    private LocalDateTime addedAt;

    public Watchlist() {
        this.addedAt = LocalDateTime.now();
    }

    public Watchlist(String userId, String symbol, String companyName) {
        this.userId = userId;
        this.symbol = symbol;
        this.companyName = companyName;
        this.addedAt = LocalDateTime.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public LocalDateTime getAddedAt() { return addedAt; }
    public void setAddedAt(LocalDateTime addedAt) { this.addedAt = addedAt; }
}
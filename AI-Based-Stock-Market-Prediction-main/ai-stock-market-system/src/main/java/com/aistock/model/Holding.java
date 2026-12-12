package com.aistock.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "holdings")
public class Holding {

    @Id
    private String id;
    private String userId;
    private String symbol;
    private int quantity;
    private double averageBuyPrice;
    private LocalDateTime purchaseDate;

    public Holding() {}

    public Holding(String userId, String symbol, int quantity, double averageBuyPrice) {
        this.userId = userId;
        this.symbol = symbol.toUpperCase();
        this.quantity = quantity;
        this.averageBuyPrice = averageBuyPrice;
        this.purchaseDate = LocalDateTime.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public double getAverageBuyPrice() { return averageBuyPrice; }
    public void setAverageBuyPrice(double averageBuyPrice) { this.averageBuyPrice = averageBuyPrice; }

    public LocalDateTime getPurchaseDate() { return purchaseDate; }
    public void setPurchaseDate(LocalDateTime purchaseDate) { this.purchaseDate = purchaseDate; }
}
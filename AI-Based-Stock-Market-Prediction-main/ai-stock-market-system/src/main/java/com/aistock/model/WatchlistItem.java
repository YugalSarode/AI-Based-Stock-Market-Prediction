package com.aistock.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "watchlist")
public class WatchlistItem {

    @Id
    private String id;
    private String username;
    private String symbol;
    private String exchange;

    public WatchlistItem() {}

    public WatchlistItem(String username, String symbol, String exchange) {
        this.username = username;
        this.symbol = symbol;
        this.exchange = exchange;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public String getExchange() { return exchange; }
    public void setExchange(String exchange) { this.exchange = exchange; }
}
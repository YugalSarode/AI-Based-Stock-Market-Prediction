package com.aistock.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
public class PredictionService {
    private final StockService stockService;
    private final RestClient mlClient;
    private final ObjectMapper objectMapper;

    public PredictionService(StockService stockService) {
        this.stockService = stockService;
        this.objectMapper = new ObjectMapper();
        this.mlClient = RestClient.builder()
                .baseUrl("http://localhost:5000")
                .build();
    }

    public String predictStock(String stockName) {
        try {
            String cleanSymbol = stockName.toUpperCase().trim();
            Map<String, Object> stockData = stockService.getStockTimeSeries(cleanSymbol);

            if (stockData == null || !stockData.containsKey("Time Series (Daily)")) {
                return "{\"error\":\"Failed to fetch historical data for prediction\"}";
            }

            @SuppressWarnings("unchecked")
            Map<String, Map<String, String>> timeSeries = (Map<String, Map<String, String>>) stockData.get("Time Series (Daily)");
            
            List<Double> allPrices = new ArrayList<>();
            List<String> sortedDates = new ArrayList<>(timeSeries.keySet());
            Collections.reverse(sortedDates);

            for (String date : sortedDates) {
                Map<String, String> dayData = timeSeries.get(date);
                if (dayData != null && dayData.containsKey("4. close")) {
                    try {
                        double closePrice = Double.parseDouble(dayData.get("4. close"));
                        if (closePrice > 0) allPrices.add(closePrice);
                    } catch (Exception ignored) {}
                }
            }

            List<Double> prices;
            if (allPrices.size() > 30) {
                prices = new ArrayList<>(allPrices.subList(allPrices.size() - 30, allPrices.size()));
            } else {
                prices = new ArrayList<>(allPrices);
            }

            if (prices.size() < 5) {
                return "{\"error\":\"Not enough historical data available\"}";
            }

            Map<String, Object> request = Map.of("prices", prices);
            return mlClient
                    .post()
                    .uri("/predict")
                    .body(request)
                    .retrieve()
                    .body(String.class);
        } catch (Exception e) {
            return "{\"error\":\"Prediction failed: " + e.getMessage().replace("\"", "'") + "\"}";
        }
    }
}
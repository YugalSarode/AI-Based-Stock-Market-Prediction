package com.aistock.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class StockService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public StockService() {
        this.restClient = RestClient.builder()
                .defaultHeader("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
                .defaultHeader("Accept", "application/json")
                .build();
        this.objectMapper = new ObjectMapper();
    }

    public Map<String, Object> getStockTimeSeries(String symbol) {
        try {
            String cleanSymbol = symbol.toUpperCase().replace(".NS", "").replace(".BSE", "").trim();
            String yahooSymbol = cleanSymbol + ".NS";

            // Query Yahoo Finance chart endpoint for 30-day daily quotes
            String url = "https://query1.finance.yahoo.com/v8/finance/chart/" + yahooSymbol + "?range=1mo&interval=1d";
            String responseJson = restClient.get().uri(url).retrieve().body(String.class);

            JsonNode root = objectMapper.readTree(responseJson);
            JsonNode result = root.path("chart").path("result");

            if (result.isArray() && result.size() > 0) {
                JsonNode dataNode = result.get(0);
                JsonNode timestamps = dataNode.path("timestamp");
                JsonNode quote = dataNode.path("indicators").path("quote").get(0);

                if (timestamps.isArray() && quote != null) {
                    JsonNode opens = quote.path("open");
                    JsonNode highs = quote.path("high");
                    JsonNode lows = quote.path("low");
                    JsonNode closes = quote.path("close");
                    JsonNode volumes = quote.path("volume");

                    Map<String, Object> timeSeriesMap = new LinkedHashMap<>();

                    for (int i = timestamps.size() - 1; i >= 0; i--) {
                        if (timestamps.get(i) == null || timestamps.get(i).isNull()) continue;

                        long epochSecond = timestamps.get(i).asLong();
                        String dateKey = Instant.ofEpochSecond(epochSecond)
                                .atZone(ZoneId.of("Asia/Kolkata"))
                                .toLocalDate()
                                .format(DateTimeFormatter.ISO_LOCAL_DATE);

                        double closeVal = (closes.has(i) && !closes.get(i).isNull()) ? closes.get(i).asDouble() : 0.0;
                        double openVal = (opens.has(i) && !opens.get(i).isNull()) ? opens.get(i).asDouble() : closeVal;
                        double highVal = (highs.has(i) && !highs.get(i).isNull()) ? highs.get(i).asDouble() : closeVal;
                        double lowVal = (lows.has(i) && !lows.get(i).isNull()) ? lows.get(i).asDouble() : closeVal;
                        long volVal = (volumes.has(i) && !volumes.get(i).isNull()) ? volumes.get(i).asLong() : 100000L;

                        if (closeVal > 0) {
                            Map<String, String> ohlcv = new HashMap<>();
                            ohlcv.put("1. open", String.format(Locale.US, "%.2f", openVal));
                            ohlcv.put("2. high", String.format(Locale.US, "%.2f", highVal));
                            ohlcv.put("3. low", String.format(Locale.US, "%.2f", lowVal));
                            ohlcv.put("4. close", String.format(Locale.US, "%.2f", closeVal));
                            ohlcv.put("5. volume", String.valueOf(volVal));

                            timeSeriesMap.put(dateKey, ohlcv);
                        }
                    }

                    if (!timeSeriesMap.isEmpty()) {
                        Map<String, Object> finalResponse = new HashMap<>();
                        finalResponse.put("Meta Data", Map.of("2. Symbol", cleanSymbol));
                        finalResponse.put("Time Series (Daily)", timeSeriesMap);
                        return finalResponse;
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Market data fetch error for " + symbol + ": " + e.getMessage());
        }

        return Map.of("error", "Failed to fetch live quotes for " + symbol);
    }
}
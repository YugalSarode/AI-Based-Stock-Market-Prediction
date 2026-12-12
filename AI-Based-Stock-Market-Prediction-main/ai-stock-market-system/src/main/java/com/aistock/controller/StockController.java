package com.aistock.controller;

import com.aistock.service.StockService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController	
@RequestMapping("/api/stocks")
@CrossOrigin(origins = "http://localhost:5173")
public class StockController {

    private final StockService stockService;

    public StockController(StockService stockService) {
        this.stockService = stockService;
    }

    @GetMapping("/{symbol}")
    public ResponseEntity<Map<String, Object>> getStock(
            @PathVariable String symbol) {

        Map<String, Object> stockData = stockService.getStockTimeSeries(symbol);
        return ResponseEntity.ok(stockData);
    }
}
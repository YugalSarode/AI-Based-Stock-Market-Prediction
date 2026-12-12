package com.aistock.repository;

import com.aistock.model.Holding;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface PortfolioRepository extends MongoRepository<Holding, String> {
    List<Holding> findByUserId(String userId);
}
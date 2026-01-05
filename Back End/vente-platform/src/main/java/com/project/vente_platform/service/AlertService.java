package com.project.vente_platform.service;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.project.vente_platform.model.Alert;
import com.project.vente_platform.model.Product;
import com.project.vente_platform.repository.AlertRepository;
import com.project.vente_platform.repository.CategoryRepository;
import com.project.vente_platform.repository.ProductRepository;

import jakarta.transaction.Transactional;

@Service
public class AlertService {

    private final AlertRepository alertRepository;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    private Set<Long> lastTop10Products = new HashSet<>();
    private Set<Long> lastTop10Categories = new HashSet<>();

    public AlertService(AlertRepository alertRepository, ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.alertRepository = alertRepository;
        this.productRepository = productRepository;
		this.categoryRepository = categoryRepository;
    }

    @Scheduled(fixedRate = 1000)
    public void checkAlerts() {
        // -----------------------
        // 1️⃣ Top 10 products by rank
        // -----------------------
        List<Product> top10Products = productRepository.findTop10ByOrderByRankAsc();

        for (Product p : top10Products) {
            if (!lastTop10Products.contains(p.getId())) {
                createAlert(p.getId(), null, "New product in top 10");
            }
        }
        lastTop10Products = top10Products.stream()
                                         .map(Product::getId)
                                         .collect(Collectors.toSet());

        // -----------------------
        // 1️⃣ Top 10 categpries by rank
        // -----------------------
        int topLimit = 10;
        List<Object[]> topCategories = categoryRepository.findTopCategoriesByRating(topLimit);

        for (Object[] row : topCategories) {
            Long categoryId = ((Number) row[0]).longValue();
            String categoryName = (String) row[1];
            Double avgRating = ((Number) row[2]).doubleValue();

            if (!lastTop10Categories.contains(categoryId)) {
                createAlert(null, categoryId, "Category in top 10 by rating");
            }
        }

        // Update memory for next run
        lastTop10Categories = topCategories.stream()
                                           .map(row -> ((Number) row[0]).longValue())
                                           .collect(Collectors.toSet());

    }

    public void createAlert(Long productId, Long categoryId, String type) {
        Alert alert = new Alert();
        alert.setProductId(productId);
        alert.setCategoryId(categoryId);
        alert.setAlertType(type);
        alert.setCreatedAt(Instant.now());
        alert.setStatus("NEW");
        alertRepository.save(alert);
    }
    
    @Transactional
    public void markAlertsAsRead(List<Long> alertIds) {
        alertRepository.markAsRead(alertIds);
    }
}

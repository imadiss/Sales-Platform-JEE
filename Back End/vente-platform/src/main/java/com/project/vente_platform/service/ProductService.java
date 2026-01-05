package com.project.vente_platform.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.project.vente_platform.model.Alert;
import com.project.vente_platform.model.Product;
import com.project.vente_platform.repository.AlertRepository;
import com.project.vente_platform.repository.ProductRepository;

import jakarta.transaction.Transactional;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final AlertRepository alertRepository;

    public ProductService(ProductRepository productRepository, AlertRepository alertRepository) {
        this.productRepository = productRepository;
		this.alertRepository = alertRepository;
    }

    
    public Product createProduct(Product product) {
        Optional<Product> existing = productRepository.findByAsin(product.getAsin());
        if (existing.isPresent()) {
            throw new IllegalArgumentException("Product with this ASIN already exists");
        }
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product product) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        // Track category change
        if (existing.getCategory() != null 
            && product.getCategory() != null 
            && !existing.getCategory().getId().equals(product.getCategory().getId())) {
            
            // Create alert for category change
            Alert alert = new Alert();
            alert.setProductId(existing.getId());
            alert.setCategoryId(product.getCategory().getId());
            alert.setAlertType("Category changed");
            alert.setCreatedAt(Instant.now());
            alert.setStatus("NEW");
            alertRepository.save(alert);
        }

        // Update product fields
        existing.setAsin(product.getAsin());
        existing.setName(product.getName());
        existing.setProductLink(product.getProductLink());
        existing.setPrice(product.getPrice());
        existing.setRating(product.getRating());
        existing.setRank(product.getRank());
        existing.setReviewsCount(product.getReviewsCount());
        existing.setSellersCount(product.getSellersCount());
        existing.setStockQuantity(product.getStockQuantity());
        existing.setActive(product.isActive());
        existing.setImageUrl(product.getImageUrl());
        existing.setCategory(product.getCategory());

        return productRepository.save(existing);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        productRepository.forceDeleteById(id);
    }
    
    public void deleteProducts(List<Long> ids) {
        productRepository.deleteAllById(ids);
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Optional<Product> getProductByAsin(String asin) {
        return productRepository.findByAsin(asin);
    }

    
    public List<Product> findProductsByName(String name) {
        List<Product> products = productRepository.findByNameContainingIgnoreCase(name);
        return products;
    }
    
    
    public List<Product> searchProducts(String asin, String name) {
        return productRepository.findByAsinOrNameContainingIgnoreCase(asin, name);
    }

    public List<Product> findFilteredProducts(Long categoryId, BigDecimal minPrice, BigDecimal maxPrice,
                                              BigDecimal minRating, Sort sort) {
        return productRepository.findFilteredProducts(categoryId, minPrice, maxPrice, minRating, sort);
    }

    
    public long countProducts() {
        return productRepository.countProducts();
    }

    public BigDecimal getAveragePrice() {
        return productRepository.findAveragePrice();
    }

    public Double getAverageRating() {
        return productRepository.findAverageRating();
    }

    public List<Product> getTopRatedProducts(Pageable pageable) {
        return productRepository.findTopRated(pageable);
    }

    public List<Object[]> getTopProductsBySales(Pageable pageable) {
        return productRepository.findTopBySales(pageable);
    }

    public Map<String, BigDecimal> getAveragePriceByCategory() {
        List<Object[]> results = productRepository.getAveragePriceByCategory();
        Map<String, BigDecimal> jsonResult = new LinkedHashMap<>();
        
        for (Object[] row : results) {
            String categoryName = (String) row[0];
            Double avgPriceDouble = (Double) row[1];
            BigDecimal avgPrice = BigDecimal.valueOf(avgPriceDouble);
            jsonResult.put(categoryName, avgPrice);
        }
        
        return jsonResult;
    }

    public List<Map<String, Object>> getTopRatedByCategory(Pageable pageable) {

        List<Product> products = productRepository.findTopRatedPerCategory(pageable);

        return products.stream().map(p -> {
            Map<String, Object> json = new HashMap<>();
            json.put("category", p.getCategory().getName());
            json.put("id", p);
            return json;
        }).toList();
    }



    public List<Map<String, Object>> getTopSellingPerCategory() {
        List<Object[]> results = productRepository.findTopSellingPerCategory();

        return results.stream().map(row -> {
            Map<String, Object> json = new HashMap<>();
            json.put("category", row[4]); // category_name
            Map<String, Object> product = new HashMap<>();
            product.put("id", row[0]);
            product.put("name", row[1]);
            product.put("price", row[2]);
            product.put("rating", row[3]);
            product.put("totalSold", row[5]);
            json.put("topProduct", product);
            return json;
        }).toList();
    }





    public List<Map<String, Object>> getRatingDistributionPerCategory() {
        List<Object[]> rows = productRepository.getRatingDistributionPerCategory();

        Map<Long, Map<String, Object>> result = new LinkedHashMap<>();

        for (Object[] r : rows) {
            Long categoryId = (Long) r[0];
            String categoryName = (String) r[1];
            BigDecimal rating = (BigDecimal) r[2];
            Long count = ((Number) r[3]).longValue();

            result.computeIfAbsent(categoryId, id -> {
                Map<String, Object> map = new LinkedHashMap<>();
                map.put("categoryId", categoryId);
                map.put("categoryName", categoryName);
                map.put("ratings", new ArrayList<>());
                return map;
            });

            List<Object> ratingList = (List<Object>) result.get(categoryId).get("ratings");
            ratingList.add(Map.of("rating", rating, "count", count));
        }

        return new ArrayList<>(result.values());
    }
    
    public List<Object[]> getProductCountByCategory() {
        return productRepository.countProductsByCategory();
    }

}

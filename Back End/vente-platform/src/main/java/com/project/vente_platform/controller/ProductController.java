package com.project.vente_platform.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.project.vente_platform.model.Product;
import com.project.vente_platform.service.ProductService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }
    
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<Product> createProduct(@Valid @RequestBody Product product) {
        try {
            Product created = productService.createProduct(product);
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(null, HttpStatus.CONFLICT);
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id,
                                                 @Valid @RequestBody Product product) {
        try {
            Product updated = productService.updateProduct(id, product);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        try {
            productService.deleteProduct(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/batch")
    public ResponseEntity<String> deleteProducts(@RequestBody List<Long> ids) {
        productService.deleteProducts(ids);
        return ResponseEntity.noContent().build();
    }
    

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','ANALYST')")
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        Optional<Product> product = productService.getProductById(id);
        return product.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','ANALYST')")
    @GetMapping("/asin/{asin}")
    public ResponseEntity<Product> getProductByAsin(@PathVariable String asin) {
        Optional<Product> product = productService.getProductByAsin(asin);
        return product.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','ANALYST')")
    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','ANALYST')")
    @GetMapping("/search/name")
    public List<Product> searchByName(@RequestParam String name) {
        return productService.findProductsByName(name);
    }
    
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','ANALYST')")
    @GetMapping("/search")
    public List<Product> searchProducts(
            @RequestParam(required = false) String asin,
            @RequestParam(required = false) String name) {

        return productService.searchProducts(asin, name);
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','ANALYST')")
    @GetMapping("/filter")
    public List<Product> filterProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) BigDecimal minRating,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortDirection) {

    	Sort.Direction direction = Sort.Direction.ASC;
        if (sortDirection != null && sortDirection.equalsIgnoreCase("desc")) {
            direction = Sort.Direction.DESC;
        }

        Sort sort = (sortBy != null) ? Sort.by(direction, sortBy) : Sort.unsorted();
        return productService.findFilteredProducts(categoryId, minPrice, maxPrice, minRating, sort);
    }

    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/top-rated")
    public List<Product> getTopRatedProducts(Pageable pageable) {
        return productService.getTopRatedProducts(pageable);
    }

    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/top-sales")
    public List<Object[]> getTopProductsBySales(Pageable pageable) {
        return productService.getTopProductsBySales(pageable);
    }

    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/category/top-rated")
    public List<Map<String, Object>> getTopRatedByCategory(Pageable pageable) {
        return productService.getTopRatedByCategory(pageable);
    }



    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/category/top-sales")
    public List<Map<String, Object>> getTopBySalesInCategory() {
        return productService.getTopSellingPerCategory();
    }

    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/category/rating-distribution")
    public List<Map<String, Object>> getRatingDistributionByCategory() {
        return productService.getRatingDistributionPerCategory();
    }

    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/average-price")
    public BigDecimal getAveragePrice() {
        return productService.getAveragePrice();
    }

    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/category/average-price")
    public Map<String, BigDecimal> getAveragePriceByCategory() {
        return productService.getAveragePriceByCategory();
    }

    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/average-rating")
    public Double getAverageRating() {
        return productService.getAverageRating();
    }

    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/count")
    public long countProducts() {
        return productService.countProducts();
    }
    
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')") 
    @GetMapping("/count-by-category")
    public List<Map<String, Object>> getProductCountByCategory() {
        List<Object[]> results = productService.getProductCountByCategory();

        return results.stream()
                .map(obj -> Map.of(
                        "categoryName", obj[0],
                        "count", obj[1]
                ))
                .collect(Collectors.toList());
    }
}

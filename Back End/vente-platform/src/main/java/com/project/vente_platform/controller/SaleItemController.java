package com.project.vente_platform.controller;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.project.vente_platform.model.Product;
import com.project.vente_platform.model.SaleItem;
import com.project.vente_platform.service.SaleItemService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/sale-items")
public class SaleItemController {

    private final SaleItemService saleItemService;

    public SaleItemController(SaleItemService saleItemService) {
        this.saleItemService = saleItemService;
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @PostMapping
    public ResponseEntity<SaleItem> createSaleItem(@Valid @RequestBody SaleItem saleItem) {
        SaleItem created = saleItemService.createSaleItem(saleItem);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @PutMapping("/{id}")
    public ResponseEntity<SaleItem> updateSaleItem(@PathVariable Long id, @Valid @RequestBody SaleItem saleItem) {
        try {
            SaleItem updated = saleItemService.updateSaleItem(id, saleItem);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSaleItem(@PathVariable Long id) {
        try {
            saleItemService.deleteSaleItem(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping
    public List<SaleItem> getAllSaleItems() {
        return saleItemService.getAllSaleItems();
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER', 'ANALYST')")
    @GetMapping("/{id}")
    public ResponseEntity<SaleItem> getSaleItemById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(saleItemService.getSaleItemById(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/sale")
    public ResponseEntity<List<SaleItem>> getSaleItems(@RequestParam Long saleId) {
        try {
            List<SaleItem> items=saleItemService.getItemsBySaleId(saleId);
            return ResponseEntity.ok(items);
            
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    
    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping("/by-category")
    public ResponseEntity<List<Map<String, Object>>> getSalesByCategory() {
        return ResponseEntity.ok(saleItemService.getSalesByCategory());
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping("/product/{productId}")
    public List<SaleItem> getSaleItemsByProduct(@PathVariable Long productId) {
        Product product = new Product();
        product.setId(productId);
        return saleItemService.getSaleItemsByProduct(product);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping("/top")
    public List<Object[]> getTopSaleItems(@RequestParam(defaultValue="5") int limit) {
    	Pageable pageable = PageRequest.of(0, limit);
        return saleItemService.getTopSaleItems(pageable);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping("/top/product/{productId}")
    public List<Object[]> getTopSaleItemsByProduct(@PathVariable Long productId, Pageable pageable) {
        Product product = new Product();
        product.setId(productId);
        return saleItemService.getTopSaleItemsByProduct(product, pageable);
    }
}

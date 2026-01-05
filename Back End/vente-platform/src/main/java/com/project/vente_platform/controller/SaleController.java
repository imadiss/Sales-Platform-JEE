package com.project.vente_platform.controller;

import java.time.Instant;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.project.vente_platform.model.Sale;
import com.project.vente_platform.model.Status;
import com.project.vente_platform.model.User;
import com.project.vente_platform.service.SaleService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/sales")
public class SaleController {

    private final SaleService saleService;

    public SaleController(SaleService saleService) {
        this.saleService = saleService;
    }
    
    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping()
    public List<Sale> getAllSales() {
        return saleService.getAllSales();
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @PostMapping()
    public ResponseEntity<Sale> createSale(@RequestBody Sale sale) {
        sale = saleService.createSale(sale);
        return new ResponseEntity<>(sale, HttpStatus.CREATED);
    }
    
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST', 'MANAGER')")
    @GetMapping("/{saleId}")
    public ResponseEntity<Sale> getSaleById(@PathVariable Long saleId) {
        Sale sale = saleService.findById(saleId);
        return ResponseEntity.ok(sale);
    }
    
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{saleId}")
    public ResponseEntity<Void> deleteSale(@PathVariable Long saleId) {
        saleService.deleteSale(saleId);
        return ResponseEntity.noContent().build();
    }
    
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/batch")
    public ResponseEntity<String> deleteSales(@RequestBody List<Long> ids) {
        saleService.deleteSales(ids);
        return ResponseEntity.ok("Sales deleted successfully");
    }



    @PreAuthorize("hasAnyRole('ADMIN','MANAGER', 'ANALYST')")
    @PostMapping("/user")
    public List<Sale> getSalesByUser(@RequestBody User user) {
        return saleService.getSalesByUser(user);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping("/status/{status}")
    public List<Sale> getSalesByStatus(@PathVariable Status status) {
        return saleService.getSalesByStatus(status);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping("/period")
    public List<Sale> getSalesByPeriod(@RequestParam Instant start, @RequestParam Instant end) {
        return saleService.getSalesByPeriod(start, end);
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER', 'ANALYST')")
    @GetMapping("/user/period")
    public List<Sale> getSalesByUserAndPeriod(@RequestBody User user,
                                              @RequestParam Instant start,
                                              @RequestParam Instant end) {
        return saleService.getSalesByUserAndPeriod(user, start, end);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping("/total")
    public Double getTotalSales() {
        return saleService.getTotalSales();
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER', 'ANALYST')")
    @GetMapping("/user/total")
    public Double getTotalSalesByUser(@RequestBody User user) {
        return saleService.getTotalSalesByUser(user);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ANALYST')")
    @GetMapping("/count")
    public long countSales() {
        return saleService.countSales();
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER', 'ANALYST')")
    @GetMapping("/user/count")
    public long countSalesByUser(@RequestBody User user) {
        return saleService.countSalesByUser(user);
    }


    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @PutMapping("/{saleId}/status")
    public ResponseEntity<Void> updateStatus(@PathVariable Long saleId, @RequestParam Status status) {
        Sale sale = saleService.findById(saleId);

        saleService.updateStatus(sale, status);
        return ResponseEntity.ok().build();
    }

    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @PutMapping("/{saleId}/update-total")
    public ResponseEntity<Void> updateTotalAmount(@PathVariable Long saleId) {
        Sale sale = saleService.findById(saleId);

        saleService.updateTotalAmount(sale.getId());
        return ResponseEntity.ok().build();
    }
}

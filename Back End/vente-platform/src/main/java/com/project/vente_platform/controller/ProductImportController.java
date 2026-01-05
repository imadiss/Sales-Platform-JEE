package com.project.vente_platform.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.project.vente_platform.service.ProductImportService;

@RestController
@RequestMapping("/products")
public class ProductImportController {

    private final ProductImportService importService;

    public ProductImportController(ProductImportService importService) {
        this.importService = importService;
    }
    
    @PreAuthorize("hasRole('ADMIN')") 
    @PostMapping("/import")
    public ResponseEntity<String> importCsv(@RequestParam("file") MultipartFile file) {
        try {
            List<String> skipped = importService.importCsv(file);
            if (skipped.isEmpty()) {
                return ResponseEntity.ok("CSV imported successfully!");
            } else {
                return ResponseEntity.ok("CSV imported successfully! Skipped duplicates/invalid rows: " + String.join(", ", skipped));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                 .body("Error importing CSV: " + e.getMessage());
        }
    }

}

package com.project.vente_platform.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.vente_platform.model.Product;
import com.project.vente_platform.model.Sale;
import com.project.vente_platform.model.SaleItem;
import com.project.vente_platform.repository.ProductRepository;
import com.project.vente_platform.repository.SaleItemRepository;
import com.project.vente_platform.repository.SaleRepository;

@Service
public class SaleItemService {

    private final SaleItemRepository saleItemRepository;
    private final SaleRepository saleRepository;
    private final SaleService saleService;
    private final ProductRepository productRepository;

    public SaleItemService(SaleItemRepository saleItemRepository, SaleService saleService, SaleRepository saleRepository, ProductRepository productRepository) {
        this.saleItemRepository = saleItemRepository;
        this.saleRepository = saleRepository;
        this.saleService = saleService;
        this.productRepository=productRepository;
    }
    
    @Transactional
    public SaleItem createSaleItem(SaleItem saleItem) {
        
        Product product = productRepository.findById(saleItem.getProduct().getId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        
        if (product.getStockQuantity() == null || product.getStockQuantity() < saleItem.getQuantity()) {
            throw new RuntimeException("Not enough stock for product: " + product.getName());
        }

        
        saleItem.setLineTotal(
            saleItem.getUnitPrice().multiply(BigDecimal.valueOf(saleItem.getQuantity()))
        );

        
        saleItem.setProduct(product);

        SaleItem saved = saleItemRepository.save(saleItem);

        
        saleService.updateTotalAmount(saleItem.getSale().getId());

        
        product.setStockQuantity(product.getStockQuantity() - saleItem.getQuantity());
        productRepository.save(product);

        return saved;
    }
    
    




    @Transactional
    public SaleItem updateSaleItem(Long id, SaleItem saleItem) {
        SaleItem existing = saleItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("SaleItem not found"));
        
        int quantityDiff = saleItem.getQuantity() - existing.getQuantity();
        existing.setQuantity(saleItem.getQuantity());
        existing.setUnitPrice(saleItem.getUnitPrice());
        existing.setProduct(saleItem.getProduct());

        
        existing.setLineTotal(existing.getUnitPrice()
                .multiply(BigDecimal.valueOf(existing.getQuantity())));

        

        
        saleService.updateTotalAmount(existing.getSale().getId());
        Product product = productRepository.findById(saleItem.getProduct().getId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        product.setStockQuantity(product.getStockQuantity() - quantityDiff);
        productRepository.save(product);
        SaleItem saved = saleItemRepository.save(existing);

        return saved;
    }

    @Transactional
    public void deleteSaleItem(Long id) {
        SaleItem existing = saleItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("SaleItem not found"));

        Sale sale = existing.getSale();
        Product product = existing.getProduct();

        
        product.setStockQuantity(product.getStockQuantity() + existing.getQuantity());
        
        
        productRepository.save(product);

        
        saleItemRepository.deleteByIdCustom(id);

        
        saleService.updateTotalAmount(sale.getId());
    }

    
    public List<SaleItem> getItemsBySaleId(Long saleId) {
        return saleItemRepository.findBySaleId(saleId);
    }


    public List<SaleItem> getAllSaleItems() {
        return saleItemRepository.findAll();
    }

    public SaleItem getSaleItemById(Long id) {
        return saleItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("SaleItem not found"));
    }

    public List<SaleItem> getSaleItemsByProduct(Product product) {
        return saleItemRepository.findByProduct(product);
    }

    public List<Object[]> getTopSaleItems(Pageable pageable) {
        return saleItemRepository.findTopSaleItems(pageable);
    }

    public List<Object[]> getTopSaleItemsByProduct(Product product, Pageable pageable) {
        return saleItemRepository.findTopSaleItemsByProduct(product, pageable);
    }
    
    public List<Map<String, Object>> getSalesByCategory() {
        List<Object[]> results = saleItemRepository.findTotalSalesByCategory();
        List<Map<String, Object>> response = new ArrayList<>();
        for (Object[] row : results) {
            Map<String, Object> map = new HashMap<>();
            map.put("category", row[0]);
            map.put("totalSales", row[1]);
            response.add(map);
        }
        return response;
    }
    
    
}

package com.project.vente_platform.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.vente_platform.model.Product;
import com.project.vente_platform.model.Sale;
import com.project.vente_platform.model.SaleItem;
import com.project.vente_platform.model.Status;
import com.project.vente_platform.model.User;
import com.project.vente_platform.repository.ProductRepository;
import com.project.vente_platform.repository.SaleRepository;

@Service
public class SaleService {

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;

    public SaleService(SaleRepository saleRepository, ProductRepository productRepository) {
        this.saleRepository = saleRepository;
        this.productRepository=productRepository;
    }
    
    public List<Sale> getAllSales() {
        return saleRepository.findAll();
    }

    
    
    public Sale findById(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sale not found with id: " + id));
    }


    public Sale createSale(Sale sale) {
        sale.setSaleDate(Instant.now());
        sale.setTotalAmount(BigDecimal.ZERO);
        sale.setStatus(Status.CREATED);
        return saleRepository.save(sale);
    }
    
    
    
    public void deleteSale(Long id) {
        Sale sale = findById(id);
        for (SaleItem item : sale.getItems()) {
            Product product = item.getProduct();

            
            product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
            productRepository.save(product);
        }
        saleRepository.delete(sale);
    }
    
    public void deleteSales(List<Long> ids) {
        List<Sale> sales = saleRepository.findAllById(ids);
        saleRepository.deleteAll(sales);
    }


    public List<Sale> getSalesByUser(User user) {
        return saleRepository.findByCreatedBy(user);
    }

    public List<Sale> getSalesByStatus(Status status) {
        return saleRepository.findByStatus(status);
    }

    public List<Sale> getSalesByPeriod(Instant start, Instant end) {
        return saleRepository.findCompletedSalesByPeriod(start, end);
    }

    public List<Sale> getSalesByUserAndPeriod(User user, Instant start, Instant end) {
        return saleRepository.findSalesByUserAndPeriod(user, start, end);
    }

    public Double getTotalSales() {
        return saleRepository.getTotalSales();
    }

    public Double getTotalSalesByUser(User user) {
        return saleRepository.getTotalSalesByUser(user);
    }

    public long countSales() {
        return saleRepository.countSales();
    }

    public long countSalesByUser(User user) {
        return saleRepository.countSalesByUser(user);
    }

    @Transactional
    public void updateStatus(Sale sale, Status status) {

        
        if (status == Status.CANCELLED && sale.getStatus() != Status.CANCELLED) {

            for (SaleItem item : sale.getItems()) {
                Product product = item.getProduct();

                
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                productRepository.save(product);
            }
        }

        
        sale.setStatus(status);
        saleRepository.save(sale);
    }


    
    @Transactional
    public void updateTotalAmount(Long saleId) {
        saleRepository.updateTotalAmountBySaleId(saleId);
    }


}

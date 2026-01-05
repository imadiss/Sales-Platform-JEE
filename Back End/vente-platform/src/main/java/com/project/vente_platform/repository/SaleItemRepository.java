package com.project.vente_platform.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.project.vente_platform.model.SaleItem;

import jakarta.transaction.Transactional;

import com.project.vente_platform.model.Product;

@Repository
public interface SaleItemRepository extends JpaRepository<SaleItem, Long> {

    
    List<SaleItem> findByProduct(Product product);

    
    @Query("""
        SELECT si.product, SUM(si.quantity) AS totalQuantity
        FROM SaleItem si
        WHERE si.sale.status = 'COMPLETED'
        GROUP BY si.product
        ORDER BY totalQuantity DESC
        """)
    List<Object[]> findTopSaleItems(Pageable pageable);

    
    @Query("""
        SELECT si.product, SUM(si.quantity) AS totalQuantity
        FROM SaleItem si
        WHERE si.product = :product
        AND si.sale.status = 'COMPLETED'
        GROUP BY si.product
        ORDER BY totalQuantity DESC
        """)
    List<Object[]> findTopSaleItemsByProduct(Product product, Pageable pageable);
    
    @Query("""
            SELECT p.category.name AS categoryName, SUM(si.lineTotal) AS totalSales
            FROM SaleItem si
            JOIN si.product p
            GROUP BY p.category.name
            ORDER BY totalSales DESC
            """)
     List<Object[]> findTotalSalesByCategory();
     
     List<SaleItem> findBySaleId(Long saleId);
     
     @Transactional
     @Modifying
     @Query("DELETE FROM SaleItem si WHERE si.id = :itemId")
     void deleteByIdCustom(Long itemId);

}

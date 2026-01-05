package com.project.vente_platform.repository;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.project.vente_platform.model.Sale;
import com.project.vente_platform.model.Status;
import com.project.vente_platform.model.User;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {
	
    List<Sale> findByCreatedBy(User user);

    List<Sale> findBySaleDateBetween(Instant startDate, Instant endDate);

    List<Sale> findByStatus(Status status);
    
    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s WHERE s.status='COMPLETED'")
    Double getTotalSales();

    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s WHERE s.createdBy = :user AND s.status = 'COMPLETED'")
    Double getTotalSalesByUser(@Param("user") User user);

    @Query("SELECT COUNT(s) FROM Sale s")
    long countSales();

    @Query("SELECT COUNT(s) FROM Sale s WHERE s.createdBy = :user")
    long countSalesByUser(@Param("user") User user);
    

    
    @Query("""
        SELECT s 
        FROM Sale s
        WHERE s.createdBy = :user
          AND s.saleDate BETWEEN :start AND :end
        ORDER BY s.saleDate DESC
        """)
    List<Sale> findSalesByUserAndPeriod(@Param("user") User user, @Param("start") Instant start, @Param("end") Instant end);
    

    @Query("UPDATE Sale s SET s.totalAmount = (SELECT COALESCE(SUM(si.lineTotal), 0) FROM SaleItem si WHERE si.sale.id = :saleId) WHERE s.id = :saleId")
    @Modifying
    void updateTotalAmountBySaleId(@Param("saleId") Long saleId);
    
    @Query("SELECT s FROM Sale s WHERE s.status = 'COMPLETED' AND s.saleDate BETWEEN :start AND :end")
    List<Sale> findCompletedSalesByPeriod(@Param("start") Instant start, @Param("end") Instant end);



}

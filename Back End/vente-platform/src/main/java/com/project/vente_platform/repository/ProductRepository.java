package com.project.vente_platform.repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.project.vente_platform.model.Product;

import jakarta.transaction.Transactional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    
    Optional<Product> findByAsin(String asin);
    
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM products WHERE id = :id", nativeQuery = true)
    void forceDeleteById(@Param("id") Long id);

    
    @Query("SELECT p FROM Product p WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', TRIM(:name), '%'))")
    List<Product> findByNameContainingIgnoreCase(@Param("name") String name);

    
    @Query("""
    	    SELECT p 
    	    FROM Product p 
    	    WHERE (:asin IS NOT NULL AND LOWER(p.asin) LIKE LOWER(CONCAT('%', TRIM(:asin), '%')))
    	       OR (:name IS NOT NULL AND LOWER(p.name) LIKE LOWER(CONCAT('%', TRIM(:name), '%')))
    	""")
    List<Product> findByAsinOrNameContainingIgnoreCase(
    	        @Param("asin") String asin,
    	        @Param("name") String name
    	);



    
    @Query("""
            SELECT p FROM Product p
            WHERE (:categoryId IS NULL OR p.category.id = :categoryId)
              AND (:minPrice IS NULL OR p.price >= :minPrice)
              AND (:maxPrice IS NULL OR p.price <= :maxPrice)
              AND (:minRating IS NULL OR p.rating >= :minRating)
            """)
        List<Product> findFilteredProducts(
                @Param("categoryId") Long categoryId,
                @Param("minPrice") BigDecimal minPrice,
                @Param("maxPrice") BigDecimal maxPrice,
                @Param("minRating") BigDecimal minRating,
                Sort sort
        );
    

    @Query("SELECT COUNT(p) FROM Product p")
    long countProducts();

    @Query("SELECT AVG(p.price) FROM Product p")
    BigDecimal findAveragePrice();

    @Query("SELECT AVG(p.rating) FROM Product p")
    Double findAverageRating();

    @Query("SELECT p FROM Product p ORDER BY p.rating DESC")
    List<Product> findTopRated(Pageable pageable);

    @Query("""
        SELECT p, COALESCE(SUM(si.quantity), 0)
        FROM Product p
        LEFT JOIN p.saleItems si
        GROUP BY p
        ORDER BY COALESCE(SUM(si.quantity), 0) DESC
        """)
    List<Object[]> findTopBySales(Pageable pageable);

    @Query("SELECT p.category.name, AVG(p.price) FROM Product p GROUP BY p.category.id, p.category.name")
    List<Object[]> getAveragePriceByCategory();


    @Query("""
    	    SELECT p
    	    FROM Product p
    	    WHERE p.rating = (
    	        SELECT MAX(p2.rating)
    	        FROM Product p2
    	        WHERE p2.category.id = p.category.id
    	    )
    	""")
    List<Product> findTopRatedPerCategory(Pageable pageable);


    @Query(value = """
    	    SELECT *
    	    FROM (
    	        SELECT 
    	            p.id,
    	            p.name,
    	            p.price,
    	            p.rating,
    	            c.name AS category_name,
    	            COALESCE(SUM(si.quantity), 0) AS total_quantity,
    	            ROW_NUMBER() OVER (
    	                PARTITION BY p.category_id
    	                ORDER BY COALESCE(SUM(si.quantity), 0) DESC
    	            ) AS rn
    	        FROM products p
    	        JOIN categories c ON c.id = p.category_id
    	        LEFT JOIN sale_items si ON si.product_id = p.id
    	        GROUP BY p.id, c.name
    	    ) t
    	    WHERE t.rn = 1
    	    """, nativeQuery = true)

    List<Object[]> findTopSellingPerCategory();



    	@Query("""
    		    SELECT p.category.id, p.category.name, p.rating, COUNT(p)
    		    FROM Product p
    		    GROUP BY p.category.id, p.category.name, p.rating
    		    ORDER BY p.category.id, p.rating DESC
    		    """)
    	List<Object[]> getRatingDistributionPerCategory();
    	
    	@Query("SELECT p.category.name AS categoryName, COUNT(p) AS productCount " +
    	           "FROM Product p " +
    	           "GROUP BY p.category.name")
    	 List<Object[]> countProductsByCategory();
    	 
    	 List<Product> findTop10ByOrderByRankAsc();
    	 
    	 boolean existsByAsin(String asin);


}

package com.project.vente_platform.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.project.vente_platform.model.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
	
	Optional<Category> findByNameIgnoringCase(String name);

	
	@Query("SELECT c FROM Category c WHERE LOWER(c.name) LIKE LOWER(CONCAT('%', TRIM(:name), '%'))")
    Optional<Category> findByNameContainingIgnoreCase(String name);

    
    @Query("SELECT COUNT(c) FROM Category c")
    long countCategories();

    
    @Query("SELECT c.name, COUNT(p) FROM Product p JOIN p.category c GROUP BY c.name")
    List<Object[]> countProductsPerCategory();
    
    @Query(value = """
    	    SELECT c.id, c.name, COALESCE(SUM(si.quantity),0) AS totalSold
    	    FROM categories c
    	    JOIN products p ON p.category_id = c.id
    	    LEFT JOIN sale_items si ON si.product_id = p.id
    	    GROUP BY c.id, c.name
    	    ORDER BY totalSold DESC
    	    LIMIT :limit
    	    """, nativeQuery = true)
    List<Object[]> findTopCategoriesBySales(@Param("limit") int limit);
    	
    @Query(value = """
    		    SELECT c.id, c.name, AVG(p.rating) AS avgRating
    		    FROM categories c
    		    JOIN products p ON p.category_id = c.id
    		    GROUP BY c.id, c.name
    		    ORDER BY avgRating DESC
    		    LIMIT :limit
    		    """, nativeQuery = true)
    List<Object[]> findTopCategoriesByRating(@Param("limit") int limit);





}

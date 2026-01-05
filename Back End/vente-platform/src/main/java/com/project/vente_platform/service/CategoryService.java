package com.project.vente_platform.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.project.vente_platform.model.Category;
import com.project.vente_platform.repository.CategoryRepository;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public Category createCategory(Category category) {
    	
        Optional<Category> existing = categoryRepository.findByNameIgnoringCase(category.getName().trim());
        if (existing.isPresent()) {
            throw new IllegalArgumentException("Category with this name already exists");
        }
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category category) {
        Category existing = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        existing.setName(category.getName());
        existing.setDescription(category.getDescription());
        return categoryRepository.save(existing);
    }

    public void deleteCategory(Long id) {
        Category existing = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        categoryRepository.delete(existing);
    }
    
    public void deleteCategories(List<Long> ids) {
        categoryRepository.deleteAllById(ids);
    }
    
    public Optional<Category> getCategoryByName(String name){
    	return categoryRepository.findByNameContainingIgnoreCase(name);
    }

    public Optional<Category> getCategoryById(Long id) {
        return categoryRepository.findById(id);
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }


    public long countCategories() {
        return categoryRepository.countCategories();
    }

    public List<Object[]> countProductsPerCategory() {
        return categoryRepository.countProductsPerCategory();
    }
    
    public List<Map<String, Object>> getTopCategoriesBySales(int limit) {
        List<Object[]> results = categoryRepository.findTopCategoriesBySales(limit);
        return results.stream().map(row -> {
            Map<String, Object> json = new HashMap<>();
            json.put("categoryId", row[0]);
            json.put("categoryName", row[1]);
            json.put("totalSold", row[2]);
            return json;
        }).toList();
    }

    public List<Map<String, Object>> getTopCategoriesByRating(int limit) {
        List<Object[]> results = categoryRepository.findTopCategoriesByRating(limit);
        return results.stream().map(row -> {
            Map<String, Object> json = new HashMap<>();
            json.put("categoryId", row[0]);
            json.put("categoryName", row[1]);
            json.put("avgRating", row[2]);
            return json;
        }).toList();
    }
}

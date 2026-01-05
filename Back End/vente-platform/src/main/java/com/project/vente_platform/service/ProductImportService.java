package com.project.vente_platform.service;

import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.opencsv.CSVReader;
import com.project.vente_platform.model.Category;
import com.project.vente_platform.model.Product;
import com.project.vente_platform.repository.CategoryRepository;
import com.project.vente_platform.repository.ProductRepository;

@Service
public class ProductImportService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductImportService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<String> importCsv(MultipartFile file) {
        List<String> skippedAsins = new ArrayList<>();

        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
            String[] row;
            reader.skip(1); // skip header

            while ((row = reader.readNext()) != null) {
                try {
                    String asin = row[0].trim();
                    String categoryName = row[1].trim();
                    String productLink = row[2].trim();
                    int sellers = Integer.parseInt(row[3].trim());
                    int rank = Integer.parseInt(row[4].trim().replace(",", ""));
                    BigDecimal rating = new BigDecimal(row[5].trim());
                    int reviews = Integer.parseInt(row[6].trim().replace(",", ""));
                    BigDecimal price = new BigDecimal(row[7].trim());

                    // Skip if ASIN already exists
                    if (productRepository.existsByAsin(asin)) {
                        skippedAsins.add(asin);
                        continue;
                    }

                    // Find or create category
                    Category category = categoryRepository.findByNameIgnoringCase(categoryName)
                            .orElseGet(() -> {
                                Category c = new Category();
                                c.setName(categoryName);
                                return categoryRepository.save(c);
                            });

                    Product p = new Product();
                    p.setAsin(asin);
                    p.setName("NULL");
                    p.setCategory(category);
                    p.setProductLink(productLink);
                    p.setSellersCount(sellers);
                    p.setRank(rank);
                    p.setRating(rating);
                    p.setReviewsCount(reviews);
                    p.setPrice(price);

                    productRepository.save(p);

                } catch (Exception e) {
                    // Skip invalid rows
                    skippedAsins.add(row[0].trim());
                    continue;
                }
            }

        } catch (Exception e) {
            throw new RuntimeException("Error reading CSV: " + e.getMessage());
        }

        return skippedAsins; // return list of skipped ASINs
    }
}

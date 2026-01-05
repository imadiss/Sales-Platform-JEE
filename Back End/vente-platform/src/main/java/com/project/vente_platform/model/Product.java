package com.project.vente_platform.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "ASIN cannot be empty")
    @Column(unique = true, nullable = false)
    private String asin;

    @NotBlank(message = "Product name cannot be empty")
    private String name;

    @NotBlank(message = "Product link cannot be empty")
    private String productLink;

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    private BigDecimal price;

    @DecimalMin(value = "0.0", message = "Rating cannot be negative")
    @DecimalMax(value = "5.0", message = "Rating cannot be greater than 5")
    private BigDecimal rating;

    @Min(value = 0, message = "Rank must be 0 or positive")
    @Column(name = "`rank`")
    private Integer rank;

    @Min(value = 0, message = "Reviews count cannot be negative")
    private Integer reviewsCount;

    @Min(value = 0, message = "Sellers count cannot be negative")
    private Integer sellersCount;

    @Min(value = 0, message = "Stock quantity cannot be negative")
    private Integer stockQuantity;

    private boolean active = true;

    private String imageUrl;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    @NotNull(message = "Category is required")
    private Category category;

    @OneToMany(mappedBy = "product", fetch = FetchType.EAGER)
    @JsonIgnore
    private List<SaleItem> saleItems = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    private Instant updatedAt;

    public Product() {}

    

    public Product(Long id, @NotBlank(message = "ASIN cannot be empty") String asin,
			@NotBlank(message = "Product name cannot be empty") String name,
			@NotBlank(message = "Product link cannot be empty") String productLink,
			@NotNull(message = "Price is required") @Positive(message = "Price must be positive") BigDecimal price,
			@DecimalMin(value = "0.0", message = "Rating cannot be negative") @DecimalMax(value = "5.0", message = "Rating cannot be greater than 5") BigDecimal rating,
			@Min(value = 0, message = "Rank must be 0 or positive") Integer rank,
			@Min(value = 0, message = "Reviews count cannot be negative") Integer reviewsCount,
			@Min(value = 0, message = "Sellers count cannot be negative") Integer sellersCount,
			@Min(value = 0, message = "Stock quantity cannot be negative") Integer stockQuantity, boolean active,
			String imageUrl, @NotNull(message = "Category is required") Category category, List<SaleItem> saleItems,
			Instant createdAt, Instant updatedAt) {
		super();
		this.id = id;
		this.asin = asin;
		this.name = name;
		this.productLink = productLink;
		this.price = price;
		this.rating = rating;
		this.rank = rank;
		this.reviewsCount = reviewsCount;
		this.sellersCount = sellersCount;
		this.stockQuantity = stockQuantity;
		this.active = active;
		this.imageUrl = imageUrl;
		this.category = category;
		this.saleItems = saleItems;
		this.createdAt = createdAt;
		this.updatedAt = updatedAt;
	}


    
    
	public Long getId() {
		return id;
	}



	public void setId(Long id) {
		this.id = id;
	}



	public String getAsin() {
		return asin;
	}



	public void setAsin(String asin) {
		this.asin = asin;
	}



	public String getName() {
		return name;
	}



	public void setName(String name) {
		this.name = name;
	}



	public String getProductLink() {
		return productLink;
	}



	public void setProductLink(String productLink) {
		this.productLink = productLink;
	}



	public BigDecimal getPrice() {
		return price;
	}



	public void setPrice(BigDecimal price) {
		this.price = price;
	}



	public BigDecimal getRating() {
		return rating;
	}



	public void setRating(BigDecimal rating) {
		this.rating = rating;
	}



	public Integer getRank() {
		return rank;
	}



	public void setRank(Integer rank) {
		this.rank = rank;
	}



	public Integer getReviewsCount() {
		return reviewsCount;
	}



	public void setReviewsCount(Integer reviewsCount) {
		this.reviewsCount = reviewsCount;
	}



	public Integer getSellersCount() {
		return sellersCount;
	}



	public void setSellersCount(Integer sellersCount) {
		this.sellersCount = sellersCount;
	}



	public Integer getStockQuantity() {
		return stockQuantity;
	}



	public void setStockQuantity(Integer stockQuantity) {
		this.stockQuantity = stockQuantity;
	}



	public boolean isActive() {
		return active;
	}



	public void setActive(boolean active) {
		this.active = active;
	}



	public String getImageUrl() {
		return imageUrl;
	}



	public void setImageUrl(String imageUrl) {
		this.imageUrl = imageUrl;
	}



	public Category getCategory() {
		return category;
	}



	public void setCategory(Category category) {
		this.category = category;
	}



	public List<SaleItem> getSaleItems() {
		return saleItems;
	}



	public void setSaleItems(List<SaleItem> saleItems) {
		this.saleItems = saleItems;
	}



	public Instant getCreatedAt() {
		return createdAt;
	}



	public void setCreatedAt(Instant createdAt) {
		this.createdAt = createdAt;
	}



	public Instant getUpdatedAt() {
		return updatedAt;
	}



	public void setUpdatedAt(Instant updatedAt) {
		this.updatedAt = updatedAt;
	}



	@PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}

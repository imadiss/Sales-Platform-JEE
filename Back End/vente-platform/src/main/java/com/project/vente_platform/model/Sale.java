package com.project.vente_platform.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "sales")
public class Sale {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Sale date is required")
    private Instant saleDate;

    @NotNull(message = "Total amount is required")
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount;

    
    @Enumerated(EnumType.STRING)
    private Status status;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id")
    private User createdBy;

    @OneToMany(mappedBy = "sale", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JsonIgnore
    private List<SaleItem> items = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    private Instant updatedAt;

    public Sale() {}

    

    public Sale(Long id, @NotNull(message = "Sale date is required") Instant saleDate,
			@NotNull(message = "Total amount is required") BigDecimal totalAmount, Status status, User createdBy,
			List<SaleItem> items, Instant createdAt, Instant updatedAt) {
		super();
		this.id = id;
		this.saleDate = saleDate;
		this.totalAmount = totalAmount;
		this.status = status;
		this.createdBy = createdBy;
		this.items = items;
		this.createdAt = createdAt;
		this.updatedAt = updatedAt;
	}

    
    


	public Long getId() {
		return id;
	}



	public void setId(Long id) {
		this.id = id;
	}



	public Instant getSaleDate() {
		return saleDate;
	}



	public void setSaleDate(Instant saleDate) {
		this.saleDate = saleDate;
	}



	public BigDecimal getTotalAmount() {
		return totalAmount;
	}



	public void setTotalAmount(BigDecimal totalAmount) {
		this.totalAmount = totalAmount;
	}



	public Status getStatus() {
		return status;
	}



	public void setStatus(Status status) {
		this.status = status;
	}



	public User getCreatedBy() {
		return createdBy;
	}



	public void setCreatedBy(User createdBy) {
		this.createdBy = createdBy;
	}



	public List<SaleItem> getItems() {
		return items;
	}



	public void setItems(List<SaleItem> items) {
		this.items = items;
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
        if (saleDate == null) saleDate = Instant.now();
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}

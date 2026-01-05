package com.project.vente_platform.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.project.vente_platform.model.Alert;

import jakarta.transaction.Transactional;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    
	List<Alert> findAllByOrderByCreatedAtDesc();
	
	@Modifying
	@Transactional
	@Query("UPDATE Alert a SET a.status = 'READ' WHERE a.id IN :ids AND a.status = 'NEW'")
	void markAsRead(List<Long> ids);

}

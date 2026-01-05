package com.project.vente_platform.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.project.vente_platform.model.Alert;
import com.project.vente_platform.repository.AlertRepository;
import com.project.vente_platform.service.AlertService;

@RestController
@RequestMapping("alerts")
public class AlertController {

    private final AlertRepository alertRepository;
    private final AlertService alertService;
    
    public AlertController(AlertRepository alertRepository, AlertService alertService) {
        this.alertRepository = alertRepository;
		this.alertService = alertService;
    }

    // Get all alerts, newest first
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')")
    @GetMapping()
    public List<Alert> getAllAlerts() {
        return alertRepository.findAllByOrderByCreatedAtDesc();
    }
    
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')")
    @PutMapping("/mark-read")
    public ResponseEntity<?> markAsRead(@RequestBody List<Long> alertIds) {
        alertService.markAlertsAsRead(alertIds);
        return ResponseEntity.ok().build();
    }
}

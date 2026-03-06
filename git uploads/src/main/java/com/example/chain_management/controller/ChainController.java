package com.example.chain_management.controller;

import com.example.chain_management.entity.Chain;
import com.example.chain_management.service.ChainService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chains")
@CrossOrigin(origins = "*") // Allows calls from same domain easily during dev
public class ChainController {

    private final ChainService chainService;

    public ChainController(ChainService chainService) {
        this.chainService = chainService;
    }

    @GetMapping
    public ResponseEntity<List<Chain>> getAllChains() {
        return ResponseEntity.ok(chainService.getAllActiveChains());
    }

    @PostMapping
    public ResponseEntity<?> createChain(@RequestBody Chain chain) {
        try {
            Chain savedChain = chainService.createChain(chain);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedChain);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateChain(@PathVariable Long id, @RequestBody Chain chain) {
        try {
            Chain updatedChain = chainService.updateChain(id, chain);
            return ResponseEntity.ok(updatedChain);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteChain(@PathVariable Long id) {
        chainService.deleteChain(id);
        return ResponseEntity.noContent().build();
    }
}

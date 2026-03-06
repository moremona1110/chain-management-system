package com.example.chain_management.repository;

import com.example.chain_management.entity.Chain;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChainRepository extends JpaRepository<Chain, Long> {

    boolean existsByGstnNo(String gstnNo);

    boolean existsByGstnNoAndChainIdNot(String gstnNo, Long chainId);

    List<Chain> findByActiveTrue();
}

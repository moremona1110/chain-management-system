package com.example.chain_management.service;

import com.example.chain_management.entity.Chain;
import com.example.chain_management.entity.Group;
import com.example.chain_management.repository.ChainRepository;
import com.example.chain_management.repository.GroupRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ChainService {

    private final ChainRepository chainRepository;
    private final GroupRepository groupRepository;

    public ChainService(ChainRepository chainRepository, GroupRepository groupRepository) {
        this.chainRepository = chainRepository;
        this.groupRepository = groupRepository;
    }

    public List<Chain> getAllActiveChains() {
        return chainRepository.findByActiveTrue();
    }

    public Chain createChain(Chain chain) {
        if (chainRepository.existsByGstnNo(chain.getGstnNo())) {
            throw new IllegalArgumentException("GSTN Number already exists.");
        }

        Optional<Group> group = groupRepository.findById(chain.getGroup().getId());
        if (group.isEmpty()) {
            throw new IllegalArgumentException("Invalid Group selected.");
        }

        chain.setGroup(group.get());
        chain.setActive(true);
        return chainRepository.save(chain);
    }

    public Chain updateChain(Long id, Chain updatedChain) {
        Optional<Chain> existingChainOpt = chainRepository.findById(id);
        if (existingChainOpt.isEmpty()) {
            throw new IllegalArgumentException("Chain not found");
        }

        if (chainRepository.existsByGstnNoAndChainIdNot(updatedChain.getGstnNo(), id)) {
            throw new IllegalArgumentException("GSTN Number already exists for another company.");
        }

        Chain existingChain = existingChainOpt.get();
        existingChain.setCompanyName(updatedChain.getCompanyName());
        existingChain.setGstnNo(updatedChain.getGstnNo());

        if (updatedChain.getGroup() != null && updatedChain.getGroup().getId() != null) {
            Optional<Group> group = groupRepository.findById(updatedChain.getGroup().getId());
            group.ifPresent(existingChain::setGroup);
        }

        return chainRepository.save(existingChain);
    }

    public void deleteChain(Long id) {
        Optional<Chain> chainOpt = chainRepository.findById(id);
        if (chainOpt.isPresent()) {
            Chain chain = chainOpt.get();
            chain.setActive(false); // Soft delete
            chainRepository.save(chain);
        }
    }
}

package com.example.chain_management;

import com.example.chain_management.entity.Group;
import com.example.chain_management.repository.GroupRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
public class DataSeeder implements CommandLineRunner {

    private final GroupRepository groupRepository;

    public DataSeeder(GroupRepository groupRepository) {
        this.groupRepository = groupRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (groupRepository.count() == 0) {
            Group persianDarbar = new Group(null, "Persian Darbar");
            Group mumbaiDarbar = new Group(null, "Mumbai Darbar");
            Group chennaiDarbar = new Group(null, "Chennai Darbar");
            Group delhiDarbar = new Group(null, "Delhi Darbar");

            groupRepository.saveAll(Arrays.asList(persianDarbar, mumbaiDarbar, chennaiDarbar, delhiDarbar));
            System.out.println("Groups Substituted in Database");
        }
    }
}

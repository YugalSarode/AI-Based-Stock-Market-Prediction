package com.aistock.controller;

import com.aistock.model.User;
import com.aistock.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userRepository.findByUsername(user.getUsername()) != null) {
            return ResponseEntity.badRequest().body("{\"error\": \"Username already exists\"}");
        }
        if (userRepository.findByEmail(user.getEmail()) != null) {
            return ResponseEntity.badRequest().body("{\"error\": \"Email already exists\"}");
        }
        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginRequest) {
        String input = loginRequest.getUsername(); // Contains what the user typed in the login box

        // Try searching by username first, then fallback to searching by email
        User user = userRepository.findByUsername(input);
        if (user == null) {
            user = userRepository.findByEmail(input);
        }

        if (user != null && user.getPassword().equals(loginRequest.getPassword())) {
            return ResponseEntity.ok(user);
        }
        
        return ResponseEntity.status(401).body("{\"error\": \"Invalid username/email or password\"}");
    }
}
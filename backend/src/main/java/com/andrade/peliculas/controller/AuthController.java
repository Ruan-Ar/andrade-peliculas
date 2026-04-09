package com.andrade.peliculas.controller;

import com.andrade.peliculas.config.JwtUtil;
import com.andrade.peliculas.dto.LoginRequest;
import com.andrade.peliculas.dto.LoginResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JwtUtil jwtUtil;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    public AuthController(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        if (adminEmail.equals(request.email()) && adminPassword.equals(request.password())) {
            String token = jwtUtil.generateToken(request.email());
            return ResponseEntity.ok(new LoginResponse(token, request.email()));
        }
        return ResponseEntity.status(401).body("Credenciais inválidas");
    }
}

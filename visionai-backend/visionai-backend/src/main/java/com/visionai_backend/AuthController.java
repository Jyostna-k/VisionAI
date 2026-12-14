
package com.visionai_backend;

import java.util.List;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            SecurityContextRepository securityContextRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {

        if (request.getFullName() == null ||
            request.getEmail() == null ||
            request.getPassword() == null ||
            request.getFullName().isBlank() ||
            request.getEmail().isBlank() ||
            request.getPassword().length() < 8) {

            return ResponseEntity.badRequest()
                .body(Map.of("message",
                    "Enter your name, email and a password of at least 8 characters."));
        }

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("message", "This email is already registered."));
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        // Every new account starts with 10,000 AI credits.
        user.setCredits(10000);

        User savedUser = userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(
            Map.of(
                "id", savedUser.getId(),
                "fullName", savedUser.getFullName(),
                "displayName", savedUser.getFullName(),
                "email", savedUser.getEmail(),
                "credits", savedUser.getCredits(),
                "message", "Registration successful! You received 10,000 free AI credits."
            )
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        if (request.getEmail() == null || request.getPassword() == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Email and password are required."));
        }

        String email = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null ||
            !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Invalid email or password."));
        }

        Authentication authentication =
            new UsernamePasswordAuthenticationToken(
                email, null, List.of()
            );

        SecurityContext context =
            SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        securityContextRepository.saveContext(
            context, httpRequest, httpResponse
        );

        return ResponseEntity.ok(
            Map.of(
                "id", user.getId(),
                "fullName", user.getFullName(),
                "displayName", user.getFullName(),
                "email", user.getEmail(),
                "credits", user.getCredits() == null ? 0 : user.getCredits()
            )
        );
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestBody ProfileUpdateRequest request,
            Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Please log in first."));
        }

        if (request.getDisplayName() == null ||
            request.getDisplayName().isBlank()) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Display name cannot be empty."));
        }

        User user = userRepository.findByEmail(
            authentication.getName()
        ).orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", "User account not found."));
        }

        user.setFullName(request.getDisplayName().trim());
        User savedUser = userRepository.save(user);

        return ResponseEntity.ok(
            Map.of(
                "id", savedUser.getId(),
                "fullName", savedUser.getFullName(),
                "displayName", savedUser.getFullName(),
                "email", savedUser.getEmail(),
                "credits", savedUser.getCredits() == null ? 0 : savedUser.getCredits(),
                "message", "Profile updated successfully."
            )
        );
    }

    public static class RegisterRequest {
        private String fullName;
        private String email;
        private String password;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class LoginRequest {
        private String email;
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class ProfileUpdateRequest {
        private String displayName;

        public String getDisplayName() { return displayName; }
        public void setDisplayName(String displayName) {
            this.displayName = displayName;
        }
    }
}

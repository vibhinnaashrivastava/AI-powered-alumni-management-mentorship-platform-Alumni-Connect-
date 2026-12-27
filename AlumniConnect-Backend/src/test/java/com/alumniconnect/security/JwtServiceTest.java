package com.alumniconnect.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService(
            "test-secret-key-for-alumniconnect-unit-tests-1234567890",
            60_000L);

    @Test
    void generateTokenContainsExpectedClaims() {
        String token = jwtService.generateToken(42L, "student@example.edu", "STUDENT");

        assertTrue(jwtService.isTokenValid(token));
        assertEquals("student@example.edu", jwtService.extractEmail(token));
        assertEquals(42L, jwtService.extractClaims(token).get("userId", Long.class));
        assertEquals("STUDENT", jwtService.extractClaims(token).get("role", String.class));
    }

    @Test
    void invalidTokenIsRejected() {
        assertFalse(jwtService.isTokenValid("not-a-valid-jwt"));
    }
}

package com.alumniconnect.dto;

public record AuthResponse(
        String token,
        String tokenType,
        String message,
        UserDto user
) {
}

package com.alumniconnect.dto;

import java.util.List;
import org.springframework.data.domain.Page;

public record DirectoryResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
    public static <T> DirectoryResponse<T> from(Page<T> pageData) {
        return new DirectoryResponse<>(
                pageData.getContent(),
                pageData.getNumber(),
                pageData.getSize(),
                pageData.getTotalElements(),
                pageData.getTotalPages()
        );
    }
}

package com.alumniconnect.dto;

import java.util.Map;

public record AdminStatsDto(
        long totalUsers,
        long totalStudents,
        long totalAlumni,
        long verifiedAlumni,
        long pendingVerifications,
        Map<String, Long> departmentWiseAlumni,
        Map<String, Long> batchWiseAlumni,
        Map<String, Long> industryWiseAlumni
) {
}

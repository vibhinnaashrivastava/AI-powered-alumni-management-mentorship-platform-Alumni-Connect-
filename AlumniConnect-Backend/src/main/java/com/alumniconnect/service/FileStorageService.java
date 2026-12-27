package com.alumniconnect.service;

import com.alumniconnect.exception.BadRequestException;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Profile photo storage with optional Cloudinary delivery and automatic local-disk fallback.
 * Cloudinary signed upload (cloud name + API key + API secret) or unsigned upload
 * (cloud name + upload preset) can be configured via gitignored .env; if not configured
 * or if Cloudinary is unreachable, the image is saved locally under uploads/.
 */
@Service
public class FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);
    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");

    private final Path uploadDirectory;
    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;
    private final String uploadPreset;
    private final String folder;
    private final RestClient restClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public FileStorageService(
            @Value("${app.cloudinary.cloud-name:}") String cloudName,
            @Value("${app.cloudinary.api-key:}") String apiKey,
            @Value("${app.cloudinary.api-secret:}") String apiSecret,
            @Value("${app.cloudinary.upload-preset:}") String uploadPreset,
            @Value("${app.cloudinary.folder:alumniconnect/profiles}") String folder) {
        this.uploadDirectory = Paths.get(System.getProperty("user.dir"), "uploads")
                .toAbsolutePath().normalize();
        this.cloudName = trim(cloudName);
        this.apiKey = trim(apiKey);
        this.apiSecret = trim(apiSecret);
        this.uploadPreset = trim(uploadPreset);
        this.folder = trim(folder);
        this.restClient = RestClient.create();
    }

    public record StoredPhoto(String url, String provider) {
    }

    public String storeProfilePhoto(MultipartFile file) {
        return store(file).url();
    }

    public StoredPhoto store(MultipartFile file) {
        validate(file);
        if (cloudEnabled()) {
            try {
                String secureUrl = uploadToCloudinary(file);
                log.info("Profile photo stored on Cloudinary: {}", secureUrl);
                return new StoredPhoto(secureUrl, "cloudinary");
            } catch (Exception exception) {
                log.warn("Cloudinary upload unavailable ({}); falling back to local storage.",
                        exception.getMessage());
            }
        }
        try {
            return new StoredPhoto(storeLocally(file), "local");
        } catch (IOException exception) {
            throw new BadRequestException("Could not store the uploaded image. Please try again.");
        }
    }

    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select an image to upload.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BadRequestException("Image is too large. Maximum size is 5 MB.");
        }
        String extension = extractExtension(file.getOriginalFilename());
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Only JPG, JPEG, PNG and WEBP images are allowed.");
        }
        String contentType = file.getContentType();
        if (contentType != null && !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed.");
        }
    }

    private boolean cloudEnabled() {
        if (cloudName.isEmpty()) return false;
        boolean signed = !apiKey.isEmpty() && !apiSecret.isEmpty();
        boolean unsigned = !uploadPreset.isEmpty();
        return signed || unsigned;
    }

    private String uploadToCloudinary(MultipartFile file) throws Exception {
        boolean signed = !apiKey.isEmpty() && !apiSecret.isEmpty();
        Map<String, String> params = new TreeMap<>();
        if (!folder.isEmpty()) params.put("folder", folder);
        if (signed) {
            params.put("timestamp", String.valueOf(Instant.now().getEpochSecond()));
        } else {
            params.put("upload_preset", uploadPreset);
        }

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "photo";
        HttpHeaders partHeaders = new HttpHeaders();
        partHeaders.setContentType(MediaType.parseMediaType(
                file.getContentType() != null ? file.getContentType() : "image/jpeg"));
        body.add("file", new HttpEntity<>(new ByteArrayResource(file.getBytes()) {
            @Override
            public String getFilename() {
                return filename;
            }
        }, partHeaders));
        params.forEach(body::add);

        if (signed) {
            String toSign = params.entrySet().stream()
                    .map(entry -> entry.getKey() + "=" + entry.getValue())
                    .collect(Collectors.joining("&")) + apiSecret;
            body.add("api_key", apiKey);
            body.add("signature", sha1Hex(toSign));
        }

        String response = restClient.post()
                .uri("https://api.cloudinary.com/v1_1/{cloudName}/image/upload", cloudName)
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .body(String.class);
        JsonNode json = objectMapper.readTree(response == null ? "" : response);
        JsonNode url = json.get("secure_url");
        if (url == null || url.asText().isBlank()) {
            throw new IllegalStateException("Cloudinary response did not include secure_url");
        }
        return url.asText();
    }

    private String storeLocally(MultipartFile file) throws IOException {
        String extension = extractExtension(file.getOriginalFilename());
        Files.createDirectories(uploadDirectory);
        String filename = UUID.randomUUID() + "." + extension;
        Path destination = uploadDirectory.resolve(filename).normalize();
        file.transferTo(destination);
        return "/uploads/" + filename;
    }

    private String sha1Hex(String input) throws Exception {
        byte[] digest = MessageDigest.getInstance("SHA-1")
                .digest(input.getBytes(StandardCharsets.UTF_8));
        StringBuilder hex = new StringBuilder(digest.length * 2);
        for (byte b : digest) {
            hex.append(String.format("%02x", b));
        }
        return hex.toString();
    }

    private String extractExtension(String originalFilename) {
        if (originalFilename == null) return "";
        int dot = originalFilename.lastIndexOf('.');
        if (dot < 0 || dot == originalFilename.length() - 1) return "";
        return originalFilename.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private String trim(String value) {
        return value == null ? "" : value.trim();
    }
}

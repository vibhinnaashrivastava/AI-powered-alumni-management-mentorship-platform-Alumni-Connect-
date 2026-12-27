package com.alumniconnect.controller;

import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.EventCreateRequest;
import com.alumniconnect.dto.EventDto;
import com.alumniconnect.entity.User;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.EventService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/events")
public class EventController {

    private final EventService eventService;
    private final CurrentUser currentUser;

    public EventController(EventService eventService, CurrentUser currentUser) {
        this.eventService = eventService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public ApiResponse<List<EventDto>> list(Authentication authentication) {
        Long userId = null;
        if (authentication != null && authentication.isAuthenticated()
                && !"anonymousUser".equals(authentication.getPrincipal())) {
            try { userId = currentUser.get(authentication).getId(); } catch (Exception ignored) {}
        }
        return ApiResponse.of("Events", eventService.listEvents(userId));
    }

    @PostMapping
    public ApiResponse<EventDto> create(@Valid @RequestBody EventCreateRequest request, Authentication authentication) {
        User user = currentUser.get(authentication);
        return ApiResponse.of("Event created.", eventService.create(request, user));
    }

    @PostMapping("/{id}/rsvp")
    public ApiResponse<EventDto> rsvp(@PathVariable Long id, Authentication authentication) {
        User user = currentUser.get(authentication);
        return ApiResponse.of("RSVP confirmed.", eventService.rsvp(id, user));
    }

    @DeleteMapping("/{id}/rsvp")
    public ApiResponse<EventDto> cancelRsvp(@PathVariable Long id, Authentication authentication) {
        User user = currentUser.get(authentication);
        return ApiResponse.of("RSVP cancelled.", eventService.cancelRsvp(id, user));
    }
}

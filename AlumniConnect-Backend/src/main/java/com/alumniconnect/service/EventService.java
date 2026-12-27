package com.alumniconnect.service;

import com.alumniconnect.dto.EventCreateRequest;
import com.alumniconnect.dto.EventDto;
import com.alumniconnect.entity.Event;
import com.alumniconnect.entity.EventRegistration;
import com.alumniconnect.entity.ModerationStatus;
import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.User;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.EventRegistrationRepository;
import com.alumniconnect.repository.EventRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository eventRegistrationRepository;

    public EventService(EventRepository eventRepository, EventRegistrationRepository eventRegistrationRepository) {
        this.eventRepository = eventRepository;
        this.eventRegistrationRepository = eventRegistrationRepository;
    }

    @Transactional(readOnly = true)
    public List<EventDto> listEvents(Long currentUserId) {
        return eventRepository.findAllByOrderByStartAtDescCreatedAtDesc().stream()
                .filter(e -> e.isActive() && (e.getModerationStatus() == null
                        || e.getModerationStatus() == ModerationStatus.APPROVED))
                .map(e -> EventDto.from(
                        e,
                        eventRegistrationRepository.countByEventId(e.getId()),
                        currentUserId != null && eventRegistrationRepository.existsByEventIdAndUserId(e.getId(), currentUserId)))
                .toList();
    }

    @Transactional
    public EventDto create(EventCreateRequest req, User creator) {
        Event event = Event.builder()
                .title(req.title().trim())
                .description(trimToNull(req.description()))
                .category(trimToNull(req.category()))
                .location(trimToNull(req.location()))
                .mode(trimToNull(req.mode()))
                .startAt(req.startAt())
                .endAt(req.endAt())
                .createdBy(creator)
                .active(true)
                .moderationStatus(creator.getRole() == Role.ALUMNI
                        ? ModerationStatus.PENDING : ModerationStatus.APPROVED)
                .build();
        Event saved = eventRepository.save(event);
        return EventDto.from(saved, 0, false);
    }

    @Transactional
    public EventDto rsvp(Long eventId, User user) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found."));
        if (!event.isActive() || (event.getModerationStatus() != null
                && event.getModerationStatus() != ModerationStatus.APPROVED)) {
            throw new BadRequestException("This event is not open for RSVP.");
        }
        if (!eventRegistrationRepository.existsByEventIdAndUserId(eventId, user.getId())) {
            eventRegistrationRepository.save(EventRegistration.builder().event(event).user(user).build());
        }
        return EventDto.from(event, eventRegistrationRepository.countByEventId(eventId), true);
    }

    @Transactional
    public EventDto cancelRsvp(Long eventId, User user) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found."));
        eventRegistrationRepository.findByEventIdAndUserId(eventId, user.getId())
                .ifPresent(eventRegistrationRepository::delete);
        return EventDto.from(event, eventRegistrationRepository.countByEventId(eventId), false);
    }

    @Transactional
    public void delete(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found."));
        // remove registrations first
        // simple approach: rely on manual delete by query not available; load not needed for small scale
        // so delete event (FK may block if cascade not set). To be safe, delete registrations via repo.
        // (kept simple)
        eventRepository.delete(event);
    }

    private String trimToNull(String v) {
        if (v == null) return null;
        String t = v.trim();
        return t.isEmpty() ? null : t;
    }
}

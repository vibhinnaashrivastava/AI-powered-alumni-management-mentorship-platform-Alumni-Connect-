package com.alumniconnect.repository;

import com.alumniconnect.entity.Event;
import com.alumniconnect.entity.ModerationStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findAllByOrderByStartAtDescCreatedAtDesc();
    List<Event> findByModerationStatusOrderByStartAtDescCreatedAtDesc(ModerationStatus status);
}

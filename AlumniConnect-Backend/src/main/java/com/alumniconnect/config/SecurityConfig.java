package com.alumniconnect.config;

import com.alumniconnect.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter,
            CorsConfigurationSource corsConfigurationSource) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.corsConfigurationSource = corsConfigurationSource;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                "/api/v1/auth/register",
                                "/api/v1/auth/login",
                                "/api/v1/auth/forgot-password",
                                "/api/v1/auth/reset-password",
                                "/api/v1/departments",
                                "/api/v1/health",
                                "/error"
                        ).permitAll()
                        .requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()
                        .requestMatchers(HttpMethod.GET,
                                "/api/v1/alumni/directory",
                                "/api/v1/alumni/{id}",
                                "/api/v1/events",
                                "/api/v1/jobs",
                                "/api/v1/stories"
                        ).permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/stories").hasRole("ALUMNI")
                        .requestMatchers(HttpMethod.GET, "/api/v1/stories/mine").hasRole("ALUMNI")
                        .requestMatchers(HttpMethod.PUT, "/api/v1/stories/*/consent").hasRole("ALUMNI")
                        .requestMatchers(HttpMethod.POST, "/api/v1/events").hasAnyRole("ADMIN", "FACULTY", "ALUMNI")
                        .requestMatchers(HttpMethod.POST, "/api/v1/events/*/rsvp").authenticated()
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/events/*/rsvp").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/v1/jobs").hasAnyRole("ADMIN", "ALUMNI")
                        .requestMatchers(HttpMethod.POST, "/api/v1/jobs/*/apply").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.GET, "/api/v1/jobs/my-applications").hasRole("STUDENT")
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/v1/ai/cache/clear").hasRole("ADMIN")
                        .requestMatchers("/api/v1/faculty/**").hasAnyRole("FACULTY", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/v1/mentorship/recommendations").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.POST, "/api/v1/mentorship/requests").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.GET, "/api/v1/mentorship/requests/my").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.GET, "/api/v1/mentorship/requests/inbox").hasRole("ALUMNI")
                        .requestMatchers(HttpMethod.PUT, "/api/v1/mentorship/requests/*").hasRole("ALUMNI")
                        .requestMatchers("/api/v1/mentorship/**").authenticated()
                        .requestMatchers("/api/v1/notifications/**").authenticated()
                        .anyRequest().authenticated()
                )
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpStatus.UNAUTHORIZED.value());
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            response.getWriter().write("{\"message\":\"Authentication required.\"}");
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpStatus.FORBIDDEN.value());
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            response.getWriter().write("{\"message\":\"You do not have permission to access this resource.\"}");
                        })
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}

package com.crowdfunding.backend.security;

import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.config.PlatformProperties;
import java.util.ArrayList;
import com.crowdfunding.backend.features.user.service.UserService;
import java.util.List;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.servlet.HandlerExceptionResolver;

/**
 * Session-cookie login. The login endpoint (features/user) checks the password,
 * then saves {@code authUser.toAuthentication()} with {@link #securityContextRepository()}.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http, UserService userService,
            @Qualifier("handlerExceptionResolver") HandlerExceptionResolver resolver) throws Exception {
        http
                // The session cookie is SameSite=Lax, which is enough for this project.
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .securityContext(context -> context.securityContextRepository(securityContextRepository()))
                .addFilterBefore(new BlockedAccountFilter(userService), AnonymousAuthenticationFilter.class)
                .logout(logout -> logout
                        .logoutUrl("/api/auth/logout")
                        .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
                        .accessDeniedHandler((request, response, ex) -> resolver.resolveException(
                                request, response, null, new ForbiddenException(
                                        "FORBIDDEN", "You do not have access to this resource"))))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/error").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/register").permitAll()
                        // Public browsing. Pages only an owner may see go under /api/me/**.
                        .requestMatchers(HttpMethod.GET,
                                "/api/campaigns/**", "/api/categories/**",
                                "/api/creators/**", "/api/regions/**",
                                "/api/pledges/shipping-options").permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        // Admins need it too, so the frontend knows who is logged in.
                        .requestMatchers(HttpMethod.GET, "/api/me").authenticated()
                        // Admins can comment too (Comment.user_id references Users).
                        .requestMatchers("/api/campaigns/*/comments/**").authenticated()
                        .anyRequest().hasRole("MEMBER"));
        return http.build();
    }

    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            PlatformProperties properties, @Value("${app.extra-allowed-origins:}") List<String> extraOrigins) {
        CorsConfiguration cors = new CorsConfiguration();
        List<String> origins = new ArrayList<>(extraOrigins);
        origins.add(properties.frontendUrl());
        cors.setAllowedOrigins(origins);
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cors.setAllowedHeaders(List.of("*"));
        cors.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cors);
        return source;
    }
}

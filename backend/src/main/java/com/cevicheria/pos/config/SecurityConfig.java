package com.cevicheria.pos.config;

import com.cevicheria.pos.security.JwtAuthenticationFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import jakarta.servlet.http.HttpServletResponse;
import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final List<String> allowedOrigins;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthFilter,
            @Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000}") String allowedOriginsStr) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.allowedOrigins = Arrays.asList(allowedOriginsStr.split(","));
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"type\":\"https://elpuerto.pe/errors/unauthorized\",\"title\":\"No Autorizado\",\"status\":401,\"detail\":\"Token de sesión inválido o ausente\"}");
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"type\":\"https://elpuerto.pe/errors/forbidden\",\"title\":\"Acceso Denegado\",\"status\":403,\"detail\":\"No posee privilegios suficientes para realizar esta acción\"}");
                        })
                )
                .authorizeHttpRequests(auth -> auth
                        // Rutas públicas
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()
                        .requestMatchers("/ws/**").permitAll()
                        .requestMatchers("/api/public/**").permitAll()

                        // Gestión de Usuarios (exclusivo ADMINISTRADOR)
                        .requestMatchers("/api/usuarios/**").hasAuthority("ADMINISTRADOR")

                        // Gestión de Insumos y Recetas
                        .requestMatchers(HttpMethod.GET, "/api/insumos/**", "/api/recetas/**").hasAnyAuthority("ADMINISTRADOR", "CAJERO", "MOZO")
                        .requestMatchers("/api/insumos/**", "/api/recetas/**").hasAuthority("ADMINISTRADOR")

                        // Operaciones de Caja y Comprobantes
                        .requestMatchers(HttpMethod.GET, "/api/turnos/activo").hasAnyAuthority("ADMINISTRADOR", "CAJERO", "MOZO")
                        .requestMatchers("/api/turnos/**").hasAnyAuthority("ADMINISTRADOR", "CAJERO")
                        .requestMatchers(HttpMethod.POST, "/api/comprobantes/*/anular", "/api/ventas/comprobantes/*/anular").hasAuthority("ADMINISTRADOR")
                        .requestMatchers(HttpMethod.GET, "/api/comprobantes/**", "/api/ventas/**", "/api/reportes/**").hasAnyAuthority("ADMINISTRADOR", "CAJERO", "MOZO")
                        .requestMatchers("/api/comprobantes/**", "/api/ventas/**").hasAnyAuthority("ADMINISTRADOR", "CAJERO")

                        // Operaciones de Salón y Cocina
                        .requestMatchers("/api/mesas/**", "/api/pedidos/**", "/api/cocina/**", "/api/productos/**").authenticated()

                        // Resto de endpoints protegidos
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(allowedOrigins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}

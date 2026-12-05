package com.upn.denuncias.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SeguridadConfig {
    // Perfil para DEMOSTRACIÓN LOCAL, no un directorio institucional de agentes PNP.
    @Bean
    PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

    @Bean
    UserDetailsService usuarios(@Value("${app.admin.usuario:admin}") String usuario,
                                @Value("${app.admin.clave:CONFIGURAR_CLAVE_ADMIN_EN_RAILWAY}") String clave,
                                @Value("${app.asistente.usuario:asistente}") String usuarioAsistente,
                                @Value("${app.asistente.clave:CONFIGURAR_CLAVE_ASISTENTE_EN_RAILWAY}") String claveAsistente,
                                @Value("${app.gerente.usuario:gerente}") String usuarioGerente,
                                @Value("${app.gerente.clave:CONFIGURAR_CLAVE_GERENTE_EN_RAILWAY}") String claveGerente,
                                PasswordEncoder encoder) {
        return new InMemoryUserDetailsManager(
            User.withUsername(usuario).password(encoder.encode(clave)).roles("ADMIN").build(),
            User.withUsername(usuarioAsistente).password(encoder.encode(claveAsistente)).roles("ASISTENTE").build(),
            User.withUsername(usuarioGerente).password(encoder.encode(claveGerente)).roles("GERENTE").build());
    }

    @Bean
    SecurityFilterChain seguridad(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(auth -> auth
            .requestMatchers("/", "/inicio", "/modalidad", "/identificacion", "/verificacion-demo", "/formulario", "/confirmacion", "/personal/login",
                "/error", "/css/**", "/js/**", "/img/**", "/vendor/**", "/data/**",
                "/api/tipos", "/api/catalogo-delitos", "/api/identidad-demo/**", "/api/denuncias", "/api/registro-confirmado", "/api/telemetria").permitAll()
            .requestMatchers("/personal/gestion", "/api/admin/**").hasRole("ADMIN")
            .requestMatchers("/personal/dashboard", "/api/dashboard").hasAnyRole("ADMIN","ASISTENTE","GERENTE")
            .anyRequest().denyAll())
            .formLogin(form -> form.loginPage("/personal/login").loginProcessingUrl("/personal/login").defaultSuccessUrl("/personal/dashboard", true).permitAll())
            .logout(logout -> logout.logoutUrl("/logout").logoutSuccessUrl("/personal/login?logout").permitAll())
            .build();
    }
}

package com.upn.denuncias.service;

import org.springframework.stereotype.Service;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import java.security.SecureRandom;
import java.sql.Statement;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;

/** Identidades inventadas de uso exclusivamente académico. No equivale a ID Perú. */
@Service
public class IdentidadDemoService {
    private static final long VIGENCIA_SEGUNDOS = 300;
    private final JdbcTemplate jdbc;
    private final SecureRandom aleatorio = new SecureRandom();
    private final Map<String, Reto> retos = new ConcurrentHashMap<>();

    public record Perfil(String numero, String nombre, String correo) {}
    private static class Reto {
        final Instant vence = Instant.now().plusSeconds(VIGENCIA_SEGUNDOS);
        volatile Perfil perfil;
    }

    public IdentidadDemoService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public String nuevo() {
        retos.entrySet().removeIf(e -> Instant.now().isAfter(e.getValue().vence));
        byte[] bytes = new byte[24];
        aleatorio.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        retos.put(token, new Reto());
        return token;
    }

    public String estado(String token) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null) return "INVALIDO";
        if (!Instant.now().isBefore(reto.vence)) { retos.remove(token); return "VENCIDO"; }
        return reto.perfil != null ? "CONFIRMADO" : "PENDIENTE";
    }

    /** Guarda una identidad académica y asigna un número diferente mediante AUTO_INCREMENT de MySQL. */
    public Perfil confirmar(String token, String nombres, String apellidos, String correo) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null || !Instant.now().isBefore(reto.vence))
            throw new IllegalArgumentException("El QR ya caducó o no es válido.");
        synchronized (reto) {
            if (reto.perfil != null)
                throw new IllegalArgumentException("Este QR ya fue confirmado.");
            GeneratedKeyHolder holder = new GeneratedKeyHolder();
            jdbc.update(con -> {
                var ps = con.prepareStatement(
                    "INSERT INTO identidad_demo (nombres,apellidos,correo_ejemplo) VALUES (?,?,?)",
                    Statement.RETURN_GENERATED_KEYS);
                ps.setString(1,nombres);
                ps.setString(2,apellidos);
                ps.setString(3,correo.isBlank()?null:correo);
                return ps;
            },holder);
            long id = Objects.requireNonNull(holder.getKey()).longValue();
            if (id > 999999) throw new IllegalStateException("Capacidad de identificadores de prueba alcanzada.");
            String numero = String.format(java.util.Locale.ROOT,"81%06d",id);
            jdbc.update("UPDATE identidad_demo SET numero_demo=? WHERE id_demo=?",numero,id);
            reto.perfil = new Perfil(numero,nombres+" "+apellidos,correo);
            return reto.perfil;
        }
    }

    public Perfil consumirPerfil(String token) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null || !Instant.now().isBefore(reto.vence)) return null;
        synchronized (reto) {
            Perfil perfil = reto.perfil;
            if (perfil != null) retos.remove(token);
            return perfil;
        }
    }
    public void eliminar(String token) { if (token != null) retos.remove(token); }
    public long segundosRestantes(String token) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null) return 0;
        return Math.max(0, java.time.Duration.between(Instant.now(),reto.vence).getSeconds());
    }
}

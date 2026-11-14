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

    /** Asocia el identificador escogido por el participante con su perfil de prueba.
     *  El mismo número puede reutilizarse solo con nombres coincidentes.
     *  No constituye verificación de identidad ni sirve como autenticación.
     */
    public Perfil confirmar(String token, String nombres, String apellidos, String correo, String numero) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null || !Instant.now().isBefore(reto.vence))
            throw new IllegalArgumentException("El QR ya caducó o no es válido.");
        if (numero == null || !numero.matches("[0-9]{8}"))
            throw new IllegalArgumentException("Escribe exactamente ocho cifras para el identificador.");
        synchronized (reto) {
            if (reto.perfil != null)
                throw new IllegalArgumentException("Este QR ya fue confirmado.");
            var existentes=jdbc.query(
                "SELECT nombres,apellidos FROM identidad_demo WHERE numero_demo=? LIMIT 1",
                (rs,i)->new String[]{rs.getString("nombres"),rs.getString("apellidos")},numero);
            if(!existentes.isEmpty()) {
                String[] anterior=existentes.get(0);
                if(!anterior[0].equalsIgnoreCase(nombres)||!anterior[1].equalsIgnoreCase(apellidos))
                    throw new IllegalArgumentException("Ese identificador ya está asociado a otro participante de prueba. Elige otro número.");
            } else {
                try {
                    jdbc.update("INSERT INTO identidad_demo (numero_demo,nombres,apellidos,correo_ejemplo) VALUES (?,?,?,?)",
                        numero,nombres,apellidos,correo.isBlank()?null:correo);
                } catch (org.springframework.dao.DuplicateKeyException ex) {
                    throw new IllegalArgumentException("Ese identificador acaba de ser registrado. Comprueba los datos o elige otro.");
                }
            }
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

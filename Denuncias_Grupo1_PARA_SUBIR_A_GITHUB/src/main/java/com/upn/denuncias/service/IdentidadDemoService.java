package com.upn.denuncias.service;

import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;

/** Identidades inventadas de uso exclusivamente académico. No equivale a ID Perú. */
@Service
public class IdentidadDemoService {
    private static final long VIGENCIA_SEGUNDOS = 300;
    private final SecureRandom aleatorio = new SecureRandom();
    private final Map<String, Reto> retos = new ConcurrentHashMap<>();

    public record Perfil(String numero, String nombre, String correo, String genero, int edad) {}
    private static class Reto {
        final Instant vence = Instant.now().plusSeconds(VIGENCIA_SEGUNDOS);
        volatile Perfil perfil;
    }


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

    /** Perfil de demostración temporal y exclusivo de cada QR.
     * No se compara ni bloquea por un número usado en pruebas anteriores.
     */
    public Perfil confirmar(String token, String nombres, String apellidos, String correo, String numero) {
        return confirmar(token,nombres,apellidos,correo,numero,"Prefiero no decirlo",18);
    }

    public Perfil confirmar(String token, String nombres, String apellidos, String correo, String numero, String genero, int edad) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null || !Instant.now().isBefore(reto.vence))
            throw new IllegalArgumentException("El QR ya caducó o no es válido.");
        if (numero == null || !numero.matches("[0-9]{8}"))
            throw new IllegalArgumentException("Escribe exactamente ocho cifras para el identificador.");
        synchronized (reto) {
            if (reto.perfil != null)
                throw new IllegalArgumentException("Este QR ya fue confirmado.");
            reto.perfil = new Perfil(numero,nombres+" "+apellidos,correo,genero,edad);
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

package com.upn.denuncias.service;

import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Simulación académica: no valida identidad oficial ni solicita un DNI real. */
@Service
public class IdentidadDemoService {
    private static final long VIGENCIA_SEGUNDOS = 300;
    private final SecureRandom aleatorio = new SecureRandom();
    private final Map<String, Reto> retos = new ConcurrentHashMap<>();

    private static class Reto {
        final Instant vence = Instant.now().plusSeconds(VIGENCIA_SEGUNDOS);
        volatile String nombreFicticio;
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
        if (!Instant.now().isBefore(reto.vence)) {
            retos.remove(token);
            return "VENCIDO";
        }
        return reto.nombreFicticio != null ? "CONFIRMADO" : "PENDIENTE";
    }
    public boolean confirmar(String token, String nombre, String apellido) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null || !Instant.now().isBefore(reto.vence)) return false;
        String nombreCompleto = nombre.strip() + " " + apellido.strip();
        synchronized (reto) {
            if (reto.nombreFicticio != null) return false;
            reto.nombreFicticio = nombreCompleto;
            return true;
        }
    }
    public String consumirNombre(String token) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null || !Instant.now().isBefore(reto.vence)) return null;
        synchronized (reto) {
            String nombre = reto.nombreFicticio;
            if (nombre != null) retos.remove(token);
            return nombre;
        }
    }
    public void eliminar(String token) {
        if (token != null) retos.remove(token);
    }
    public long segundosRestantes(String token) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null) return 0;
        return Math.max(0, java.time.Duration.between(Instant.now(), reto.vence).getSeconds());
    }
}

package com.upn.denuncias.service;

import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Solo prueba académica: no valida identidad con RENIEC ni ID Perú. */
@Service
public class IdentidadDemoService {
    private static final long VIGENCIA_SEGUNDOS = 300;
    private final SecureRandom aleatorio = new SecureRandom();
    private final Map<String, Reto> retos = new ConcurrentHashMap<>();

    private static class Reto {
        final Instant vence = Instant.now().plusSeconds(VIGENCIA_SEGUNDOS);
        volatile boolean aprobado;
    }

    public String nuevo() {
        // Limpieza oportunista para no retener retos caducados.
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
        return reto.aprobado ? "CONFIRMADO" : "PENDIENTE";
    }

    public boolean confirmar(String token) {
        Reto reto = token == null ? null : retos.get(token);
        if (reto == null || !Instant.now().isBefore(reto.vence)) return false;
        synchronized (reto) {
            if (reto.aprobado) return false;
            reto.aprobado = true;
            return true;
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

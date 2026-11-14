package com.upn.denuncias.controller;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.MultiFormatWriter;
import com.google.zxing.common.BitMatrix;
import com.upn.denuncias.service.IdentidadDemoService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.Map;

@RestController
@RequestMapping("/api/identidad-demo")
public class IdentidadDemoController {
    private final IdentidadDemoService retos;
    public IdentidadDemoController(IdentidadDemoService retos) { this.retos = retos; }

    @PostMapping("/iniciar")
    public Map<String,Object> iniciar(HttpSession session) {
        String anterior = (String)session.getAttribute("retoIdentidad");
        retos.eliminar(anterior);
        session.removeAttribute("identidad");
        String token = retos.nuevo();
        session.setAttribute("retoIdentidad", token);
        String url = ServletUriComponentsBuilder.fromCurrentContextPath()
            .path("/verificacion-demo").queryParam("token",token).toUriString();
        return Map.of("url",url, "segundos",retos.segundosRestantes(token));
    }

    @GetMapping(value="/qr",produces=MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> qr(HttpSession session) throws Exception {
        String token = (String)session.getAttribute("retoIdentidad");
        if ("INVALIDO".equals(retos.estado(token)) || "VENCIDO".equals(retos.estado(token)))
            throw new ResponseStatusException(HttpStatus.GONE,"Código de prueba no vigente");
        String url = ServletUriComponentsBuilder.fromCurrentContextPath()
            .path("/verificacion-demo").queryParam("token",token).toUriString();
        BitMatrix matrix = new MultiFormatWriter().encode(url,BarcodeFormat.QR_CODE,280,280,
            Map.of(EncodeHintType.MARGIN,2));
        BufferedImage imagen = new BufferedImage(matrix.getWidth(),matrix.getHeight(),BufferedImage.TYPE_INT_RGB);
        for(int y=0;y<matrix.getHeight();y++) for(int x=0;x<matrix.getWidth();x++)
            imagen.setRGB(x,y,matrix.get(x,y)?0xFF111111:0xFFFFFFFF);
        ByteArrayOutputStream salida = new ByteArrayOutputStream();
        ImageIO.write(imagen,"PNG",salida);
        return ResponseEntity.ok().header("Cache-Control","no-store, no-cache, must-revalidate")
            .body(salida.toByteArray());
    }

    @GetMapping("/estado")
    public Map<String,Object> estado(HttpSession session) {
        String token = (String)session.getAttribute("retoIdentidad");
        String estado = retos.estado(token);
        if ("CONFIRMADO".equals(estado)) {
            session.setAttribute("identidad",new String[]{"80000001","Ciudadano de demostración"});
            retos.eliminar(token);
            session.removeAttribute("retoIdentidad");
            return Map.of("estado","CONFIRMADO");
        }
        return Map.of("estado",estado,"segundos",retos.segundosRestantes(token));
    }

    @PostMapping("/confirmar")
    public Map<String,String> confirmar(@RequestBody Map<String,String> datos) {
        // El código permite aprobar una sesión ficticia; no representa autenticación real.
        if(!retos.confirmar(datos.get("token")))
            throw new ResponseStatusException(HttpStatus.GONE,"El QR caducó, ya fue confirmado o no es válido.");
        return Map.of("estado","CONFIRMADO","nombre","Ciudadano de demostración");
    }
}

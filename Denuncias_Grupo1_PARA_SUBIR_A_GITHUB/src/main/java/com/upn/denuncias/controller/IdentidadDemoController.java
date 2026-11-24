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
            var perfil = retos.consumirPerfil(token);
            if (perfil == null) return Map.of("estado","INVALIDO");
            session.setAttribute("identidad",new String[]{perfil.numero(),perfil.nombre(),perfil.correo(),perfil.genero(),String.valueOf(perfil.edad())});
            session.removeAttribute("retoIdentidad");
            return Map.of("estado","CONFIRMADO","nombre",perfil.nombre(),"identificador",perfil.numero());
        }
        return Map.of("estado",estado,"segundos",retos.segundosRestantes(token));
    }

    @GetMapping("/perfil")
    public Map<String,String> perfil(HttpSession session) {
        String[] identidad=(String[])session.getAttribute("identidad");
        if(identidad == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Completa la identificación de prueba.");
        return Map.of("nombre",identidad[1],"documento",identidad[0],"correo",identidad.length>2?identidad[2]:"","genero",identidad.length>3?identidad[3]:"","edad",identidad.length>4?identidad[4]:"");
    }

    @PostMapping("/confirmar")
    public Map<String,String> confirmar(@RequestBody Map<String,String> datos, HttpSession session) {
        // La identidad se utiliza solo para la demostración: no se valida contra RENIEC.
        String nombre = java.util.Objects.toString(datos.get("nombre"),"").trim();
        String apellido = java.util.Objects.toString(datos.get("apellido"),"").trim();
        if (nombre.length()<2 || apellido.length()<2 || nombre.length()>40 || apellido.length()>40
            || !nombre.matches("[\\p{L} .'-]+") || !apellido.matches("[\\p{L} .'-]+"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Escribe un nombre y apellido ficticios válidos (2 a 40 caracteres).");
        String correo=java.util.Objects.toString(datos.get("correo"),"").trim().toLowerCase(java.util.Locale.ROOT);
        if (correo.length()>150 || (!correo.isBlank() && !correo.matches("^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$")))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Introduce un correo válido o deja el campo vacío.");
        String genero=java.util.Objects.toString(datos.get("genero"),"").trim();
        if (!java.util.Set.of("Femenino","Masculino","No binario","Otro","Prefiero no decirlo").contains(genero))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Selecciona un género válido.");
        String edadTexto=java.util.Objects.toString(datos.get("edad"),"").trim();
        if (!edadTexto.matches("[0-9]{1,3}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Escribe tu edad usando solo números.");
        int edad=Integer.parseInt(edadTexto);
        if (edad<1 || edad>120)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"La edad debe estar entre 1 y 120 años.");
        String numero=java.util.Objects.toString(datos.get("identificador"),"").trim();
        var perfil=retos.confirmar(datos.get("token"),nombre,apellido,correo,numero,genero,edad);
        session.setAttribute("identidad",new String[]{perfil.numero(),perfil.nombre(),perfil.correo(),perfil.genero(),String.valueOf(perfil.edad())});
        return Map.of("estado","CONFIRMADO","nombre",perfil.nombre(),"identificador",perfil.numero());
    }
}

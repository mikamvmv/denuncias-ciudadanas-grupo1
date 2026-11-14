package com.upn.denuncias.controller;
import org.springframework.stereotype.Controller;import org.springframework.web.bind.annotation.GetMapping;
@Controller
public class PaginaController {
 @GetMapping("/") public String acceso(){return "index";}
 @GetMapping("/inicio") public String inicio(){return "index";}
 @GetMapping("/modalidad") public String modalidad(){return "modalidad";}
 @GetMapping("/identificacion") public String identificacion(){return "identificacion";}
 @GetMapping("/verificacion-demo") public String verificacionDemo(){return "verificacion-demo";}
 @GetMapping("/formulario") public String formulario(){return "formulario";}
 @GetMapping("/confirmacion") public String confirmacion(){return "confirmacion";}
 @GetMapping("/personal/dashboard") public String dashboard(){return "dashboard";}
 @GetMapping("/personal/gestion") public String gestion(){return "gestion";}
 @GetMapping("/personal/login") public String login(){return "login";}
}

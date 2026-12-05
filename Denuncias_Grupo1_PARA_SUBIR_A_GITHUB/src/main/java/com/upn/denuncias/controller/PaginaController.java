package com.upn.denuncias.controller;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
@Controller
public class PaginaController {
 @GetMapping("/") public String acceso(){return "index";}
 @GetMapping("/inicio") public String inicio(){return "index";}
 @GetMapping("/modalidad") public String modalidad(){return "modalidad";}
 @GetMapping("/identificacion") public String identificacion(){return "identificacion";}
 @GetMapping("/verificacion-demo") public String verificacionDemo(){return "verificacion-demo";}
 @GetMapping("/formulario") public String formulario(){return "formulario";}
 @GetMapping("/confirmacion") public String confirmacion(){return "confirmacion";}
 @GetMapping("/personal/dashboard") public String dashboard(Authentication auth, Model model){
  boolean esAdmin=auth!=null&&auth.getAuthorities().stream().anyMatch(a->a.getAuthority().equals("ROLE_ADMIN"));
  boolean esAsistente=auth!=null&&auth.getAuthorities().stream().anyMatch(a->a.getAuthority().equals("ROLE_ASISTENTE"));
  boolean esGerente=auth!=null&&auth.getAuthorities().stream().anyMatch(a->a.getAuthority().equals("ROLE_GERENTE"));
  model.addAttribute("esAdmin",esAdmin);
  model.addAttribute("esAsistente",esAsistente);
  model.addAttribute("esGerente",esGerente);
  return "dashboard";
 }
 @GetMapping("/personal/gestion") public String gestion(Authentication auth){
  if(auth==null||auth.getAuthorities().stream().noneMatch(a->a.getAuthority().equals("ROLE_ADMIN")))return "redirect:/personal/dashboard";
  return "gestion";
 }
 @GetMapping("/personal/login") public String login(){return "login";}
}

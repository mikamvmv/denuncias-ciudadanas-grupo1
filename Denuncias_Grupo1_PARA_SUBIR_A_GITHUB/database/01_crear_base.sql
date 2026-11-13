-- Crear base en phpMyAdmin de XAMPP; luego Spring ejecutará schema.sql automáticamente.
CREATE DATABASE IF NOT EXISTS RegistroDenunciasCiudadanas
 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- Estructura basada en Base de datos(1).sql del grupo: ciudadano, categoria,
-- subcategoria, vehiculo, ubicacion, denuncia y evidencia.
-- El proyecto crea las tablas y registra 10 casos ficticios al primer arranque.

-- Consultas para phpMyAdmin, basadas en la base original del grupo.
USE RegistroDenunciasCiudadanas;
SELECT COUNT(*) AS total_denuncias FROM denuncia;
SELECT estado, COUNT(*) AS cantidad FROM denuncia GROUP BY estado;
SELECT c.nombre_categoria, s.nombre_subcategoria, COUNT(*) AS total
FROM denuncia d JOIN subcategoria s ON d.id_subcategoria=s.id_subcategoria
JOIN categoria c ON s.id_categoria=c.id_categoria
GROUP BY c.nombre_categoria,s.nombre_subcategoria;
SELECT d.codigo_seguimiento, d.anonimo, s.nombre_subcategoria, d.estado, d.fecha_registro
FROM denuncia d JOIN subcategoria s ON d.id_subcategoria=s.id_subcategoria
ORDER BY d.fecha_registro DESC LIMIT 10;

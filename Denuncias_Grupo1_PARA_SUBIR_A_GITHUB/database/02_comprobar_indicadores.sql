-- Comprobar la nueva clasificación sin alterar las denuncias históricas.
USE RegistroDenunciasCiudadanas;
SELECT COUNT(*) AS total_denuncias FROM denuncia;
SELECT estado,COUNT(*) AS cantidad FROM denuncia GROUP BY estado;
SELECT COALESCE(categoria_delito,'Sin categoría (registro anterior)') AS categoria,
 tipo AS subcategoria,COALESCE(sub_subcategoria,'No corresponde') AS sub_subcategoria,
 COUNT(*) AS total
FROM denuncia
GROUP BY categoria_delito,tipo,sub_subcategoria
ORDER BY total DESC,categoria,subcategoria;
SELECT codigo_seguimiento,categoria_delito,tipo AS subcategoria,sub_subcategoria,estado,fecha_registro
FROM denuncia ORDER BY fecha_registro DESC LIMIT 10;

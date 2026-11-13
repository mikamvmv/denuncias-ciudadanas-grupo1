-- DIEZ CASOS FICTICIOS Y VEROSÍMILES para un trabajo universitario.
-- Ejecutar DESPUÉS de iniciar Spring Boot una vez (para que existan todas las tablas).
-- No representa datos oficiales. No se eliminan denuncias existentes.
-- Si la base estaba vacía, Spring ya habrá insertado los mismos diez códigos automáticamente.
-- INSERT ... WHERE NOT EXISTS evita duplicar esos códigos.
USE RegistroDenunciasCiudadanas;
START TRANSACTION;

-- Caso 1: Hurto / Miraflores
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','Miraflores','Zona comercial, referencia sin numeración' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='A7K2-P9M4-Q6T8-R3V5');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'A7K2-P9M4-Q6T8-R3V5', UUID(), 'ANONIMA', NULL, NULL, 'Hurto', DATE_SUB('2026-05-13 09:15:00', INTERVAL 1 DAY), '2026-05-13 09:15:00', DATE_ADD('2026-05-13 09:15:00', INTERVAL 8 HOUR), 'Lima','Lima','Miraflores','Zona comercial, referencia sin numeración','Se reportó la pérdida de un teléfono celular tras abordar un vehículo de transporte. La persona afectada identificó el último lugar donde lo utilizó.','Se reportó la pérdida de un teléfono celular tras abordar un vehículo de transporte. La persona afectada identificó el último lugar donde lo utilizó.', TIME(DATE_SUB('2026-05-13 09:15:00', INTERVAL 1 DAY)), 1, NULL,
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Hurto' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='Miraflores' AND direccion_exacta='Zona comercial, referencia sin numeración'), 'Atendida',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='A7K2-P9M4-Q6T8-R3V5');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'Atendida','2026-05-13 09:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='A7K2-P9M4-Q6T8-R3V5' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='Atendida');

-- Caso 2: Estafa por internet / Chorrillos
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','Chorrillos','Cerca de una estación de transporte' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='B8J3-L2N7-S5D4-F9H6');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'B8J3-L2N7-S5D4-F9H6', UUID(), 'ANONIMA', NULL, NULL, 'Estafa por internet', DATE_SUB('2026-06-18 10:15:00', INTERVAL 1 DAY), '2026-06-18 10:15:00', DATE_ADD('2026-06-18 10:15:00', INTERVAL 12 HOUR), 'Lima','Lima','Chorrillos','Cerca de una estación de transporte','Se registró una compra por internet cuyo producto no fue entregado en la fecha acordada. El vendedor dejó de responder los mensajes posteriores.','Se registró una compra por internet cuyo producto no fue entregado en la fecha acordada. El vendedor dejó de responder los mensajes posteriores.', TIME(DATE_SUB('2026-06-18 10:15:00', INTERVAL 1 DAY)), 1, NULL,
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Estafa por internet' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='Chorrillos' AND direccion_exacta='Cerca de una estación de transporte'), 'Atendida',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='B8J3-L2N7-S5D4-F9H6');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'Atendida','2026-06-18 10:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='B8J3-L2N7-S5D4-F9H6' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='Atendida');

-- Caso 3: Robo / Santiago de Surco
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','Santiago de Surco','Inmediaciones de un centro comercial' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='C4W8-Y7R2-K9P5-T6M3');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'C4W8-Y7R2-K9P5-T6M3', UUID(), 'ANONIMA', NULL, NULL, 'Robo', DATE_SUB('2026-07-04 11:15:00', INTERVAL 1 DAY), '2026-07-04 11:15:00', NULL, 'Lima','Lima','Santiago de Surco','Inmediaciones de un centro comercial','Se comunicó la sustracción de una mochila en las inmediaciones de un establecimiento comercial durante la tarde.','Se comunicó la sustracción de una mochila en las inmediaciones de un establecimiento comercial durante la tarde.', TIME(DATE_SUB('2026-07-04 11:15:00', INTERVAL 1 DAY)), 1, NULL,
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Robo' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='Santiago de Surco' AND direccion_exacta='Inmediaciones de un centro comercial'), 'En revisión',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='C4W8-Y7R2-K9P5-T6M3');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'En revisión','2026-07-04 11:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='C4W8-Y7R2-K9P5-T6M3' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='En revisión');

-- Caso 4: Daños materiales / San Borja
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','San Borja','Cerca de un parque del distrito' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='D2H7-Q5V8-N3L9-X4B6');
INSERT INTO ciudadano (nombres,apellidos,dni,correo_electronico) SELECT 'Persona','de prueba 4','99990004','prueba4@example.invalid' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='D2H7-Q5V8-N3L9-X4B6');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'D2H7-Q5V8-N3L9-X4B6', UUID(), 'IDENTIFICADA', '99990004', 'Persona de prueba 4', 'Daños materiales', DATE_SUB('2026-07-25 12:15:00', INTERVAL 1 DAY), '2026-07-25 12:15:00', DATE_ADD('2026-07-25 12:15:00', INTERVAL 20 HOUR), 'Lima','Lima','San Borja','Cerca de un parque del distrito','Se informó que un vehículo estacionado presentó daños en uno de sus espejos. Se solicita dejar constancia del hecho observado.','Se informó que un vehículo estacionado presentó daños en uno de sus espejos. Se solicita dejar constancia del hecho observado.', TIME(DATE_SUB('2026-07-25 12:15:00', INTERVAL 1 DAY)), 0, (SELECT MAX(id_ciudadano) FROM ciudadano WHERE dni='99990004'),
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Daños materiales' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='San Borja' AND direccion_exacta='Cerca de un parque del distrito'), 'Atendida',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='D2H7-Q5V8-N3L9-X4B6');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'Atendida','2026-07-25 12:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='D2H7-Q5V8-N3L9-X4B6' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='Atendida');

-- Caso 5: Amenazas / Los Olivos
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','Los Olivos','Sector residencial, punto de referencia' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='E9F4-R2J8-V6C3-P7N5');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'E9F4-R2J8-V6C3-P7N5', UUID(), 'ANONIMA', NULL, NULL, 'Amenazas', DATE_SUB('2026-08-09 13:15:00', INTERVAL 1 DAY), '2026-08-09 13:15:00', NULL, 'Lima','Lima','Los Olivos','Sector residencial, punto de referencia','Se recibieron mensajes insistentes con expresiones intimidantes a través de una aplicación de mensajería durante varios días.','Se recibieron mensajes insistentes con expresiones intimidantes a través de una aplicación de mensajería durante varios días.', TIME(DATE_SUB('2026-08-09 13:15:00', INTERVAL 1 DAY)), 1, NULL,
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Amenazas' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='Los Olivos' AND direccion_exacta='Sector residencial, punto de referencia'), 'Pendiente',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='E9F4-R2J8-V6C3-P7N5');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'Pendiente','2026-08-09 13:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='E9F4-R2J8-V6C3-P7N5' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='Pendiente');

-- Caso 6: Fraude informático / La Molina
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','La Molina','Entorno de un centro de servicios' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='F3N8-W6K2-Q4J9-L5R7');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'F3N8-W6K2-Q4J9-L5R7', UUID(), 'ANONIMA', NULL, NULL, 'Fraude informático', DATE_SUB('2026-09-12 14:15:00', INTERVAL 1 DAY), '2026-09-12 14:15:00', DATE_ADD('2026-09-12 14:15:00', INTERVAL 28 HOUR), 'Lima','Lima','La Molina','Entorno de un centro de servicios','La persona reportante identificó operaciones digitales no reconocidas y solicitó registrar el incidente para su evaluación.','La persona reportante identificó operaciones digitales no reconocidas y solicitó registrar el incidente para su evaluación.', TIME(DATE_SUB('2026-09-12 14:15:00', INTERVAL 1 DAY)), 1, NULL,
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Fraude informático' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='La Molina' AND direccion_exacta='Entorno de un centro de servicios'), 'Atendida',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='F3N8-W6K2-Q4J9-L5R7');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'Atendida','2026-09-12 14:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='F3N8-W6K2-Q4J9-L5R7' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='Atendida');

-- Caso 7: Accidente de tránsito / Pueblo Libre
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','Pueblo Libre','Cruce de vías, referencia general' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='G5T2-P8H4-M9D6-B3W7');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'G5T2-P8H4-M9D6-B3W7', UUID(), 'ANONIMA', NULL, NULL, 'Accidente de tránsito', DATE_SUB('2026-09-28 15:15:00', INTERVAL 1 DAY), '2026-09-28 15:15:00', NULL, 'Lima','Lima','Pueblo Libre','Cruce de vías, referencia general','Se reportó una colisión leve entre dos vehículos en una intersección. Se consignó el lugar y la hora aproximada del evento.','Se reportó una colisión leve entre dos vehículos en una intersección. Se consignó el lugar y la hora aproximada del evento.', TIME(DATE_SUB('2026-09-28 15:15:00', INTERVAL 1 DAY)), 1, NULL,
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Accidente de tránsito' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='Pueblo Libre' AND direccion_exacta='Cruce de vías, referencia general'), 'En revisión',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='G5T2-P8H4-M9D6-B3W7');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'En revisión','2026-09-28 15:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='G5T2-P8H4-M9D6-B3W7' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='En revisión');

-- Caso 8: Acoso / Barranco
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','Barranco','Zona de establecimientos comerciales' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='H7P3-C6L9-R4N2-J8V5');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'H7P3-C6L9-R4N2-J8V5', UUID(), 'ANONIMA', NULL, NULL, 'Acoso', DATE_SUB('2026-10-12 09:15:00', INTERVAL 1 DAY), '2026-10-12 09:15:00', NULL, 'Lima','Lima','Barranco','Zona de establecimientos comerciales','Se notificaron comunicaciones repetidas no deseadas mediante redes sociales, pese a haber solicitado que se detengan.','Se notificaron comunicaciones repetidas no deseadas mediante redes sociales, pese a haber solicitado que se detengan.', TIME(DATE_SUB('2026-10-12 09:15:00', INTERVAL 1 DAY)), 1, NULL,
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Acoso' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='Barranco' AND direccion_exacta='Zona de establecimientos comerciales'), 'Pendiente',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='H7P3-C6L9-R4N2-J8V5');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'Pendiente','2026-10-12 09:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='H7P3-C6L9-R4N2-J8V5' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='Pendiente');

-- Caso 9: Suplantación de identidad / San Miguel
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','San Miguel','Inmediaciones de una plaza pública' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='J4V8-M3Q7-L6W2-P9F5');
INSERT INTO ciudadano (nombres,apellidos,dni,correo_electronico) SELECT 'Persona','de prueba 9','99990009','prueba9@example.invalid' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='J4V8-M3Q7-L6W2-P9F5');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'J4V8-M3Q7-L6W2-P9F5', UUID(), 'IDENTIFICADA', '99990009', 'Persona de prueba 9', 'Suplantación de identidad', DATE_SUB('2026-10-30 10:15:00', INTERVAL 1 DAY), '2026-10-30 10:15:00', NULL, 'Lima','Lima','San Miguel','Inmediaciones de una plaza pública','Se detectó una cuenta de red social que utilizaba datos e imágenes de otra persona sin autorización.','Se detectó una cuenta de red social que utilizaba datos e imágenes de otra persona sin autorización.', TIME(DATE_SUB('2026-10-30 10:15:00', INTERVAL 1 DAY)), 0, (SELECT MAX(id_ciudadano) FROM ciudadano WHERE dni='99990009'),
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Suplantación de identidad' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='San Miguel' AND direccion_exacta='Inmediaciones de una plaza pública'), 'En revisión',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='J4V8-M3Q7-L6W2-P9F5');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'En revisión','2026-10-30 10:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='J4V8-M3Q7-L6W2-P9F5' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='En revisión');

-- Caso 10: Extorsión / Lince
INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta) SELECT 'Lima','Lima','Lince','Sector céntrico del distrito' WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='K6R2-H9T5-C7N4-V3J8');
INSERT INTO denuncia (codigo_seguimiento, solicitud, modalidad, documento, nombre, tipo, fecha_hecho, fecha_registro, fecha_atencion, departamento, provincia, distrito, direccion, descripcion, descripcion_hecho, hora_aproximada, anonimo, id_ciudadano, id_subcategoria, id_ubicacion, estado, simulado)
SELECT 'K6R2-H9T5-C7N4-V3J8', UUID(), 'ANONIMA', NULL, NULL, 'Extorsión', DATE_SUB('2026-11-05 11:15:00', INTERVAL 1 DAY), '2026-11-05 11:15:00', NULL, 'Lima','Lima','Lince','Sector céntrico del distrito','Se reportaron mensajes que solicitaban un pago injustificado a cambio de dejar de enviar comunicaciones intimidantes.','Se reportaron mensajes que solicitaban un pago injustificado a cambio de dejar de enviar comunicaciones intimidantes.', TIME(DATE_SUB('2026-11-05 11:15:00', INTERVAL 1 DAY)), 1, NULL,
(SELECT id_subcategoria FROM subcategoria WHERE nombre_subcategoria='Extorsión' LIMIT 1),
(SELECT MAX(id_ubicacion) FROM ubicacion WHERE distrito='Lince' AND direccion_exacta='Sector céntrico del distrito'), 'Pendiente',1
WHERE NOT EXISTS (SELECT 1 FROM denuncia WHERE codigo_seguimiento='K6R2-H9T5-C7N4-V3J8');
INSERT INTO historial_estado (denuncia_id,estado,fecha_cambio,nota) SELECT id_denuncia,'Pendiente','2026-11-05 11:15:00','Importación de caso ficticio para pruebas' FROM denuncia WHERE codigo_seguimiento='K6R2-H9T5-C7N4-V3J8' AND NOT EXISTS (SELECT 1 FROM historial_estado h WHERE h.denuncia_id=denuncia.id_denuncia AND h.estado='Pendiente');
COMMIT;

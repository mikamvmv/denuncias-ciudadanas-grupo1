-- Adaptación para MariaDB/XAMPP de «Base de datos(1).sql» entregada por el grupo.
-- No ejecutar sobre datos reales. La aplicación es solo demostrativa.
-- Identificadores consecutivos exclusivos del entorno académico (no DNI oficial).
CREATE TABLE IF NOT EXISTS identidad_demo (
 id_demo BIGINT AUTO_INCREMENT PRIMARY KEY,
 numero_demo VARCHAR(8) UNIQUE,
 nombres VARCHAR(80) NOT NULL,
 apellidos VARCHAR(80) NOT NULL,
 correo_ejemplo VARCHAR(150),
 fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ciudadano (
 id_ciudadano BIGINT AUTO_INCREMENT PRIMARY KEY,
 nombres VARCHAR(100) NOT NULL, apellidos VARCHAR(100) NOT NULL,
 dni VARCHAR(10) NOT NULL, correo_electronico VARCHAR(100) NOT NULL,
 telefono VARCHAR(9) NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS categoria (
 id_categoria BIGINT AUTO_INCREMENT PRIMARY KEY,
 nombre_categoria VARCHAR(100) NOT NULL, descripcion VARCHAR(255) NOT NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS subcategoria (
 id_subcategoria BIGINT AUTO_INCREMENT PRIMARY KEY, id_categoria BIGINT NOT NULL,
 nombre_subcategoria VARCHAR(100) NOT NULL, descripcion VARCHAR(255) NOT NULL,
 FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS vehiculo (
 id_vehiculo BIGINT AUTO_INCREMENT PRIMARY KEY, placa_vehiculo VARCHAR(10),
 color_vehiculo VARCHAR(50), marca_modelo_vehiculo VARCHAR(100),
 descripcion_vehiculo VARCHAR(255), tipo_vehiculo VARCHAR(60)
) ENGINE=InnoDB;
-- Migración compatible con MySQL y MariaDB: agregar la columna solo si aún no existe.
SET @vehiculo_tipo_existe = (
 SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
 WHERE TABLE_SCHEMA = DATABASE()
   AND TABLE_NAME = 'vehiculo'
   AND COLUMN_NAME = 'tipo_vehiculo'
);
SET @vehiculo_tipo_sql = IF(
 @vehiculo_tipo_existe = 0,
 'ALTER TABLE vehiculo ADD COLUMN tipo_vehiculo VARCHAR(60) NULL',
 'SELECT 1'
);
PREPARE migrar_tipo_vehiculo FROM @vehiculo_tipo_sql;
EXECUTE migrar_tipo_vehiculo;
DEALLOCATE PREPARE migrar_tipo_vehiculo;
CREATE TABLE IF NOT EXISTS ubicacion (
 id_ubicacion BIGINT AUTO_INCREMENT PRIMARY KEY,
 departamento VARCHAR(100) NOT NULL, provincia VARCHAR(100) NOT NULL,
 distrito VARCHAR(100) NOT NULL, direccion_exacta VARCHAR(255) NOT NULL,
 latitud DECIMAL(9,6), altitud DECIMAL(9,6) NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS denuncia (
 id_denuncia BIGINT AUTO_INCREMENT PRIMARY KEY,
 codigo_seguimiento VARCHAR(40) NOT NULL UNIQUE, anonimo BIT NOT NULL,
 id_ciudadano BIGINT NULL, id_subcategoria BIGINT NOT NULL,
 id_ubicacion BIGINT NOT NULL, fecha_hecho DATETIME NOT NULL,
 hora_aproximada TIME NOT NULL, descripcion_hecho TEXT,
 vehiculo_involucrado BIGINT NULL,
 estado VARCHAR(50) NOT NULL, fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 -- Columnas adicionales necesarias para el flujo ya diseñado y sus indicadores:
 solicitud VARCHAR(36) NOT NULL UNIQUE, modalidad VARCHAR(20) NOT NULL,
 documento VARCHAR(12), nombre VARCHAR(120), genero VARCHAR(35), edad INT, tipo VARCHAR(120) NOT NULL,
 categoria_delito VARCHAR(180), sub_subcategoria VARCHAR(180),
 fecha_atencion DATETIME, departamento VARCHAR(80) NOT NULL,
 provincia VARCHAR(80) NOT NULL, distrito VARCHAR(80) NOT NULL,
 direccion VARCHAR(250) NOT NULL, latitud DOUBLE, longitud DOUBLE,
 descripcion VARCHAR(4000) NOT NULL, victima VARCHAR(250),
 denunciado VARCHAR(250), correo VARCHAR(150), simulado BIT NOT NULL,
 FOREIGN KEY (id_ciudadano) REFERENCES ciudadano(id_ciudadano),
 FOREIGN KEY (id_subcategoria) REFERENCES subcategoria(id_subcategoria),
 FOREIGN KEY (id_ubicacion) REFERENCES ubicacion(id_ubicacion),
 FOREIGN KEY (vehiculo_involucrado) REFERENCES vehiculo(id_vehiculo)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS evidencia (
 id_evidencia BIGINT AUTO_INCREMENT PRIMARY KEY, id_denuncia BIGINT NOT NULL,
 nombre_archivo VARCHAR(255) NOT NULL, ruta_archivo VARCHAR(500) NOT NULL,
 tipo_archivo VARCHAR(50) NOT NULL, peso_bytes BIGINT NOT NULL,
 contenido LONGBLOB NOT NULL,
 FOREIGN KEY (id_denuncia) REFERENCES denuncia(id_denuncia)
) ENGINE=InnoDB;
-- Catálogo de tipos demostrativos, relacionado por subcategoría.
INSERT IGNORE INTO categoria (id_categoria,nombre_categoria,descripcion) VALUES
 (1,'Patrimonio','Catálogo de demostración'),
 (2,'Seguridad personal','Catálogo de demostración'),
 (3,'Otros','Catálogo de demostración'),
 (4,'Violencia familiar','Catálogo de demostración'),
 (5,'Delitos informáticos','Catálogo de demostración'),
 (6,'Seguridad vial','Catálogo de demostración'),
 (7,'Libertad personal','Catálogo de demostración');
INSERT IGNORE INTO subcategoria (id_subcategoria,id_categoria,nombre_subcategoria,descripcion) VALUES
 (1,1,'Robo','Registro demostrativo'),
 (2,1,'Hurto','Registro demostrativo'),
 (3,1,'Estafa','Registro demostrativo'),
 (4,2,'Extorsión','Registro demostrativo'),
 (5,2,'Violencia','Registro demostrativo'),
 (6,3,'Otros','Registro demostrativo'),
 (7,1,'Daños materiales','Registro demostrativo'),
 (8,1,'Apropiación ilícita','Registro demostrativo'),
 (9,1,'Receptación','Registro demostrativo'),
 (10,2,'Amenazas','Registro demostrativo'),
 (11,2,'Agresiones','Registro demostrativo'),
 (12,2,'Lesiones','Registro demostrativo'),
 (13,2,'Acoso','Registro demostrativo'),
 (14,3,'Daño al ambiente','Registro demostrativo'),
 (15,3,'Perturbación de tranquilidad','Registro demostrativo'),
 (16,4,'Violencia física','Registro demostrativo'),
 (17,4,'Violencia psicológica','Registro demostrativo'),
 (18,4,'Violencia económica','Registro demostrativo'),
 (19,4,'Violencia familiar','Registro demostrativo'),
 (20,5,'Fraude informático','Registro demostrativo'),
 (21,5,'Suplantación de identidad','Registro demostrativo'),
 (22,5,'Acceso ilícito','Registro demostrativo'),
 (23,5,'Estafa por internet','Registro demostrativo'),
 (24,6,'Accidente de tránsito','Registro demostrativo'),
 (25,6,'Conducción temeraria','Registro demostrativo'),
 (26,6,'Fuga tras accidente','Registro demostrativo'),
 (27,7,'Secuestro','Registro demostrativo'),
 (28,7,'Coacción','Registro demostrativo'),
 (29,7,'Trata de personas','Registro demostrativo');

-- Clasificación actual (se mantienen los IDs históricos, sin borrar denuncias anteriores).
INSERT IGNORE INTO categoria (id_categoria,nombre_categoria,descripcion) VALUES
 (101,'DELITOS CONTRA LA VIDA, EL CUERPO Y LA SALUD','Catálogo de delitos del documento proporcionado'),
 (102,'DELITOS CONTRA EL HONOR','Catálogo de delitos del documento proporcionado'),
 (103,'DELITOS CONTRA LA FAMILIA','Catálogo de delitos del documento proporcionado'),
 (104,'DELITOS CONTRA LA LIBERTAD','Catálogo de delitos del documento proporcionado'),
 (105,'DELITOS CONTRA EL PATRIMONIO','Catálogo de delitos del documento proporcionado'),
 (106,'DELITOS CONTRA LA FE PÚBLICA','Catálogo de delitos del documento proporcionado'),
 (107,'DELITOS CONTRA LA SEGURIDAD PÚBLICA','Catálogo de delitos del documento proporcionado'),
 (108,'DELITOS CONTRA LA ADMINISTRACIÓN PÚBLICA','Catálogo de delitos del documento proporcionado'),
 (109,'DELITOS CONTRA EL ORDEN ECONÓMICO','Catálogo de delitos del documento proporcionado'),
 (110,'DELITOS CONTRA EL MEDIO AMBIENTE','Catálogo de delitos del documento proporcionado'),
 (111,'DELITOS CONTRA LA HUMANIDAD Y EL DERECHO INTERNACIONAL','Catálogo de delitos del documento proporcionado'),
 (112,'DELITOS ELECTORALES','Catálogo de delitos del documento proporcionado'),
 (113,'DELITOS MILITARES Y POLICIALES','Catálogo de delitos del documento proporcionado'),
 (114,'DELITOS CONTRA LA ADMINISTRACIÓN DE JUSTICIA (complemento)','Catálogo de delitos del documento proporcionado'),
 (115,'OTROS / NO CLASIFICADOS','Catálogo de delitos del documento proporcionado');
INSERT IGNORE INTO subcategoria (id_subcategoria,id_categoria,nombre_subcategoria,descripcion) VALUES
 (1001,101,'Homicidio','Subcategoría del catálogo'),
 (1002,101,'Aborto','Subcategoría del catálogo'),
 (1003,101,'Lesiones','Subcategoría del catálogo'),
 (1004,101,'Exposición a peligro','Subcategoría del catálogo'),
 (1005,101,'Prácticas indebidas','Subcategoría del catálogo'),
 (1006,102,'Injuria','Subcategoría del catálogo'),
 (1007,102,'Calumnia','Subcategoría del catálogo'),
 (1008,102,'Difamación','Subcategoría del catálogo'),
 (1009,103,'Violencia familiar','Subcategoría del catálogo'),
 (1010,103,'Matrimonios ilegales','Subcategoría del catálogo'),
 (1011,103,'Delitos contra el estado civil','Subcategoría del catálogo'),
 (1012,103,'Atentados contra la patria potestad','Subcategoría del catálogo'),
 (1013,103,'Omisión de asistencia familiar','Subcategoría del catálogo'),
 (1014,104,'Violación de la libertad personal','Subcategoría del catálogo'),
 (1015,104,'Trata de personas','Subcategoría del catálogo'),
 (1016,104,'Violación de la libertad sexual','Subcategoría del catálogo'),
 (1017,104,'Violación de la libertad de tránsito','Subcategoría del catálogo'),
 (1018,104,'Violación de la libertad de expresión','Subcategoría del catálogo'),
 (1019,104,'Violación de la libertad de trabajo','Subcategoría del catálogo'),
 (1020,104,'Violación de la libertad religiosa','Subcategoría del catálogo'),
 (1021,104,'Violación de la libertad de comunicación','Subcategoría del catálogo'),
 (1022,105,'Hurto','Subcategoría del catálogo'),
 (1023,105,'Robo','Subcategoría del catálogo'),
 (1024,105,'Extorsión','Subcategoría del catálogo'),
 (1025,105,'Usurpación','Subcategoría del catálogo'),
 (1026,105,'Apropiación ilícita','Subcategoría del catálogo'),
 (1027,105,'Estafa y otras defraudaciones','Subcategoría del catálogo'),
 (1028,105,'Daño a la propiedad','Subcategoría del catálogo'),
 (1029,105,'Delitos informáticos patrimoniales','Subcategoría del catálogo'),
 (1030,106,'Falsificación de documentos','Subcategoría del catálogo'),
 (1031,106,'Uso de documento falso','Subcategoría del catálogo'),
 (1032,106,'Falsificación de sellos y timbres','Subcategoría del catálogo'),
 (1033,106,'Falsedad genérica','Subcategoría del catálogo'),
 (1034,106,'Falsificación de moneda','Subcategoría del catálogo'),
 (1035,106,'Delitos contra la propiedad intelectual','Subcategoría del catálogo'),
 (1036,107,'Delitos de peligro común','Subcategoría del catálogo'),
 (1037,107,'Delitos contra la seguridad de los medios de transporte','Subcategoría del catálogo'),
 (1038,107,'Delitos contra la seguridad de los servicios públicos','Subcategoría del catálogo'),
 (1039,107,'Delitos contra la salud pública','Subcategoría del catálogo'),
 (1040,107,'Delitos contra la tranquilidad pública','Subcategoría del catálogo'),
 (1041,108,'Cohecho','Subcategoría del catálogo'),
 (1042,108,'Peculado','Subcategoría del catálogo'),
 (1043,108,'Concusión y exacción','Subcategoría del catálogo'),
 (1044,108,'Abuso de autoridad','Subcategoría del catálogo'),
 (1045,108,'Negligencia y omisión','Subcategoría del catálogo'),
 (1046,108,'Delitos contra la administración de justicia','Subcategoría del catálogo'),
 (1047,108,'Otros','Subcategoría del catálogo'),
 (1048,109,'Delitos aduaneros','Subcategoría del catálogo'),
 (1049,109,'Delitos tributarios','Subcategoría del catálogo'),
 (1050,109,'Delitos financieros','Subcategoría del catálogo'),
 (1051,109,'Delitos contra los consumidores','Subcategoría del catálogo'),
 (1052,110,'Contaminación','Subcategoría del catálogo'),
 (1053,110,'Delitos contra la flora y fauna','Subcategoría del catálogo'),
 (1054,110,'Delitos contra los recursos naturales','Subcategoría del catálogo'),
 (1055,111,'Delitos contra la humanidad','Subcategoría del catálogo'),
 (1056,111,'Discriminación','Subcategoría del catálogo'),
 (1057,111,'Delitos contra el derecho internacional','Subcategoría del catálogo'),
 (1058,112,'Fraude electoral','Subcategoría del catálogo'),
 (1059,112,'Coacción al elector','Subcategoría del catálogo'),
 (1060,112,'Compra de votos','Subcategoría del catálogo'),
 (1061,112,'Alteración de actas electorales','Subcategoría del catálogo'),
 (1062,112,'Suplantación de identidad electoral','Subcategoría del catálogo'),
 (1063,112,'Propaganda ilegal','Subcategoría del catálogo'),
 (1064,113,'Deserción','Subcategoría del catálogo'),
 (1065,113,'Ins subordinación','Subcategoría del catálogo'),
 (1066,113,'Abuso de autoridad militar','Subcategoría del catálogo'),
 (1067,113,'Delitos en acto de servicio','Subcategoría del catálogo'),
 (1068,114,'Falso testimonio','Subcategoría del catálogo'),
 (1069,114,'Obstrucción de investigación','Subcategoría del catálogo'),
 (1070,114,'Encubrimiento personal','Subcategoría del catálogo'),
 (1071,114,'Encubrimiento real','Subcategoría del catálogo'),
 (1072,114,'Omisión de denuncia','Subcategoría del catálogo'),
 (1073,115,'Otro delito no especificado','Subcategoría del catálogo'),
 (1074,115,'Delito en investigación (por clasificar)','Subcategoría del catálogo'),
 (1075,115,'Hecho no constitutivo de delito (para derivar a otra vía)','Subcategoría del catálogo');


-- Almacén de métricas técnicas agregadas. No guardar IP, sesión, DNI,
-- nombres, correos, texto libre ni contenido de denuncias.
CREATE TABLE IF NOT EXISTS evento_telemetria (
 id_evento BIGINT AUTO_INCREMENT PRIMARY KEY,
 evento VARCHAR(40) NOT NULL,
 origen VARCHAR(20) NOT NULL,
 pagina VARCHAR(30) NULL,
 area VARCHAR(30) NULL,
 tipo_control VARCHAR(20) NULL,
 destino VARCHAR(30) NULL,
 tipo_error VARCHAR(30) NULL,
 recurso VARCHAR(30) NULL,
 resultado VARCHAR(20) NULL,
 fecha_evento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

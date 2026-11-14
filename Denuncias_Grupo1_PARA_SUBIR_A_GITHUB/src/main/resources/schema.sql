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
 descripcion_vehiculo VARCHAR(255)
) ENGINE=InnoDB;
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
 documento VARCHAR(12), nombre VARCHAR(120), tipo VARCHAR(60) NOT NULL,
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

CREATE DATABASE IF NOT EXISTS control_escolar
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE control_escolar;

CREATE TABLE IF NOT EXISTS grupos (
    clave CHAR(1) PRIMARY KEY
);

INSERT IGNORE INTO grupos (clave)
VALUES ('A'), ('B'), ('C');

CREATE TABLE IF NOT EXISTS alumnos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(150) NOT NULL,
    edad TINYINT UNSIGNED NOT NULL,
    grado TINYINT UNSIGNED NOT NULL,
    grupo CHAR(1) NOT NULL,

    CONSTRAINT chk_alumnos_edad
        CHECK (edad BETWEEN 5 AND 100),

    CONSTRAINT chk_alumnos_grado
        CHECK (grado BETWEEN 1 AND 6),

    CONSTRAINT fk_alumnos_grupo
        FOREIGN KEY (grupo) REFERENCES grupos(clave),

    INDEX idx_alumnos_grado_grupo (grado, grupo)
);
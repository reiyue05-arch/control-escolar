const express = require('express');
const mysql = require('mysql2/promise');
const fs = require('node:fs');
const path = require('node:path');
const {
    body,
    param,
    validationResult,
    matchedData
} = require('express-validator');

const app = express();

// Permite recibir datos del formulario en formato JSON.
app.use(express.json({ limit: '10kb' }));

app.use(express.static(path.join(__dirname, 'public')));

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
        ca: fs.readFileSync(
            path.join(__dirname, 'certs', 'mysql-ca.pem')
        ),
        rejectUnauthorized: true
    },
    connectionLimit: 5
});

// Validaciones ejecutadas en el servidor.
const validarAlumno = [
    body('nombre')
        .isString().withMessage('El nombre debe ser texto.')
        .bail()
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage('El nombre debe tener entre 1 y 100 caracteres.'),

    body('apellidos')
        .isString().withMessage('Los apellidos deben ser texto.')
        .bail()
        .trim()
        .isLength({ min: 1, max: 150 })
        .withMessage('Los apellidos deben tener entre 1 y 150 caracteres.'),

    body('edad')
        .isInt({ min: 5, max: 100 })
        .withMessage('La edad debe ser un entero entre 5 y 100.')
        .toInt(),

    body('grado')
        .isInt({ min: 1, max: 6 })
        .withMessage('El grado debe ser un entero entre 1 y 6.')
        .toInt(),

    body('grupo')
        .isIn(['A', 'B', 'C'])
        .withMessage('Selecciona el grupo A, B o C.')
];

const validarId = [
    param('id')
        .isInt({ min: 1, max: 4294967295 })
        .withMessage('El identificador del alumno no es válido.')
        .toInt()
];

function revisarValidacion(req, res, next) {
    const errores = validationResult(req);

    if (!errores.isEmpty()) {
        return res.status(400).json({
            error: 'Revisa los datos enviados.',
            detalles: errores.array().map(error => error.msg)
        });
    }

    next();
}

// Consultar grupos.
app.get('/api/grupos', async (req, res, next) => {
    try {
        const [grupos] = await pool.execute(
            'SELECT clave FROM grupos ORDER BY clave'
        );

        res.json(grupos);
    } catch (error) {
        next(error);
    }
});

// Consultar alumnos.
app.get('/api/alumnos', async (req, res, next) => {
    try {
        const [alumnos] = await pool.execute(
            `SELECT id, nombre, apellidos, edad, grado, grupo
             FROM alumnos
             ORDER BY id DESC`
        );

        res.json(alumnos);
    } catch (error) {
        next(error);
    }
});

// Registrar un alumno.
app.post(
    '/api/alumnos',
    validarAlumno,
    revisarValidacion,
    async (req, res, next) => {
        try {
            const datos = matchedData(req, { locations: ['body'] });

            const [resultado] = await pool.execute(
                `INSERT INTO alumnos
                 (nombre, apellidos, edad, grado, grupo)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    datos.nombre,
                    datos.apellidos,
                    datos.edad,
                    datos.grado,
                    datos.grupo
                ]
            );

            res.status(201).json({
                mensaje: 'Alumno registrado correctamente.',
                id: resultado.insertId
            });
        } catch (error) {
            next(error);
        }
    }
);

// Actualizar un alumno.
app.put(
    '/api/alumnos/:id',
    validarId,
    validarAlumno,
    revisarValidacion,
    async (req, res, next) => {
        try {
            const datos = matchedData(req);

            const [resultado] = await pool.execute(
                `UPDATE alumnos
                 SET nombre = ?, apellidos = ?, edad = ?,
                     grado = ?, grupo = ?
                 WHERE id = ?`,
                [
                    datos.nombre,
                    datos.apellidos,
                    datos.edad,
                    datos.grado,
                    datos.grupo,
                    datos.id
                ]
            );

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    error: 'El alumno no existe.'
                });
            }

            res.json({
                mensaje: 'Alumno actualizado correctamente.'
            });
        } catch (error) {
            next(error);
        }
    }
);

// Eliminar un alumno.
app.delete(
    '/api/alumnos/:id',
    validarId,
    revisarValidacion,
    async (req, res, next) => {
        try {
            const { id } = matchedData(req);

            const [resultado] = await pool.execute(
                'DELETE FROM alumnos WHERE id = ?',
                [id]
            );

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    error: 'El alumno no existe.'
                });
            }

            res.json({
                mensaje: 'Alumno eliminado correctamente.'
            });
        } catch (error) {
            next(error);
        }
    }
);

// Responder a errores sin mostrar detalles internos al navegador.
app.use((error, req, res, next) => {
    console.error('Error del servidor:', error.code || error.name);

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'El JSON enviado no es válido.'
        });
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            error: 'Los datos enviados superan el tamaño permitido.'
        });
    }

    res.status(500).json({
        error: 'No se pudo completar la operación.'
    });
});

const puerto = Number(process.env.PORT || 3000);

app.listen(puerto, '127.0.0.1', () => {
    console.log(`Servidor Express: http://localhost:${puerto}`);
});
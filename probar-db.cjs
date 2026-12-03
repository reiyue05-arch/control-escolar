const mysql = require('mysql2/promise');
const fs = require('node:fs');

async function probarConexion() {
    let conexion;

    try {
        conexion = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT),
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
ssl: {
    ca: fs.readFileSync(
        require('node:path').join(__dirname, 'certs', 'mysql-ca.pem')
    ),
    rejectUnauthorized: true
}
        });

        const [datos] = await conexion.query(
            'SELECT VERSION() AS version, DATABASE() AS base'
        );

        const [grupos] = await conexion.query(
            'SELECT clave FROM grupos ORDER BY clave'
        );

        console.log('Conexión con MySQL correcta.');
        console.table(datos);
        console.table(grupos);
    } catch (error) {
        console.error('Error de conexión:', error.code, error.message);
        process.exitCode = 1;
    } finally {
        if (conexion) {
            await conexion.end();
        }
    }
}

probarConexion();
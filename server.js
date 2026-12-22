const express = require('express');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.json({ mensaje: 'API de gestor de tareas funcionando', estado: 'ok' });
});

app.get('/tareas', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM tareas ORDER BY id ASC'
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error('Error al obtener las tareas:', error.message);

        res.status(500).json({
            mensaje: 'Error al obtener las tareas'
        });
    }
});

app.listen(PORT, (error) => {
    if (error) {
        console.error('No se pudo iniciar el servidor:', error.message);
        process.exit(1);
    }

    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
require('dotenv').config();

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

app.get('/tareas/:id', async (req, res) => {
    try {
        const id = Number(req.params.id)

        if(!Number.isInteger(id) || id <= 0)
            return res.status(400).json({
                mensaje: 'El ID debe ser un número entero positivo'
            });
   
        const resultado = await pool.query(
            'SELECT * FROM tareas WHERE id = $1', [id]
        )

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró la tarea'
            });
        }

        return res.json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al obtener la tarea:', error.message);

        return res.status(500).json({
            mensaje: 'Error al obtener la tarea'
        });
    }
});

app.post('/tareas', async (req, res) => {
    try {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                mensaje: 'El cuerpo debe ser válido.'
            });
        }

        const titulo = req.body.titulo;

        if (typeof titulo !== 'string') {
            return res.status(400).json({
                mensaje: 'El título debe ser una cadena de texto.'
            });
        }

        const tituloLimpio = titulo.trim();

        if (tituloLimpio.length === 0 || tituloLimpio.length > 150) {
            return res.status(400).json({
                mensaje: 'El título no puede estar vacío ni superar los 150 caracteres.'
            });
        }

        const descripcion = req.body.descripcion ?? null;

        if (typeof descripcion !== 'string' && descripcion !== null) {
            return res.status(400).json({
                mensaje: 'La descripción debe ser una cadena de texto o null.'
            });
        }

        const resultado = await pool.query(
            'INSERT INTO tareas(titulo, descripcion) VALUES($1, $2) RETURNING *',
            [tituloLimpio, descripcion]
        );

        return res.status(201).json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al crear la tarea:', error.message);

        return res.status(500).json({
            mensaje: 'Error al crear la tarea'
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
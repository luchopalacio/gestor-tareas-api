require('dotenv').config();

const express = require('express');

const pool = require('./db');

const app = express();

const PORT = process.env.PORT || 3000;

const { validarId, validarNuevaTarea, validarCambiosTarea } = require('./validators/tareaValidator');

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
        const idValidado = validarId(req.params.id);
        if (idValidado.error) {
            return res.status(400).json({ mensaje: idValidado.error });
        }

        const resultado = await pool.query(
            'SELECT * FROM tareas WHERE id = $1',
            [idValidado.valor]
        );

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
        const datos = validarNuevaTarea(req.body);
        if (datos.error) {
            return res.status(400).json({ mensaje: datos.error });
        }

        const { titulo, descripcion } = datos.valor;

        const resultado = await pool.query(
            'INSERT INTO tareas (titulo, descripcion) VALUES ($1, $2) RETURNING *',
            [titulo, descripcion]
        );

        return res.status(201).json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al crear la tarea:', error.message);

        return res.status(500).json({
            mensaje: 'Error al crear la tarea'
        });
    }
});

app.patch('/tareas/:id', async (req, res) => {
    try {
        const idValidado = validarId(req.params.id);
        if (idValidado.error) {
            return res.status(400).json({ mensaje: idValidado.error });
        }

        const datos = validarCambiosTarea(req.body);
        if (datos.error) {
            return res.status(400).json({ mensaje: datos.error });
        }

        // Es seguro interpolar el nombre de la columna en el SQL porque las claves de
        // datos.valor salen de la lista fija del validador, nunca del cliente.
        // Los valores, en cambio, siempre viajan como parametros ($1, $2...).
        const campos = [];
        const valores = [];

        for (const [campo, valor] of Object.entries(datos.valor)) {
            valores.push(valor);
            campos.push(`${campo} = $${valores.length}`);
        }

        valores.push(idValidado.valor);

        const sql = `
            UPDATE tareas
            SET ${campos.join(', ')}
            WHERE id = $${valores.length}
            RETURNING *
        `;

        const resultado = await pool.query(sql, valores);

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: 'No se encontró la tarea' });
        }

        return res.json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al modificar la tarea:', error);

        return res.status(500).json({
            mensaje: 'Error al modificar la tarea'
        });
    }
});

app.delete('/tareas/:id', async (req, res) => {
    try {
        const idValidado = validarId(req.params.id);
        if (idValidado.error) {
            return res.status(400).json({ mensaje: idValidado.error });
        }

        const resultado = await pool.query(
            'DELETE FROM tareas WHERE id = $1 RETURNING *',
            [idValidado.valor]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: 'No se encontró la tarea' });
        }

        return res.json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al eliminar la tarea:', error);

        return res.status(500).json({
            mensaje: 'Error al eliminar la tarea'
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
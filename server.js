const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.json({ mensaje: 'API de gestor de tareas funcionando', estado: 'ok' });
});

app.listen(PORT, (error) => {
    if (error) {
        console.error('No se pudo iniciar el servidor:', error.message);
        process.exit(1);
    }
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
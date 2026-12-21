const express = require('express');

const app = express();

// Ruta principal
app.get('/', (req, res) => {
    res.send('¡Mi API REST está funcionando!');
});

// Iniciar servidor
app.listen(3000, () => {
    console.log('Servidor escuchando en http://localhost:3000');
});
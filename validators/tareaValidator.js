const MAX_TITULO = 150;
const MAX_ID = 2147483647; // maximo de INTEGER postgreSQL

const esObjetoPlano = (valor) =>
    valor !== null && typeof valor === 'object' && !Array.isArray(valor);

// postgreSQL rechaza el caracter nulo en los textos
const tieneCaracterNulo = (texto) => texto.includes('\u0000');

function validarId(valor) {
    // Los parámetros de la URL llegan siempre como texto
    if (typeof valor !== 'string' || !/^\d+$/.test(valor)) {
        return { error: 'El ID debe ser un número entero positivo.' };
    }

    const id = Number(valor);

    if (id < 1 || id > MAX_ID) {
        return { error: `El ID debe estar entre 1 y ${MAX_ID}.` };
    }

    return { valor: id };
}

function validarTitulo(titulo) {
    if (typeof titulo !== 'string') {
        return { error: 'El título debe ser un texto.' };
    }

    const limpio = titulo.trim();

    if (limpio.length === 0) {
        return { error: 'El título no puede estar vacío.' };
    }

    // Se cuentan caracteres reales (un emoji cuenta 1), igual que VARCHAR en PostgreSQL
    if (Array.from(limpio).length > MAX_TITULO) {
        return { error: `El título no puede superar los ${MAX_TITULO} caracteres.` };
    }

    if (tieneCaracterNulo(limpio)) {
        return { error: 'El título contiene caracteres no permitidos.' };
    }

    return { valor: limpio };
}

function validarDescripcion(descripcion) {
    if (descripcion === null) {
        return { valor: null };
    }

    if (typeof descripcion !== 'string') {
        return { error: 'La descripción debe ser un texto o null.' };
    }

    const limpia = descripcion.trim();

    if (tieneCaracterNulo(limpia)) {
        return { error: 'La descripción contiene caracteres no permitidos.' };
    }

    // Un texto vacío se guarda como null para que la base quede consistente
    return { valor: limpia === '' ? null : limpia };
}

function validarCompletada(completada) {
    if (typeof completada !== 'boolean') {
        return { error: 'El campo completada debe ser true o false.' };
    }

    return { valor: completada };
}

function validarNuevaTarea(body) {
    if (!esObjetoPlano(body)) {
        return { error: 'El cuerpo debe ser un objeto JSON.' };
    }

    const titulo = validarTitulo(body.titulo);
    if (titulo.error) return titulo;

    const descripcion = validarDescripcion(body.descripcion ?? null);
    if (descripcion.error) return descripcion;

    return {
        valor: { titulo: titulo.valor, descripcion: descripcion.valor }
    };
}

// Lista fija de campos que se pueden modificar: sus nombres son los
// únicos que pueden terminar en el SET del UPDATE.
const CAMPOS_MODIFICABLES = {
    titulo: validarTitulo,
    descripcion: validarDescripcion,
    completada: validarCompletada
};

function validarCambiosTarea(body) {
    if (!esObjetoPlano(body)) {
        return { error: 'El cuerpo debe ser un objeto JSON.' };
    }

    const cambios = {};

    for (const [campo, validar] of Object.entries(CAMPOS_MODIFICABLES)) {
        if (body[campo] === undefined) continue;

        const resultado = validar(body[campo]);
        if (resultado.error) return resultado;

        cambios[campo] = resultado.valor;
    }

    if (Object.keys(cambios).length === 0) {
        return {
            error: `Enviá al menos uno de estos campos: ${Object.keys(CAMPOS_MODIFICABLES).join(', ')}.`
        };
    }

    return { valor: cambios };
}

module.exports = {
    validarId,
    validarNuevaTarea,
    validarCambiosTarea
};
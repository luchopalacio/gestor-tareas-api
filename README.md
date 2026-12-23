# Gestor de tareas API

API REST para gestionar tareas, desarrollada con Node.js, Express y PostgreSQL. Permite crear, consultar, modificar y eliminar tareas mediante solicitudes HTTP.

## Tecnologías

- **Node.js:** entorno de ejecución de JavaScript.
- **Express 5:** framework para construir la API REST.
- **PostgreSQL:** sistema de gestión de bases de datos relacional.
- **node-postgres (pg):** conexión y consultas a PostgreSQL.
- **dotenv:** gestión de variables de entorno.

## Requisitos previos

- Node.js 18 o superior.
- npm.
- PostgreSQL 10 o superior.

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/luchopalacio/gestor-tareas-api.git
cd gestor-tareas-api
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Crear la base de datos

Con psql, DBeaver, pgAdmin o cualquier cliente de PostgreSQL, ejecutar:

```sql
CREATE DATABASE gestor_tareas;
```

### 4. Crear la tabla

Conectarse a la base `gestor_tareas` y ejecutar:

```sql
CREATE TABLE tareas (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    completada BOOLEAN NOT NULL DEFAULT false,
    creada_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Estructura de la tabla:

| Columna | Tipo | Descripción |
|---|---|---|
| `id` | INTEGER | Identificador único autogenerado. |
| `titulo` | VARCHAR(150) | Título obligatorio de la tarea. |
| `descripcion` | TEXT | Descripción opcional. |
| `completada` | BOOLEAN | Estado de la tarea. Por defecto, `false`. |
| `creada_en` | TIMESTAMPTZ | Fecha y hora de creación. Se genera automáticamente. |

### 5. Configurar las variables de entorno

Copiar `.env.example` como `.env` y completar los datos de la configuración local de PostgreSQL.

| Variable | Descripción |
|---|---|
| `DB_HOST` | Servidor de PostgreSQL (por ejemplo, `localhost`). |
| `DB_PORT` | Puerto de PostgreSQL (por defecto, `5432`). |
| `DB_NAME` | Nombre de la base de datos (`gestor_tareas`). |
| `DB_USER` | Usuario de PostgreSQL. |
| `DB_PASSWORD` | Contraseña del usuario. |
| `PORT` | Puerto de la API. Opcional; por defecto, `3000`. |

El archivo `.env` contiene credenciales, por lo que no debe subirse al repositorio.

### 6. Iniciar el servidor

```bash
npm run dev
```

Por defecto, la API estará disponible en `http://localhost:3000`.

## Endpoints

Todos los endpoints trabajan con recursos de tipo tarea.

### GET /tareas

Obtiene todas las tareas, ordenadas por identificador.

**Respuesta exitosa:** `200 OK`

```json
[
  {
    "id": 1,
    "titulo": "Probar la API",
    "descripcion": "Primera tarea de prueba",
    "completada": true,
    "creada_en": "2026-12-21T15:03:03.611Z"
  },
  {
    "id": 2,
    "titulo": "Escribir el README",
    "descripcion": null,
    "completada": false,
    "creada_en": "2026-12-21T15:03:03.611Z"
  }
]
```

**Errores posibles:**

- `500 Internal Server Error`: error interno del servidor o de la base de datos.

### GET /tareas/:id

Obtiene una tarea por su identificador.

**Ejemplo:** `GET /tareas/1`

**Respuesta exitosa:** `200 OK`

```json
{
  "id": 1,
  "titulo": "Probar la API",
  "descripcion": "Primera tarea de prueba",
  "completada": true,
  "creada_en": "2026-12-21T15:03:03.611Z"
}
```

**Errores posibles:**

- `400 Bad Request`: identificador inválido.
- `404 Not Found`: no existe una tarea con ese identificador.
- `500 Internal Server Error`: error interno del servidor o de la base de datos.

### POST /tareas

Crea una nueva tarea.

**Cuerpo de la solicitud:**

```json
{
  "titulo": "Estudiar Node.js",
  "descripcion": "Terminar el endpoint POST"
}
```

El campo `titulo` es obligatorio. `descripcion` es opcional y puede ser `null`.

**Respuesta exitosa:** `201 Created`

```json
{
  "id": 6,
  "titulo": "Estudiar Node.js",
  "descripcion": "Terminar el endpoint POST",
  "completada": false,
  "creada_en": "2026-12-23T00:38:07.468Z"
}
```

**Errores posibles:**

- `400 Bad Request`: cuerpo inválido o datos que no cumplen las validaciones.
- `500 Internal Server Error`: error interno del servidor o de la base de datos.

### PATCH /tareas/:id

Modifica parcialmente una tarea. Solo es necesario enviar los campos que se desean modificar.

**Ejemplo:** `PATCH /tareas/1`

**Cuerpo de la solicitud:**

```json
{
  "completada": true
}
```

También se pueden modificar varios campos en una misma solicitud:

```json
{
  "titulo": "Estudiar Java",
  "descripcion": "Repasar conceptos de programación",
  "completada": false
}
```

**Comportamientos importantes:**

- Se debe enviar al menos un campo modificable.
- Los campos disponibles son `titulo`, `descripcion` y `completada`.
- Enviar `descripcion: null` elimina la descripción existente.
- Los campos que no estén en la lista de campos modificables se ignoran sin devolver un error.
- Los valores enviados deben cumplir las validaciones correspondientes.

**Respuesta exitosa:** `200 OK`

```json
{
  "id": 1,
  "titulo": "Probar la API",
  "descripcion": "Primera tarea de prueba",
  "completada": true,
  "creada_en": "2026-12-21T15:03:03.611Z"
}
```

**Errores posibles:**

- `400 Bad Request`: identificador inválido, cuerpo incorrecto o campos con valores inválidos.
- `404 Not Found`: no existe una tarea con ese identificador.
- `500 Internal Server Error`: error interno del servidor o de la base de datos.

### DELETE /tareas/:id

Elimina una tarea por su identificador y devuelve la tarea eliminada.

**Ejemplo:** `DELETE /tareas/1`

**Respuesta exitosa:** `200 OK`

```json
{
  "id": 1,
  "titulo": "Probar la API",
  "descripcion": "Primera tarea de prueba",
  "completada": true,
  "creada_en": "2026-12-21T15:03:03.611Z"
}
```

**Errores posibles:**

- `400 Bad Request`: identificador inválido.
- `404 Not Found`: no existe una tarea con ese identificador.
- `500 Internal Server Error`: error interno del servidor o de la base de datos.

## Códigos de estado HTTP

| Código | Significado |
|---|---|
| `200` | OK. Solicitud procesada correctamente. |
| `201` | Created. Recurso creado correctamente. |
| `400` | Bad Request. Datos o identificador inválidos. |
| `404` | Not Found. Recurso no encontrado. |
| `500` | Internal Server Error. Error interno del servidor. |

## Formato de los errores

Los errores generados por los endpoints (validaciones, tareas inexistentes y fallos internos) responden con un objeto JSON con la propiedad `mensaje`:

```json
{
  "mensaje": "El título no puede estar vacío."
}
```

## Validaciones

La API valida los datos antes de ejecutar las consultas a la base de datos:

- **ID:** debe ser un número entero positivo dentro del rango del tipo `INTEGER` de PostgreSQL.
- **Título:** es obligatorio, debe ser texto no vacío y no puede superar los 150 caracteres.
- **Descripción:** debe ser texto o `null`. Los textos vacíos se normalizan a `null`.
- **Completada:** debe ser un valor booleano (`true` o `false`).
- **PATCH:** requiere al menos un campo modificable.

Los títulos y las descripciones se recortan para eliminar espacios al principio y al final.

Todas las consultas utilizan parámetros (`$1`, `$2`, ...) para evitar inyecciones SQL.

## Probar rápidamente con curl

Con el servidor iniciado, se pueden probar los endpoints desde una terminal.

**Bash (Linux, macOS, Git Bash):**

```bash
curl -X POST http://localhost:3000/tareas \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Probar con curl","descripcion":"Primera prueba"}'

curl http://localhost:3000/tareas
```

**PowerShell (Windows):**

```powershell
curl.exe -X POST http://localhost:3000/tareas -H "Content-Type: application/json" -d "{\"titulo\":\"Probar con curl\",\"descripcion\":\"Primera prueba\"}"

curl.exe http://localhost:3000/tareas
```

## Estructura del proyecto

```text
gestor-tareas-api/
├── validators/
│   └── tareaValidator.js
├── .env.example
├── .gitignore
├── db.js
├── server.js
├── package.json
└── package-lock.json
```

## Próximas mejoras

- Manejo global de errores, para que el JSON mal formado y las rutas inexistentes también respondan en JSON.
- Pruebas automatizadas.
- Paginación y filtros.
- Documentación de la API con Swagger.
- Despliegue online.
- Refactor de código para eliminar repetición de lógica.

## Autor

**Luciano Palacio**

- [GitHub](https://github.com/luchopalacio)
- [LinkedIn](https://www.linkedin.com/in/lpalacio21/)
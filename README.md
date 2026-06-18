# Cinemax Backend — NestJS API REST

Sistema de gestión de cartelera y reserva de asientos para una cadena de cines.

## Stack
- NestJS 10 + TypeScript
- TypeORM 0.3 + PostgreSQL (pg)
- JWT con Passport + passport-jwt
- Multer (upload de pósters)
- sha1 (hash de contraseñas)

## Requisitos previos
- Node.js v20+
- PostgreSQL 18 instalado y corriendo

## Instalación

```bash
npm install
npm run start:dev
```

## Configuración de base de datos

Antes de correr el proyecto, asegurate de tener PostgreSQL corriendo y una base de datos `cinemax` creada.

En pgAdmin o psql:
```sql
CREATE DATABASE cinemax;
```

Los datos de conexión están en `src/app.module.ts`:
```typescript
host: 'localhost',
port: 5434,        // ajustar según tu instalación (default PostgreSQL es 5432)
username: 'postgres',
password: 'TU_CONTRASEÑA',
database: 'cinemax',
```

> Modificá `password` con la contraseña que usaste al instalar PostgreSQL. Las tablas se crean automáticamente al iniciar gracias a `synchronize: true`.

## Estructura del proyecto
src/

├── main.ts                         ← Entry point (puerto, CORS, prefijo /api)

├── app.module.ts                   ← Módulo raíz + TypeORM config (conexión PostgreSQL)

├── auth/

│   ├── auth.module.ts

│   ├── auth.controller.ts          ← POST /api/auth/register, /login | GET /me

│   ├── auth.service.ts

│   ├── usuario.entity.ts

│   └── dto/

│       ├── register.dto.ts

│       └── login.dto.ts

├── pelicula/

│   ├── pelicula.module.ts

│   ├── pelicula.controller.ts      ← GET /api/pelicula, POST, PUT, DELETE

│   ├── pelicula.service.ts

│   ├── pelicula.entity.ts

│   └── dto/create-pelicula.dto.ts

├── sala/

│   ├── sala.module.ts

│   ├── sala.controller.ts          ← GET /api/sala, POST, PUT, DELETE

│   ├── sala.service.ts

│   ├── sala.entity.ts

│   └── dto/create-sala.dto.ts

├── funcion/

│   ├── funcion.module.ts

│   ├── funcion.controller.ts       ← GET /api/funcion, POST, PUT, DELETE

│   ├── funcion.service.ts

│   ├── funcion.entity.ts           ← fechaHora usa tipo 'timestamp' (compatible con PostgreSQL)

│   └── dto/create-funcion.dto.ts

├── reserva/

│   ├── reserva.module.ts

│   ├── reserva.controller.ts       ← GET /api/reserva/funcion/:id/asientos, mis-reservas | POST /

│   ├── reserva.service.ts

│   ├── reserva.entity.ts

│   ├── asiento-reservado.entity.ts

│   └── dto/create-reserva.dto.ts

└── common/

└── guards/

├── jwt.strategy.ts         ← Extrae req.user del JWT

├── jwt-auth.guard.ts       ← @UseGuards(JwtAuthGuard)

├── roles.guard.ts          ← @UseGuards(JwtAuthGuard, RolesGuard)

└── roles.decorator.ts      ← @Roles('admin') | @Roles('cliente')

## Roles

| Rol     | Descripción                                   |
|---------|-----------------------------------------------|
| admin   | Gestiona películas, salas y funciones         |
| cliente | Consulta cartelera, reserva asientos          |

## Endpoints

### Auth — `/api/auth`

| Método | Ruta        | Auth | Descripción              |
|--------|-------------|------|--------------------------|
| POST   | `/register` | —    | Registro de usuario      |
| POST   | `/login`    | —    | Inicio de sesión         |
| GET    | `/me`       |    | Datos del usuario actual |

**Body registro:**
```json
{ "nombre": "Juan", "email": "juan@mail.com", "password": "123456", "role": "cliente" }
```

---

### Películas — `/api/pelicula`

| Método | Ruta   | Auth  | Descripción                          |
|--------|--------|-------|--------------------------------------|
| GET    | `/`    | —     | Listar (`?titulo=&genero=`)          |
| GET    | `/:id` | —     | Detalle con funciones disponibles    |
| POST   | `/`    | admin | Crear (multipart/form-data)          |
| PUT    | `/:id` | admin | Editar (multipart/form-data)         |
| DELETE | `/:id` | admin | Eliminar                             |

**Campos (form-data):** `titulo`, `sinopsis`, `genero`, `duracion` (minutos), `clasificacion`, `imagenPoster` (file)

---

### Salas — `/api/sala`

| Método | Ruta   | Auth  | Descripción               |
|--------|--------|-------|---------------------------|
| GET    | `/`    | admin | Listar (incluye capacidad)|
| GET    | `/:id` | admin | Detalle                   |
| POST   | `/`    | admin | Crear                     |
| PUT    | `/:id` | admin | Editar                    |
| DELETE | `/:id` | admin | Eliminar                  |

```json
{ "nombre": "Sala 1", "filas": 8, "columnas": 10 }
```
La **capacidad** (`filas × columnas`) se calcula y se incluye en la respuesta.

---

### Funciones — `/api/funcion`

| Método | Ruta   | Auth  | Descripción              |
|--------|--------|-------|--------------------------|
| GET    | `/`    | —     | Listar todas             |
| GET    | `/:id` | —     | Detalle                  |
| POST   | `/`    | admin | Crear                    |
| PUT    | `/:id` | admin | Editar                   |
| DELETE | `/:id` | admin | Eliminar                 |

```json
{
  "peliculaId": 1,
  "salaId": 2,
  "fechaHora": "2026-06-22T20:00:00.000Z",
  "precio": 35.50
}
```

>  Se rechazan funciones que se superpongan en la misma sala.

---

### Reservas — `/api/reserva`

| Método | Ruta                           | Auth    | Descripción                      |
|--------|--------------------------------|---------|----------------------------------|
| GET    | `/funcion/:funcionId/asientos` |      | Asientos ocupados de una función |
| GET    | `/mis-reservas`                | cliente | Reservas del usuario             |
| POST   | `/`                            | cliente | Crear reserva                    |

```json
{
  "funcionId": 3,
  "asientos": [
    { "fila": 2, "columna": 5 },
    { "fila": 2, "columna": 6 }
  ]
}
```

---

## Reglas de negocio implementadas

1. **Asiento único por función** — `@Unique(['funcionId', 'fila', 'columna'])` en `AsientoReservado` + validación previa en servicio.
2. **Solo clientes reservan** — `@Roles('cliente')` + `RolesGuard`.
3. **Solo admins gestionan** — `@Roles('admin')` + `RolesGuard` en películas, salas y funciones.
4. **Sin funciones superpuestas** — `_verificarSuperposicion()` en `FuncionService`, calcula el rango `[inicio, inicio+duración)`.
5. **Función debe tener película y sala existentes** — validación en servicio antes de crear.

## Notas técnicas

- El import de `sha1` usa `require()` en vez de `import` por compatibilidad con TypeScript.
- El tipo de columna `fechaHora` en `Funcion` es `timestamp` (no `datetime`, exclusivo de MySQL/SQLite).
- `synchronize: true` crea y actualiza las tablas automáticamente al iniciar. No usar en producción.
- Los pósters se sirven estáticamente en `/uploads/nombre-archivo.jpg`.
# Panel Admin - Parque Industrial de Catamarca

Sistema de administración centralizado para la gestión del Portal del Parque Industrial de Catamarca. Permite al Ministerio gestionar empresas, usuarios, noticias y servicios desde un dashboard unificado.

## 📋 Características Principales

### Seguridad y Acceso
- ✅ Autenticación JWT con rol de administrador
- ✅ Middleware de autorización basado en roles
- ✅ Registro de auditoría completo de todas las acciones
- ✅ Rate limiting y protección CORS

### Gestión de Empresas
- ✅ CRUD completo de empresas
- ✅ Filtros avanzados (rubro, ubicación, exporta/importa)
- ✅ Integración con PostGIS para ubicación geográfica
- ✅ Validación y aprobación de empresas
- ✅ Visualización de datos clave (dotación, consumo energético/agua)

### Gestión de Usuarios
- ✅ CRUD de usuarios
- ✅ Asignación de roles (admin, empresa, visitante)
- ✅ Reset de contraseñas
- ✅ Control de permisos

### Gestión de Noticias/Proyectos
- ✅ Validación de publicaciones
- ✅ Estados: pendiente, publicada, archivada, rechazada
- ✅ CRUD de noticias institucionales

### Gestión de Servicios/Incentivos
- ✅ CRUD completo
- ✅ Control de disponibilidad
- ✅ Asignación a empresas

### Dashboard Administrativo
- ✅ Estadísticas en tiempo real
- ✅ Gráficos interactivos (Chart.js)
- ✅ Distribución por rubro/sector
- ✅ Métricas de empleados y consumo
- ✅ Alertas de solicitudes pendientes

## 🏗️ Arquitectura

### Backend
- **Framework**: Node.js + Express
- **Base de datos**: PostgreSQL + PostGIS
- **Autenticación**: JWT
- **Documentación API**: Swagger/OpenAPI
- **Logging**: Winston
- **Validación**: Joi

### Frontend
- **Framework**: React 18 + Vite
- **UI Library**: Material UI
- **Routing**: React Router v6
- **Charts**: Chart.js + react-chartjs-2
- **Maps**: Leaflet + react-leaflet
- **HTTP Client**: Axios

## 📦 Instalación

### Prerrequisitos
- Node.js >= 18.x
- PostgreSQL >= 14.x con extensión PostGIS
- npm o yarn

### Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Ejecutar migración de base de datos
psql -U postgres -d parque_industrial -f migrations/001_create_audit_log.sql

# Iniciar servidor de desarrollo
npm run dev

# El servidor estará disponible en http://localhost:5000
# Documentación API en http://localhost:5000/api-docs
```

### Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# La aplicación estará disponible en http://localhost:3000
```

## 🔧 Configuración

### Variables de Entorno - Backend

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=parque_industrial
DB_USER=postgres
DB_PASSWORD=tu_password

# JWT
JWT_SECRET=tu_secret_key_seguro
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Variables de Entorno - Frontend

Crear archivo `.env` en la carpeta `frontend`:

```env
VITE_API_URL=http://localhost:5000
```

## 📚 API Endpoints

### Dashboard
- `GET /admin/dashboard` - Estadísticas generales
- `GET /admin/dashboard/map` - Datos geográficos para mapa

### Empresas
- `GET /admin/empresas` - Listar empresas (con filtros)
- `GET /admin/empresas/:id` - Obtener empresa por ID
- `POST /admin/empresas` - Crear empresa
- `PUT /admin/empresas/:id` - Actualizar empresa
- `DELETE /admin/empresas/:id` - Eliminar empresa (soft delete)
- `PUT /admin/empresas/:id/validate` - Validar/aprobar empresa

### Usuarios
- `GET /admin/usuarios` - Listar usuarios
- `GET /admin/usuarios/:id` - Obtener usuario por ID
- `POST /admin/usuarios` - Crear usuario
- `PUT /admin/usuarios/:id` - Actualizar usuario
- `DELETE /admin/usuarios/:id` - Eliminar usuario
- `POST /admin/usuarios/:id/reset-password` - Resetear contraseña
- `PUT /admin/usuarios/:id/assign-role` - Asignar rol

### Noticias
- `GET /admin/noticias` - Listar noticias
- `GET /admin/noticias/:id` - Obtener noticia por ID
- `POST /admin/noticias` - Crear noticia institucional
- `PUT /admin/noticias/:id` - Actualizar noticia
- `DELETE /admin/noticias/:id` - Eliminar noticia
- `PUT /admin/noticias/:id/status` - Cambiar estado

### Servicios
- `GET /admin/servicios` - Listar servicios
- `GET /admin/servicios/:id` - Obtener servicio por ID
- `POST /admin/servicios` - Crear servicio
- `PUT /admin/servicios/:id` - Actualizar servicio
- `DELETE /admin/servicios/:id` - Eliminar servicio
- `PUT /admin/servicios/:id/toggle` - Alternar disponibilidad

## 🔐 Autenticación

Todas las rutas del admin requieren:
1. Token JWT válido en el header `Authorization: Bearer <token>`
2. Usuario con rol `admin`

El token se obtiene del sistema de autenticación principal (ver carpeta `Sistema de Autenticación`).

## 📊 Base de Datos

### Tabla de Auditoría

```sql
CREATE TABLE audit_log (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES usuario(id),
  action VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id INTEGER,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 🧪 Testing

### Backend

```bash
cd backend
npm test
```

### Endpoints de Prueba

Usar Swagger UI en `http://localhost:5000/api-docs` para probar todos los endpoints interactivamente.

## 🚀 Despliegue

### Backend

```bash
cd backend
npm run build
NODE_ENV=production npm start
```

### Frontend

```bash
cd frontend
npm run build
# Los archivos estáticos estarán en dist/
```

## 📝 Estructura del Proyecto

```
Panel Admin/
├── backend/
│   ├── config/          # Configuración (DB, Swagger, Logger)
│   ├── controllers/     # Controladores de rutas
│   ├── services/        # Lógica de negocio
│   ├── middlewares/     # Middlewares (auth, audit, errors)
│   ├── routes/          # Definición de rutas
│   ├── migrations/      # Migraciones de BD
│   └── server.js        # Punto de entrada
└── frontend/
    ├── src/
    │   ├── components/  # Componentes reutilizables
    │   ├── pages/       # Páginas principales
    │   ├── services/    # API client
    │   ├── context/     # Context providers
    │   └── App.jsx      # Componente principal
    └── public/          # Archivos estáticos
```

## 🔍 Logs y Auditoría

Los logs se almacenan en:
- `backend/logs/combined.log` - Todos los logs
- `backend/logs/error.log` - Solo errores

La tabla `audit_log` registra:
- Todas las operaciones CREATE, UPDATE, DELETE
- Usuario que realizó la acción
- Cambios realizados (before/after)
- IP y user agent

## 🛠️ Desarrollo

### Agregar Nuevo Endpoint

1. Crear servicio en `backend/services/`
2. Crear controlador en `backend/controllers/`
3. Agregar ruta en `backend/routes/adminRoutes.js`
4. Documentar con Swagger JSDoc
5. Agregar método en `frontend/src/services/api.js`

### Agregar Nueva Página

1. Crear componente en `frontend/src/pages/`
2. Agregar ruta en `frontend/src/App.jsx`
3. Agregar ítem al menú en `frontend/src/components/layout/AdminLayout.jsx`

## 📄 Licencia

Ministerio de Catamarca - Uso Interno

## 👥 Soporte

Para soporte técnico, contactar al equipo de desarrollo del Parque Industrial de Catamarca.

---

**Nota**: Este sistema debe integrarse con el módulo de autenticación existente (`Sistema de Autenticación`) para el login de usuarios administradores.

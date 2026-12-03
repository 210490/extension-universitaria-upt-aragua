# Sistema Integral de Extensión Universitaria y Vinculación Social

Aplicación web institucional de la **Universidad Politécnica Territorial de Aragua "Federico Brito Figueroa"** para la gestión del Departamento de Extensión Universitaria y Vinculación Social: oferta de cursos, talleres, cultura, deportes y unidades acreditables; inscripciones en línea; control de pagos; planillas oficiales en PDF con validación por QR; programas de emprendimiento, proyectos socio-comunitarios, protocolo y seguimiento al graduado; galería, noticias y reportes.

---

## 1. Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| Framework | Next.js 14 (App Router) + React 18 + TypeScript |
| Estilos | Tailwind CSS 3 con sistema de diseño institucional |
| Animaciones | Framer Motion + reveals on scroll + contadores |
| 3D | Three.js + React Three Fiber + Drei (hero interactivo) |
| Base de datos | PostgreSQL + Prisma ORM 5 |
| Autenticación | JWT firmado con `jose` en cookie httpOnly + `bcryptjs` |
| PDF | `pdf-lib` + `qrcode` (planillas y reportes) |
| Validación | Zod |
| Iconografía | Lucide React |

### Modo demostración sin base de datos

El proyecto incluye un **almacén JSON local** (`.data/db.json`) que implementa el subconjunto de Prisma usado por la aplicación. Si `DEMO_MODE=true` o `DATABASE_URL` está vacío, todo funciona sin instalar PostgreSQL. Los datos semilla se generan automáticamente en el primer acceso.

Para usar PostgreSQL real: configure `DATABASE_URL`, ponga `DEMO_MODE=false`, aplique el esquema y ejecute el seed.

---

## 2. Requisitos

- Node.js 20 o superior
- npm 10 o superior
- PostgreSQL 14+ (solo para el modo producción)

---

## 3. Instalación rápida (modo demostración)

```bash
# 1. Instalar dependencias
npm install

# 2. Crear el archivo de variables de entorno
#    Windows
copy .env.example .env
#    Linux / macOS
cp .env.example .env

# 3. Iniciar en desarrollo
npm run dev
```

Abra <http://localhost:3000>.

> En Windows, si `npm install` falla al generar el cliente Prisma, ejecute `npm run prisma:generate`.

### Credenciales de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@uptaragua.edu.ve` | `UptAragua2026*` |
| Profesor | `profesor@uptaragua.edu.ve` | `UptAragua2026*` |
| Estudiante | `estudiante@uptaragua.edu.ve` | `UptAragua2026*` |

También puede registrarse como nuevo participante desde `/registro`.

Para reiniciar la base de demostración:

```bash
npm run demo:reset
```

---

## 4. Variables de entorno

Archivo `.env`:

```env
# PostgreSQL (opcional en modo demostración)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/extension_upt?schema=public"

# true = usa .data/db.json; false = usa PostgreSQL
DEMO_MODE=false

# Secreto para firmar los JWT (mínimo 32 caracteres en producción)
JWT_SECRET="reemplace-por-un-secreto-aleatorio-de-32-o-mas-caracteres"

# URL pública usada en los enlaces y códigos QR de validación
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `DATABASE_URL` | Solo en producción | Cadena de conexión PostgreSQL |
| `DEMO_MODE` | No | `true` fuerza el almacén JSON local |
| `JWT_SECRET` | Recomendada | Firma de sesiones; use un valor aleatorio largo |
| `NEXT_PUBLIC_SITE_URL` | Sí en producción | Dominio público para los QR de validación |

---

## 5. Base de datos PostgreSQL

### Opción A — Script SQL listo para importar

`database.sql` contiene el esquema completo (enums, tablas, índices y claves foráneas) más los datos semilla.

```bash
# Crear la base de datos
createdb extension_upt

# Importar esquema + datos
psql -U postgres -d extension_upt -f database.sql
```

Luego en `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/extension_upt?schema=public"
DEMO_MODE=false
```

### Opción B — Migraciones de Prisma

```bash
# Aplicar el esquema (desarrollo)
npm run prisma:migrate

# O sincronizar sin crear migración
npm run db:push

# Cargar datos semilla
npm run db:seed
```

### Comandos útiles

| Comando | Acción |
| --- | --- |
| `npm run prisma:generate` | Regenera el cliente Prisma |
| `npm run prisma:migrate` | Crea y aplica una migración |
| `npm run prisma:deploy` | Aplica migraciones en producción |
| `npm run db:push` | Sincroniza el esquema sin migración |
| `npm run db:seed` | Ejecuta `prisma/seed.ts` |
| `npm run demo:reset` | Borra `.data/db.json` |

---

## 6. Ejecución en producción

```bash
npm run build
npm start
```

El servidor se inicia en <http://localhost:3000> (puede cambiarse con `PORT`).

Antes de compilar, verifique:

1. `DEMO_MODE=false` y `DATABASE_URL` válida.
2. `JWT_SECRET` con al menos 32 caracteres aleatorios.
3. `NEXT_PUBLIC_SITE_URL` con el dominio real (HTTPS) para que los QR apunten correctamente.
4. La carpeta `public/uploads/` con permisos de escritura (solo en servidor propio; en Vercel se usa Vercel Blob).

### Despliegue en Vercel

El sistema está desplegado en:

**https://extension-universitaria-upt-aragua.vercel.app**

Configuración usada en producción:

- **PostgreSQL (Neon)** mediante la integración de Vercel Marketplace (`DATABASE_URL` y `DATABASE_URL_UNPOOLED`).
- **Vercel Blob** para los archivos subidos: comprobantes e imágenes (`BLOB_READ_WRITE_TOKEN`).
- `DEMO_MODE=false`, `JWT_SECRET` aleatorio y `NEXT_PUBLIC_SITE_URL` con el dominio de producción.

Para aplicar el esquema y los datos en una base nueva:

```bash
npx prisma db push
npm run db:seed
```

---

## 7. Roles y permisos

### ADMIN
- CRUD completo de la oferta académica (cursos, talleres, cultura, deportes, acreditables).
- Validación o rechazo de comprobantes de pago.
- CRUD de usuarios y asignación de roles.
- Gestión de galería, noticias y períodos académicos.
- Revisión de programas: emprendimiento, proyectos, protocolo y graduados.
- Reportes descargables en CSV y PDF.

### PROFESOR
- Consulta de las actividades que tiene asignadas.
- Listado de estudiantes inscritos.
- Registro de asistencia (presente, ausente, justificado).
- Actualización de reseña, cronograma y datos de contacto de sus actividades.
- Edición de su perfil.

### ESTUDIANTE
- Registro e inicio de sesión.
- Inscripción a actividades con cupos disponibles.
- Consulta del estado de sus inscripciones.
- Carga de comprobante de pago (referencia, fecha, monto y archivo).
- Descarga de la planilla oficial en PDF con QR.
- Actualización de sus datos académicos.

---

## 8. Flujo de inscripción y pago

1. El participante elige una actividad en `/cursos` o en las páginas de proceso.
2. Completa el formulario con nombres, apellidos, cédula, teléfono, correo, PNF, trayecto, sección y campos específicos del área.
3. El sistema valida cupos, evita duplicados y genera un código de planilla `UPT-AAAA-XXXXXX`.
4. Si la actividad tiene costo, el estudiante consigna referencia bancaria, fecha, monto y comprobante.
5. El administrador verifica el pago desde el panel; la inscripción pasa a aprobada o rechazada.
6. El estudiante descarga su planilla PDF. El QR abre `/validar/[codigo]`, donde cualquier persona puede verificar autenticidad, estado y datos de la actividad.

Los archivos se almacenan en `public/uploads/` y se sirven desde `/uploads/...`.

---

## 9. Estructura del proyecto

```
.
├── prisma/
│   ├── schema.prisma          # Modelo de datos PostgreSQL
│   └── seed.ts                # Datos semilla para PostgreSQL
├── public/
│   ├── images/                # Logo, galería, OG y comprobante demo
│   └── uploads/               # Comprobantes y archivos subidos
├── scripts/
│   ├── make-assets.mjs        # Genera recursos SVG institucionales
│   ├── build-database-sql.ts  # Regenera database.sql
│   └── reset-demo.mjs         # Reinicia el modo demostración
├── src/
│   ├── app/
│   │   ├── page.tsx           # Inicio
│   │   ├── quienes-somos/     # Quiénes somos
│   │   ├── galeria/           # Galería masonry + lightbox
│   │   ├── contacto/          # Contacto y redes
│   │   ├── cursos/            # Catálogo y detalle de actividades
│   │   ├── procesos/[slug]/   # Cultura, deportes, acreditables, etc.
│   │   ├── noticias/[id]/     # Detalle de noticias
│   │   ├── validar/           # Validación de planillas por código/QR
│   │   ├── login/ registro/   # Autenticación
│   │   ├── dashboard/         # Paneles admin, profesor y estudiante
│   │   └── api/               # Rutas REST
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Hero3D.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── ProfesorDashboard.tsx
│   │   ├── EstudianteDashboard.tsx
│   │   ├── InscripcionModal.tsx
│   │   ├── ProgramaForm.tsx
│   │   └── ui/                # Modal, badges, empty states
│   ├── lib/
│   │   ├── db.ts              # Selección Prisma / demo
│   │   ├── demo-store.ts      # Almacén JSON compatible con Prisma
│   │   ├── repo.ts            # Repositorio de dominio
│   │   ├── auth.ts            # Sesión y cookies
│   │   ├── jwt.ts             # Firma y verificación JWT
│   │   ├── validators.ts      # Esquemas Zod
│   │   ├── pdf-planilla.ts    # Planilla oficial + QR
│   │   ├── pdf-reportes.ts    # Reportes PDF
│   │   ├── seed-data.ts       # Datos semilla compartidos
│   │   └── constants.ts       # Catálogos institucionales
│   ├── types/index.ts
│   └── middleware.ts          # Protección de /dashboard por rol
├── database.sql               # Esquema + datos para PostgreSQL
├── README.md
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

---

## 10. API principal

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/api/auth/login` | Inicio de sesión |
| POST | `/api/auth/register` | Registro de participante |
| POST | `/api/auth/logout` | Cierre de sesión |
| GET/PATCH | `/api/auth/me` | Sesión actual / actualizar perfil |
| GET/POST | `/api/actividades` | Listar / crear actividades |
| GET/PATCH/DELETE | `/api/actividades/[id]` | Detalle, edición y baja |
| GET/POST | `/api/inscripciones` | Listar / inscribirse |
| GET/DELETE | `/api/inscripciones/[id]` | Detalle / anular |
| POST | `/api/inscripciones/[id]/comprobante` | Subir comprobante de pago |
| GET | `/api/inscripciones/[id]/pdf` | Planilla PDF con QR |
| GET/POST | `/api/usuarios` | Usuarios (admin) |
| GET/PATCH/DELETE | `/api/usuarios/[id]` | Gestión de usuario |
| GET/POST | `/api/galeria`, `/api/noticias`, `/api/periodos` | Contenido institucional |
| POST | `/api/programas/emprendimiento` | Registro de emprendimiento |
| POST | `/api/programas/proyectos` | Registro de proyecto comunitario |
| POST | `/api/programas/protocolo` | Solicitud de protocolo |
| POST | `/api/programas/graduados` | Seguimiento al graduado |
| PATCH | `/api/programas/[tipo]/[id]` | Cambiar estado de un registro |
| GET | `/api/reportes?formato=csv\|pdf` | Reportes de inscripciones |
| POST | `/api/upload` | Carga de imágenes y comprobantes |

Todas las rutas protegidas validan la sesión y el rol. Los errores devuelven JSON con `{ error: string }`.

---

## 11. Despliegue

### Vercel + PostgreSQL administrado

1. Cree una base PostgreSQL (Neon, Supabase, RDS, etc.).
2. Importe `database.sql` o ejecute `npm run prisma:deploy && npm run db:seed`.
3. En Vercel configure:
   - `DATABASE_URL`
   - `DEMO_MODE=false`
   - `JWT_SECRET`
   - `NEXT_PUBLIC_SITE_URL=https://su-dominio.edu.ve`
4. Despliegue con el comando de build `npm run build`.
5. **Importante:** en entornos serverless el sistema de archivos es efímero. Para producción, sustituya las cargas locales de `public/uploads/` por un almacenamiento externo (S3, Cloudinary, Supabase Storage) o despliegue en un servidor con volumen persistente.

### Servidor propio (VPS / Docker)

```bash
npm ci
npm run build
npm run prisma:deploy
npm run db:seed
npm start
```

Use un proxy inverso (Nginx/Caddy) con HTTPS y respalde periódicamente la base de datos y `public/uploads/`.

---

## 12. Seguridad

- Contraseñas con hash bcrypt (10 rondas).
- Sesiones JWT httpOnly, `sameSite=lax`, expiración de 7 días.
- Middleware de protección por rol en `/dashboard/*`.
- Validación de todas las entradas con Zod en el servidor.
- Consultas parametrizadas mediante Prisma.
- Cabeceras `X-Frame-Options`, `X-Content-Type-Options` y `Referrer-Policy`.
- Límite de 8 MB y tipos permitidos en las cargas.

Cambie `JWT_SECRET` y las credenciales demo antes de publicar.

---

## 13. Solución de problemas

| Problema | Solución |
| --- | --- |
| `Can't reach database server` | Verifique `DATABASE_URL`, que PostgreSQL esté activo y `DEMO_MODE=false`. |
| `@prisma/client did not initialize` | Ejecute `npm run prisma:generate`. |
| Los cambios no aparecen | En demo, ejecute `npm run demo:reset`; en producción, revise la conexión. |
| El QR apunta a localhost | Ajuste `NEXT_PUBLIC_SITE_URL` y reconstruya. |
| Error al subir archivos | Confirme permisos de escritura en `public/uploads/`. |
| Tipografías o íconos no cargan | El proyecto usa la pila de fuentes del sistema; no requiere Google Fonts. |

---

## 14. Créditos

Desarrollado para el **Departamento de Extensión Universitaria y Vinculación Social** de la UPT Aragua "Federico Brito Figueroa".

- Docente responsable: **Edeblangel Vanegas**
- Contacto: `vinculacionsociointegral@gmail.com`
- Maracay, Estado Aragua, Venezuela

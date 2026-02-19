# Learnix

Marketplace de cursos estilo Udemy/Hotmart orientado a Argentina, construido con Next.js App Router.

## Stack

- Next.js 16 (compatible con requisito 14+)
- TypeScript
- TailwindCSS + shadcn/ui
- Zustand (fallback demo)
- Supabase integrado (Auth, DB, Storage)

## Scripts

- `npm run dev`: desarrollo
- `npm run build`: build producción
- `npm run lint`: lint

## Variables de entorno

Copiar `.env.example` a `.env.local`.

```bash
cp .env.example .env.local
```

Variables:

- `NEXT_PUBLIC_DEMO_MODE=true`: usa store local mock end-to-end.
- `NEXT_PUBLIC_SUPABASE_URL`: URL del proyecto Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: anon key de Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: service key (solo server/admin).

## Modo demo (paso 1)

Por defecto corre en modo demo (`NEXT_PUBLIC_DEMO_MODE=true`) con datos seed locales.

Credenciales demo:

- Admin: `admin@learnix.ar` / `admin123`
- Docente: `sofia@learnix.ar` / `teacher123`
- Alumno: `lucia@learnix.ar` / `student123`

Funcionalidades incluidas en demo:

- Roles: alumno/docente/admin
- Registro/login email+password
- Home comercial con banners editables
- Catálogo con búsqueda y filtros
- Detalle de curso con preview, cupón y compra demo
- Mis cursos + progreso por lección
- Aprender por curso (video/pdf/text + descarga)
- Panel docente (crear/editar cursos, estados, métricas demo)
- Admin (banners CRUD, moderación cursos, usuarios)
- Reseñas (habilitadas al completar curso)
- Middleware de guard por rol

## Rutas

- `/`
- `/cursos`
- `/curso/[id]`
- `/mis-cursos`
- `/aprender/[courseId]`
- `/panel-docente`
- `/panel-docente/cursos`
- `/panel-docente/cursos/nuevo`
- `/panel-docente/cursos/[id]/editar`
- `/admin`
- `/admin/banners`
- `/admin/cursos`
- `/admin/usuarios`
- `/auth/login`
- `/auth/register`
- `/perfil`

## Supabase

La integración activa de Supabase vive en:

- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `supabase/migrations/001_init.sql`

### Setup paso a paso

1. Crear proyecto en Supabase.
2. Cargar variables en `.env.local`.
3. Ejecutar SQL de `supabase/migrations/001_init.sql` en SQL Editor.
4. Verificar buckets de Storage:
   - `thumbnails` (público)
   - `course-pdfs` (privado para inscriptos/docente/admin vía policies)
5. Setear `NEXT_PUBLIC_DEMO_MODE=false` para usar Auth/DB/Storage reales.
6. En panel docente:
   - Nuevo/editar curso: upload de thumbnail.
   - Editar curso: CRUD de módulos y lecciones `video/pdf/text` (PDF sube a Storage y guarda `file_path`).

## Deploy en Vercel

El proyecto está listo para deploy:

1. Importar repo en Vercel.
2. Configurar variables de entorno.
3. Build command: `npm run build`.

## Estructura de datos cubierta

- `users`
- `teacher_profiles`
- `courses`
- `modules`
- `lessons`
- `enrollments`
- `lesson_progress`
- `reviews`
- `banners`
- `reports`


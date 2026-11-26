# Configuración de Base de Datos y Seguridad — Exploradores de los Mecanismos

La plataforma educativa del **Colegio CASD José Prudencio Padilla** admite dos modos de operación con base de datos compartida y control de acceso basado en roles (**Estudiante** y **Docente**):

---

## Modo 1: Servidor Express Integrado (Activo por defecto en Desarrollo / Node)

Cuando ejecutas `npm run dev` o `npm start`, el servidor `server.ts` expone las rutas `/api/*` y persiste automáticamente toda la información académica, evaluaciones, progreso del videojuego **Mechanic Valley** y auditoría docente en `data/casd_database.json`:

- **Contraseñas seguras**: Todas las contraseñas (estudiantes y docente) se almacenan usando hash criptográfico **`crypto.scrypt`** con salt aleatorio por usuario (nunca en texto plano).
- **Sesiones verificadas en servidor**: Se utilizan tokens firmados HMAC-SHA256 (`Authorization: Bearer`) guardados únicamente en memoria de la aplicación React (no en `localStorage`).
- **Control de acceso en servidor**: Todas las rutas `/api/teacher/*` verifican en el servidor que el token pertenezca a un usuario con rol `teacher`, devolviendo `403 Forbidden` si un estudiante intenta acceder.
- **Primer ingreso del Docente**:
  - Puedes definir `TEACHER_USERNAME` y `TEACHER_ACCESS_CODE` en las variables de entorno / secretos del servidor.
  - Si dichas variables no están configuradas y aún no existe un docente registrado, la pantalla de ingreso docente muestra el formulario de **Configuración inicial del docente** para crear la primera cuenta administrativa de forma segura.

---

## Modo 2: Supabase (Recomendado para Despliegue en GitHub + Vercel)

Si deseas desplegar el proyecto en **Vercel** con **Supabase** como base de datos compartida en la nube:

1. **Crear proyecto en Supabase**: Ingresa a [supabase.com](https://supabase.com) y crea un nuevo proyecto.
2. **Ejecutar el esquema SQL y políticas RLS**:
   - Abre **SQL Editor** en Supabase.
   - Copia y ejecuta el contenido completo del archivo `supabase/schema.sql`.
   - Esto crea las tablas: `profiles`, `student_progress`, `evaluation_results`, `game_progress`, `game_activity_results` y `admin_audit_logs`, junto con el trigger `prevent_role_escalation` y las políticas **Row Level Security (RLS)**.
3. **Configurar Autenticación en Supabase**:
   - En **Authentication -> Providers -> Email**, asegúrate de habilitar el inicio de sesión con correo y contraseña (desactiva la confirmación obligatoria de correo si los estudiantes ingresan con código institucional).
4. **Crear el primer usuario Docente en Supabase**:
   - Registra el usuario del docente en **Authentication -> Users** (por ejemplo `docente@casd.edu.co`).
   - En **SQL Editor**, asigna su perfil administrativo:
     ```sql
     insert into public.profiles (id, role, full_name, grade, student_group, account_status)
     values ('UUID-DEL-DOCENTE', 'teacher', 'Docente Tecnología e Informática', 'Docente', 'CASD', 'activo')
     on conflict (id) do update set role = 'teacher', account_status = 'activo';
     ```
5. **Variables de entorno en `.env` o Vercel**:
   ```env
   VITE_SUPABASE_URL="https://TU-PROYECTO.supabase.co"
   VITE_SUPABASE_ANON_KEY="TU_ANON_KEY_PUBLICA"
   ```
   *(Nunca expongas `SUPABASE_SERVICE_ROLE_KEY` con prefijo `VITE_`.)*

Cuando `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` están configuradas, la aplicación conecta directamente con Supabase Auth y aplica automáticamente las políticas RLS en PostgreSQL.

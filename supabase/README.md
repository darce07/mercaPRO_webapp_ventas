# Supabase Roles + RLS

1. Abre `SQL Editor` en Supabase.
2. Ejecuta el script [roles_and_rls.sql](./roles_and_rls.sql).
3. Agrega tus correos admin en whitelist:
```sql
insert into public.admin_whitelist (email)
values
  ('tu-correo@dominio.com'),
  ('socio@dominio.com')
on conflict (email) do nothing;
```
4. Define estas variables en tu `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Reinicia `npm run dev`.

Con esto:
- cada usuario nuevo crea su `profile` con rol `USER`,
- si su correo esta en `admin_whitelist`, su rol se sincroniza a `ADMIN` en login,
- `/admin/*` queda protegido por sesion y rol `ADMIN` (middleware + validacion server),
- los accesos de escritura quedan restringidos por RLS a administradores.

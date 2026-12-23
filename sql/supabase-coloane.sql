-- Lada cu discografii · Coloanele din profiluri care nu trebuie citite de oricine (23 decembrie 2026)
-- Rulează DUPĂ ce versiunea nouă a site-ului e live (are nevoie de app.js cu „my_profile”) și după toate celelalte fișiere SQL.
-- Supabase -> SQL Editor -> New query -> lipește tot -> Run. Se poate rula din nou. Nu șterge și nu modifică date.
--
-- Până acum, tabelul profiles se putea citi direct cu toate coloanele: și „privacy” (ce a ales fiecare să ascundă), și „banned”.
-- De acum, direct se citesc doar cele 6 coloane din listele de profiluri. Restul trece prin profile_view, care ține cont de setări.
-- O coloană nouă care trebuie citită direct din site are nevoie de: grant select (coloana) on public.profiles to anon, authenticated;

begin;

-- 1) Profilul meu, întreg, doar pentru mine
create or replace function public.my_profile() returns setof public.profiles
language sql stable security definer set search_path = public as $$
  select * from public.profiles where id = (select auth.uid());
$$;
revoke execute on function public.my_profile() from public, anon;
grant execute on function public.my_profile() to authenticated;

-- 2) „Sunt suspendat?”, pentru regulile de mai jos (spune doar despre mine)
create or replace function public.sunt_suspendat() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and banned);
$$;
revoke execute on function public.sunt_suspendat() from public, anon;
grant execute on function public.sunt_suspendat() to authenticated;

-- 3) Conturile suspendate nu se mai văd direct în tabel nici pentru admin (el le vede pe pagina profilului, prin profile_view)
drop policy if exists "profil: îl vede oricine (fără ban)" on public.profiles;
create policy "profil: îl vede oricine (fără ban)" on public.profiles for select to anon, authenticated
  using (not banned or id = (select auth.uid()));

-- 4) Aceleași reguli ca înainte, fără să citească direct coloana „banned”
drop policy if exists "prieteni: trimit cereri" on public.friendships;
create policy "prieteni: trimit cereri" on public.friendships for insert to authenticated
  with check (requester = (select auth.uid()) and status = 'pending'
    and exists (select 1 from public.profiles where id = addressee) -- cele suspendate nu se văd (regula de la 3)
    and exists (select 1 from public.profiles where id = (select auth.uid()))
    and not public.sunt_suspendat()
    and public.my_pending_out() < 50);
drop policy if exists "avatar: urc doar în folderul meu"        on storage.objects;
drop policy if exists "avatar: înlocuiesc doar în folderul meu" on storage.objects;
create policy "avatar: urc doar în folderul meu" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar' and not public.sunt_suspendat());
create policy "avatar: înlocuiesc doar în folderul meu" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar')
  with check (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar' and not public.sunt_suspendat());

-- 5) Citirea directă, doar pe coloanele din liste
revoke select on public.profiles from anon, authenticated;
grant select (id, username, display_name, avatar_url, tags, created_at) on public.profiles to anon, authenticated;

commit;

-- Verificare: „reguli_ramase” trebuie să fie 0, iar „coloane” să fie avatar_url, created_at, display_name, id, tags, username
select
  (select count(*) from pg_policies where not (schemaname = 'public' and tablename = 'profiles')
     and coalesce(qual, '') || coalesce(with_check, '') like '%banned%') as reguli_ramase,
  (select string_agg(distinct a.attname::text, ', ' order by a.attname::text) from pg_attribute a
    where a.attrelid = 'public.profiles'::regclass and a.attnum > 0 and not a.attisdropped
      and has_column_privilege('anon', a.attrelid, a.attnum, 'select')) as coloane;

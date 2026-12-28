-- Lada cu discografii · Echipele de pe tema „spatiu” (3–5 mai): Cometa sau Nova
-- Rulează DUPĂ celelalte fișiere SQL. Supabase -> SQL Editor -> New query -> lipește tot -> Run. Se poate rula din nou.

-- Echipa e publică, ca username-ul și poza. Fiecare și-o schimbă doar pe a lui (regula „profil: îl modific doar pe al meu” există deja).
alter table public.profiles add column if not exists echipa text;
alter table public.profiles drop constraint if exists profiles_echipa_ok;
alter table public.profiles add constraint profiles_echipa_ok check (echipa is null or echipa in ('cometa', 'nova'));
grant update (echipa) on public.profiles to authenticated;
grant select (echipa) on public.profiles to anon, authenticated; -- coloanele se citesc direct doar dacă sunt trecute aici (supabase-coloane.sql)

-- Verificare: trebuie să apară un rând, echipa | text
select column_name, data_type from information_schema.columns
where table_schema = 'public' and table_name = 'profiles' and column_name = 'echipa';

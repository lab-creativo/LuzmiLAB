begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists luzmi;
revoke all on schema luzmi from public,anon,authenticated;
create table if not exists luzmi.store (id int primary key check(id=1), rev bigint not null default 0, body jsonb not null);
create table if not exists luzmi.passwords (uid text primary key, hash text not null);
create table if not exists luzmi.sessions (key text primary key, uid text, expires timestamptz not null);
create table if not exists luzmi.attempts (atime timestamptz default now());
create or replace function public.luzmi_api(action text, token text, payload jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog,luzmi,extensions as $$
declare
 b jsonb; r bigint; who text; hashval text; k text; pw text;
begin
 select rev,body into r,b from store where id=1 for update;
 if b is null then return '{"error":503}'; end if;
 delete from sessions where expires<=now();
 if action='login' then
   delete from attempts where atime<now()-interval '1 minute';
   if (select count(*) from attempts)>=15 then return '{"error":429}'; end if;
   select e.key,p.hash into who,hashval from jsonb_each(b->'u') e join passwords p on p.uid=e.key
     where e.value->>'login'=payload->>'login' and e.value->>'active'='true';
   pw:=payload->>'pw';
   if who is null or pw is null or octet_length(pw)>72 or crypt(pw,hashval) is distinct from hashval then
     insert into attempts default values;return '{"error":400}';
   end if;
   insert into sessions values(encode(digest(token,'sha256'),'hex'),who,now()+interval '12 hours');
   return '{"ok":true}';
 end if;
 select uid into who from sessions where key=encode(digest(token,'sha256'),'hex');
 if who is null or b->'u'->who->>'active' is distinct from 'true' then return '{"error":401}';end if;
 if action='logout' then delete from sessions where key=encode(digest(token,'sha256'),'hex');return '{"ok":true}';end if;
 if action='read' then return jsonb_build_object('me',who,'rev',r,'data',b);end if;
 if action='commit' and (payload->>'rev')::bigint=r and who=payload->>'me' then
   if who<>'0' and (payload->'data'->'u' is distinct from b->'u' or payload->'data'->'zones' is distinct from b->'zones' or payload->'data'->'p' is distinct from b->'p') then return '{"error":403}';end if;
   if payload?'user' then
     if who<>'0' then return '{"error":403}';end if;
     k:=payload->>'user';pw:=payload->>'pw';
     if length(pw)>0 then
       if length(pw)<10 or octet_length(pw)>72 then return '{"error":422}';end if;
       insert into passwords values(k,crypt(pw,gen_salt('bf',11))) on conflict(uid) do update set hash=excluded.hash;
     end if;
     if length(pw)>0 or payload->'data'->'u'->k->>'active'='false' then
       delete from sessions where uid=k and key<>encode(digest(token,'sha256'),'hex');
     end if;
   end if;
   update store set body=payload->'data',rev=rev+1 where id=1;
   return '{"ok":true}';
 end if;
 return '{"error":409}';
end $$;
revoke all on function public.luzmi_api(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.luzmi_api(text,text,jsonb) to service_role;
commit;

-- The credential is provisioned separately. It is never included in this repo.
create schema story_private;
revoke all on schema story_private from public, anon, authenticated;
grant usage on schema story_private to anon;

create table story_private.writer (
  singleton boolean primary key default true check (singleton),
  digest bytea not null check (octet_length(digest) = 32)
);
alter table story_private.writer enable row level security;
revoke all on story_private.writer from public, anon, authenticated;
create policy writer_server_only on story_private.writer for all to postgres using (true) with check (true);

create table public.story_reply (
  singleton boolean primary key default true check (singleton),
  body text not null check (char_length(body) between 1 and 5000 and body ~ '[^[:space:]]'),
  revision uuid not null default gen_random_uuid()
);
alter table public.story_reply enable row level security;
revoke all on public.story_reply from public, anon, authenticated;
grant select on public.story_reply to anon;
create policy story_read on public.story_reply for select to anon using (true);

-- Only the private routine can verify the capability and change the singleton.
create function story_private.write_reply(access_code text, content text, expected uuid)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null or access_code is null or length(access_code) <> 24
     or not exists (select from story_private.writer where digest =
       pg_catalog.sha256(pg_catalog.convert_to(access_code,'UTF8'))) then
    raise exception 'invalid_code' using errcode='42501';
  end if;
  if content is not null and (char_length(content) not between 1 and 5000 or content !~ '[^[:space:]]') then
    raise exception 'invalid_text' using errcode='22023';
  end if;
  if content is null then
    delete from public.story_reply where revision = expected;
  elsif expected is null then
    insert into public.story_reply (body) values(content) on conflict do nothing;
  else
    update public.story_reply set body=content, revision=gen_random_uuid() where revision=expected;
  end if;
  if not found then raise exception 'reply_changed' using errcode='40001'; end if;
  return 'ok';
end;
$$;
revoke all on function story_private.write_reply(text,text,uuid) from public, anon, authenticated;
grant execute on function story_private.write_reply(text,text,uuid) to anon;
create function public.publish_story_reply(access_code text,content text,expected uuid)
returns text language sql security invoker set search_path = '' as $$
  select story_private.write_reply(access_code,content,expected);
$$;
revoke all on function public.publish_story_reply(text,text,uuid) from public, anon, authenticated;
grant execute on function public.publish_story_reply(text,text,uuid) to anon;
notify pgrst,'reload schema';

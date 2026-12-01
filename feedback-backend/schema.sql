create table public.game_feedback (
  id uuid primary key,
  submitted_at timestamptz not null default now(),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 6600),
  source_bucket text not null check (length(source_bucket) = 64),
  resolved_at timestamptz
);

alter table public.game_feedback enable row level security;
revoke all on table public.game_feedback from public, anon, authenticated;
grant select, insert on table public.game_feedback to service_role;

create index game_feedback_pending on public.game_feedback (submitted_at) where resolved_at is null;
create index game_feedback_window on public.game_feedback (submitted_at desc);
create index game_feedback_source_window on public.game_feedback (source_bucket, submitted_at desc);

create function public.store_game_feedback(entries jsonb, source text)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  wanted integer;
  existing integer;
begin
  if jsonb_typeof(entries) is distinct from 'array' or source !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid submission' using errcode = '22023';
  end if;
  wanted := jsonb_array_length(entries);
  if wanted < 1 or wanted > 40 then
    raise exception 'Invalid batch size' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(61094273);
  select count(*) into existing
    from jsonb_array_elements(entries) as t(item)
    where exists (
      select 1 from public.game_feedback f where f.id = (t.item->>'id')::uuid
    );
  if wanted = existing then return wanted; end if;
  if (select count(*) from public.game_feedback where submitted_at >= now() - interval '1 day') + wanted - existing > 2200
     or (select count(*) from public.game_feedback where source_bucket = source and submitted_at >= now() - interval '1 hour') + wanted - existing > 200 then
    raise exception 'Submission limit reached' using errcode = '54000';
  end if;

  insert into public.game_feedback (id, payload, source_bucket)
  select (t.item->>'id')::uuid, t.item-'id', source
    from jsonb_array_elements(entries) as t(item)
  on conflict (id) do nothing;
  return wanted;
end;
$$;

revoke all on function public.store_game_feedback(jsonb, text) from public, anon, authenticated;
grant execute on function public.store_game_feedback(jsonb, text) to service_role;

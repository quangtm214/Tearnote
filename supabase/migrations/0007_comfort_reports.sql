-- Reports and author blocks for received Comforts (docs/db.md › comfort_reports).
-- Reason codes must match the CHECK below, report_comfort() and REASONS in app/src/app/comfort/[entryId].tsx.

create table comfort_reports (
  comfort_id  uuid not null references comforts(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason      text not null check (reason in ('worse', 'harmful', 'mismatch', 'personal', 'other')),
  created_at  timestamptz not null default now(),
  primary key (comfort_id, reporter_id)
);
create index comfort_reports_reporter_time on comfort_reports (reporter_id, created_at);

-- Who never gets this author's Comforts again. No policy: the reporter must never learn author_id.
create table comfort_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  author_id  uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, author_id)
);

alter table comfort_reports enable row level security;
alter table comfort_blocks enable row level security;

create function report_comfort(p_comfort_id uuid, p_reason text)
returns boolean
language plpgsql security definer set search_path = public, pg_temp as $fn$
declare
  v_author uuid;
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  if p_reason is null or p_reason not in ('worse', 'harmful', 'mismatch', 'personal', 'other') then
    raise exception 'unknown reason: %', p_reason;
  end if;
  -- Only a Comfort delivered to the caller can be reported.
  if not exists (select 1 from deliveries d where d.comfort_id = p_comfort_id and d.recipient_id = auth.uid()) then
    return false;
  end if;
  -- Stops one account from dragging many strangers' Comforts back to pending.
  if (select count(*) from comfort_reports r
       where r.reporter_id = auth.uid() and r.created_at > now() - interval '24 hours') >= 10 then
    raise exception 'report limit reached';
  end if;

  insert into comfort_reports (comfort_id, reporter_id, reason)
  values (p_comfort_id, auth.uid(), p_reason)
  on conflict do nothing;

  if p_reason <> 'mismatch' then
    select c.author_id into v_author from comforts c where c.id = p_comfort_id;
    insert into comfort_blocks (blocker_id, author_id)
    select auth.uid(), v_author where v_author is not null and v_author <> auth.uid()
    on conflict do nothing;
    -- Back to the admin queue. batch_moderate only touches rows whose mod_note is null (0005),
    -- so the nightly batch can never approve a reported Comfort again.
    update comforts
       set status = 'pending', mod_note = 'flag: reported ' || p_reason
     where id = p_comfort_id and status = 'approved';
  end if;
  return true;
end;
$fn$;

-- Same signature and body as 0003, plus one rule: never serve an author the caller has blocked.
create or replace function request_comfort(p_tags text[], p_lang lang)
returns table (comfort_id uuid, body text, translated boolean)
language sql security definer set search_path = public, pg_temp as $fn$
  with picked as (
    select c.id,
           coalesce(t.body, c.body) as body,
           t.comfort_id is not null as translated
    from comforts c
    left join comfort_translations t
      on t.comfort_id = c.id and t.lang = p_lang
    where c.status = 'approved'
      and c.author_id <> auth.uid()
      -- matching tag; otherwise fall back to 'unknown', unless the Entry has any joy tag (docs/tags.md)
      and (c.tags && p_tags
           or (not exists (select 1 from tags g where g.id = any(p_tags) and g.kind = 'joy')
               and 'unknown' = any(c.tags)))
      -- skip Comforts not yet available in the reader's language
      and (t.comfort_id is not null or c.source_lang = p_lang)
      and not exists (
        select 1 from deliveries d
        where d.comfort_id = c.id and d.recipient_id = auth.uid())
      -- authors the caller blocked by reporting one of their Comforts (report_comfort)
      and not exists (
        select 1 from comfort_blocks b
        where b.blocker_id = auth.uid() and b.author_id = c.author_id)
      -- max 3 Comforts received per 24h
      and (select count(*) from deliveries d2
           where d2.recipient_id = auth.uid()
             and d2.delivered_at > now() - interval '24 hours') < 3
    order by (c.tags && p_tags) desc, random()
    limit 1
  ), logged as (
    insert into deliveries (comfort_id, recipient_id)
    select id, auth.uid() from picked
    returning comfort_id
  )
  select id, body, translated from picked;
$fn$;

-- Supabase grants execute on new public functions to anon and authenticated by default.
-- Anonymous-auth users run as `authenticated`, so they can report too.
-- create or replace keeps the existing grants of request_comfort (0003).
revoke all on function report_comfort(uuid, text) from public, anon;
grant execute on function report_comfort(uuid, text) to authenticated;

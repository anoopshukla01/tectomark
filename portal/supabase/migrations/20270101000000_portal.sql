-- Tecto Mark client portal: schema, security rules, and the triggers that turn
-- real project events into progress, activity, notifications and messages.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- ───────────────────────── tables ─────────────────────────

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  website text check (website is null or website ~* '^https?://'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'client' check (role in ('admin','client')),
  client_id uuid references public.clients on delete set null,
  full_name text not null default '' check (char_length(full_name) <= 120),
  email text not null,
  phone text check (phone is null or phone ~ '^\+[1-9][0-9]{7,14}$'),
  is_active boolean not null default true,
  notify_email boolean not null default true,
  notify_whatsapp boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.profiles (client_id);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients on delete cascade,
  name text not null check (char_length(name) between 1 and 140),
  description text not null default '' check (char_length(description) <= 4000),
  category text not null check (category in ('website','web_app','ui_ux','social_media','marketing','seo','branding','creative')),
  status text not null default 'planning' check (status in ('planning','designing','development','internal_review','client_review','revision','completed')),
  start_date date not null,
  target_date date,
  manager_id uuid references public.profiles on delete set null,
  preview_url text check (preview_url is null or preview_url ~* '^https?://'),
  progress smallint not null default 0 check (progress between 0 and 100),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (target_date is null or target_date >= start_date)
);
create index on public.projects (client_id);
create index on public.projects (manager_id);
create index on public.projects (target_date) where archived_at is null;
comment on column public.projects.progress is 'Calculated from milestones and tasks. Any value written by hand is overwritten.';

create table public.project_members (
  project_id uuid not null references public.projects on delete cascade,
  profile_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, profile_id)
);
create index on public.project_members (profile_id);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  description text not null default '' check (char_length(description) <= 2000),
  due_date date,
  status text not null default 'upcoming' check (status in ('upcoming','in_progress','completed')),
  is_review boolean not null default false,
  position int not null default 0,
  completed_at timestamptz,
  reminded_for date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, project_id)
);
create index on public.milestones (project_id, position);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  milestone_id uuid not null,
  title text not null check (char_length(title) between 1 and 200),
  done boolean not null default false,
  done_at timestamptz,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (milestone_id, project_id) references public.milestones (id, project_id) on delete cascade
);
create index on public.tasks (milestone_id, position);
create index on public.tasks (project_id);

create table public.deliverables (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  milestone_id uuid,
  title text not null check (char_length(title) between 1 and 140),
  kind text not null check (kind in ('website','figma','image','file')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, project_id),
  foreign key (milestone_id, project_id) references public.milestones (id, project_id) on delete set null (milestone_id)
);
create index on public.deliverables (project_id);
create index on public.deliverables (milestone_id);

create table public.deliverable_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  deliverable_id uuid not null,
  version int not null default 0,
  url text check (url is null or url ~* '^https?://'),
  file jsonb,
  notes text not null default '' check (char_length(notes) <= 2000),
  created_by uuid references public.profiles on delete set null,
  approved_at timestamptz,
  approved_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now(),
  unique (deliverable_id, version),
  unique (id, project_id),
  check (url is not null or file is not null),
  foreign key (deliverable_id, project_id) references public.deliverables (id, project_id) on delete cascade
);
create index on public.deliverable_versions (project_id);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  version_id uuid,
  author_id uuid default auth.uid() references public.profiles on delete set null,
  kind text not null default 'comment' check (kind in ('comment','revision')),
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  attachments jsonb not null default '[]',
  status text not null default 'submitted' check (status in ('submitted','under_review','in_progress','resolved')),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, project_id),
  foreign key (version_id, project_id) references public.deliverable_versions (id, project_id) on delete set null (version_id)
);
create index on public.feedback (project_id, created_at desc);
create index on public.feedback (status) where status <> 'resolved';
create index on public.feedback (version_id);

create table public.feedback_comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  feedback_id uuid not null,
  author_id uuid default auth.uid() references public.profiles on delete set null,
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  attachments jsonb not null default '[]',
  created_at timestamptz not null default now(),
  foreign key (feedback_id, project_id) references public.feedback (id, project_id) on delete cascade
);
create index on public.feedback_comments (feedback_id, created_at);
create index on public.feedback_comments (project_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  author_id uuid default auth.uid() references public.profiles on delete set null,
  reply_to uuid,
  body text not null default '' check (char_length(body) <= 5000),
  attachments jsonb not null default '[]',
  created_at timestamptz not null default now(),
  unique (id, project_id),
  check (btrim(body) <> '' or jsonb_array_length(attachments) > 0),
  foreign key (reply_to, project_id) references public.messages (id, project_id) on delete set null (reply_to)
);
create index on public.messages (project_id, created_at);

create table public.message_reads (
  project_id uuid not null references public.projects on delete cascade,
  profile_id uuid not null references public.profiles on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (project_id, profile_id)
);
create index on public.message_reads (profile_id);

create table public.scheduled_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  milestone_id uuid,
  scheduled_for date not null,
  title text not null check (char_length(title) between 1 and 200),
  body text not null default '' check (char_length(body) <= 8000),
  status text not null default 'scheduled' check (status in ('scheduled','published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'scheduled' or btrim(body) <> ''),
  foreign key (milestone_id, project_id) references public.milestones (id, project_id) on delete set null (milestone_id)
);
create index on public.scheduled_updates (project_id, status, scheduled_for);
comment on column public.scheduled_updates.milestone_id is 'When set, a scheduled update follows this milestone''s due date.';

create table public.update_views (
  update_id uuid not null references public.scheduled_updates on delete cascade,
  profile_id uuid not null references public.profiles on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (update_id, profile_id)
);
create index on public.update_views (profile_id);

create table public.project_activities (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  actor_id uuid references public.profiles on delete set null,
  type text not null,
  summary text not null,
  created_at timestamptz not null default clock_timestamp()
);
create index on public.project_activities (project_id, created_at desc);
create index on public.project_activities (created_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles on delete cascade,
  project_id uuid references public.projects on delete cascade,
  type text not null,
  title text not null,
  body text not null default '',
  href text not null,
  read_at timestamptz,
  created_at timestamptz not null default clock_timestamp()
);
create index on public.notifications (profile_id, created_at desc);
create index on public.notifications (profile_id) where read_at is null;
create index on public.notifications (project_id);

-- Team only. Never readable by clients.
create table public.internal_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects on delete cascade,
  client_id uuid references public.clients on delete cascade,
  author_id uuid default auth.uid() references public.profiles on delete set null,
  body text not null check (char_length(btrim(body)) between 1 and 8000),
  created_at timestamptz not null default now(),
  check (num_nonnulls(project_id, client_id) = 1)
);
create index on public.internal_notes (project_id);
create index on public.internal_notes (client_id);

-- Email and WhatsApp queue and delivery log. Team only.
create table public.outbound_messages (
  id uuid primary key default gen_random_uuid(),
  event text not null check (event in ('update_published','update_seen')),
  channel text not null check (channel in ('email','whatsapp')),
  update_id uuid not null references public.scheduled_updates on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  profile_id uuid not null references public.profiles on delete cascade,
  recipient text not null,
  vars jsonb not null,
  status text not null default 'queued' check (status in ('queued','sending','sent','failed','not_configured')),
  error text,
  attempts int not null default 0,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event, channel, update_id, profile_id)
);
create index on public.outbound_messages (status, created_at);
create index on public.outbound_messages (project_id);
create index on public.outbound_messages (profile_id);

create table public.app_settings (
  id boolean primary key default true check (id),
  published_email boolean not null default true,
  published_whatsapp boolean not null default true,
  seen_email boolean not null default false,
  seen_whatsapp boolean not null default true,
  published_text text not null default E'Hi {name}, there is a new update on {project}: {title}.\n\nSee it here: {link}' check (char_length(published_text) between 1 and 1000),
  seen_text text not null default E'Hi {name}, thanks for checking the latest update on {project}. If you want anything changed, reply here or leave feedback in your portal: {link}' check (char_length(seen_text) between 1 and 1000),
  updated_at timestamptz not null default now()
);
insert into public.app_settings default values;

-- ───────────────────────── helpers ─────────────────────────

create function private.today() returns date language sql stable set search_path = '' as
$$ select (now() at time zone 'Asia/Kolkata')::date $$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin' and is_active)
$$;

create function private.is_member(pid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.project_members m
    join public.profiles p on p.id = m.profile_id
    join public.projects j on j.id = m.project_id
    join public.clients c on c.id = j.client_id
    where m.project_id = pid and m.profile_id = (select auth.uid())
      and p.is_active and c.is_active and p.client_id = j.client_id
  )
$$;

create function private.can_access(pid uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select private.is_admin() or private.is_member(pid) $$;

-- Storage paths are "<project id>/…". Anything else is refused.
create function private.path_project(path text) returns uuid
language sql immutable set search_path = '' as $$
  select case when split_part(path, '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then split_part(path, '/', 1)::uuid end
$$;

create function private.touch() returns trigger language plpgsql set search_path = '' as
$$ begin new.updated_at := now(); return new; end $$;

do $$ declare t text; begin
  foreach t in array array['clients','profiles','projects','milestones','tasks','deliverables','feedback','scheduled_updates','outbound_messages','app_settings'] loop
    execute format('create trigger touch before update on public.%I for each row execute function private.touch()', t);
  end loop;
end $$;

-- A new login always starts as a client with no projects. Nothing the person
-- signing up controls is read, so nobody can make themselves an admin.
create function private.on_auth_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), left(coalesce(new.raw_user_meta_data->>'full_name', ''), 120))
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
create trigger portal_profile after insert or update of email on auth.users
for each row execute function private.on_auth_user();

-- Attachments must be files of the same project.
create function private.check_files() returns trigger language plpgsql set search_path = '' as $$
declare list jsonb; f jsonb;
begin
  if tg_table_name = 'deliverable_versions' then
    list := case when new.file is null then '[]'::jsonb else jsonb_build_array(new.file) end;
  else list := new.attachments; end if;
  if jsonb_typeof(list) <> 'array' or jsonb_array_length(list) > 10 then raise exception 'Attach up to 10 files'; end if;
  for f in select * from jsonb_array_elements(list) loop
    if private.path_project(f->>'path') is distinct from new.project_id or coalesce(f->>'name','') = '' then
      raise exception 'That file does not belong to this project';
    end if;
  end loop;
  return new;
end $$;
create trigger check_files before insert or update on public.feedback for each row execute function private.check_files();
create trigger check_files before insert or update on public.feedback_comments for each row execute function private.check_files();
create trigger check_files before insert or update on public.messages for each row execute function private.check_files();
create trigger check_files before insert or update on public.deliverable_versions for each row execute function private.check_files();

-- ───────────────────────── progress ─────────────────────────
-- Every milestone carries equal weight. A completed milestone counts in full;
-- an open one counts by the share of its tasks that are done.

create function private.calc_progress(pid uuid) returns smallint
language sql stable security definer set search_path = '' as $$
  select coalesce(round(avg(
    case when m.status = 'completed' then 100
         else coalesce((select 100.0 * count(*) filter (where t.done) / nullif(count(*), 0)
                        from public.tasks t where t.milestone_id = m.id), 0) end)), 0)::smallint
  from public.milestones m where m.project_id = pid
$$;

create function private.keep_progress() returns trigger
language plpgsql security definer set search_path = '' as
$$ begin new.progress := private.calc_progress(new.id); return new; end $$;
create trigger keep_progress before insert or update on public.projects for each row execute function private.keep_progress();

create function private.bump_progress() returns trigger
language plpgsql security definer set search_path = '' as $$
declare pid uuid := case when tg_op = 'DELETE' then old.project_id else new.project_id end;
begin
  update public.projects set progress = 0 where id = pid and progress is distinct from private.calc_progress(pid);
  return null;
end $$;
create trigger bump_progress after insert or update or delete on public.milestones for each row execute function private.bump_progress();
create trigger bump_progress after insert or update or delete on public.tasks for each row execute function private.bump_progress();

create function private.on_task() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.done and (tg_op = 'INSERT' or not old.done) then
    new.done_at := now();
    update public.milestones set status = 'in_progress' where id = new.milestone_id and status = 'upcoming';
  elsif not new.done then
    new.done_at := null;
    if tg_op = 'UPDATE' and old.done then
      update public.milestones set status = 'in_progress' where id = new.milestone_id and status = 'completed';
    end if;
  end if;
  return new;
end $$;
create trigger on_task before insert or update of done on public.tasks for each row execute function private.on_task();

create function private.stamp_milestone() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'completed' then new.completed_at := coalesce(new.completed_at, now()); else new.completed_at := null; end if;
  return new;
end $$;
create trigger stamp before insert or update on public.milestones for each row execute function private.stamp_milestone();

-- ───────────────────────── who can see a project ─────────────────────────

create function private.sync_members() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'projects' then
    if tg_op = 'UPDATE' then delete from public.project_members where project_id = new.id; end if;
    insert into public.project_members (project_id, profile_id)
      select new.id, p.id from public.profiles p where p.client_id = new.client_id and p.role = 'client'
      on conflict do nothing;
  else
    if tg_op = 'UPDATE' then delete from public.project_members where profile_id = new.id; end if;
    if new.role = 'client' and new.client_id is not null then
      insert into public.project_members (project_id, profile_id)
        select j.id, new.id from public.projects j where j.client_id = new.client_id
        on conflict do nothing;
    end if;
  end if;
  return null;
end $$;
create trigger members_new after insert on public.projects for each row execute function private.sync_members();
create trigger members_move after update of client_id on public.projects for each row when (old.client_id is distinct from new.client_id) execute function private.sync_members();
create trigger members_new after insert on public.profiles for each row execute function private.sync_members();
create trigger members_move after update of client_id, role on public.profiles for each row
  when (old.client_id is distinct from new.client_id or old.role is distinct from new.role) execute function private.sync_members();

-- Access can only be given to people who belong to the project's client.
create function private.check_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles p join public.projects j on j.client_id = p.client_id
                 where p.id = new.profile_id and j.id = new.project_id and p.role = 'client') then
    raise exception 'This person does not belong to the project''s client';
  end if;
  return new;
end $$;
create trigger check_member before insert or update on public.project_members for each row execute function private.check_member();

-- ───────────────────────── activity and notifications ─────────────────────────

create function private.log(pid uuid, kind text, txt text) returns void
language sql security definer set search_path = '' as $$
  insert into public.project_activities (project_id, actor_id, type, summary)
  values (pid, (select id from public.profiles where id = auth.uid()), kind, txt)
$$;

create function private.notify(pid uuid, audience text, kind text, head text, txt text, tab text) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (profile_id, project_id, type, title, body, href)
  select p.id, pid, kind, head, left(txt, 200), case when p.role = 'admin' then '/admin' else '' end || '/projects/' || pid || tab
  from public.profiles p
  where p.is_active and p.id is distinct from auth.uid()
    and case when audience = 'admin' then p.role = 'admin'
        else p.role = 'client' and exists (select 1 from public.project_members m where m.project_id = pid and m.profile_id = p.id) end
$$;

create function private.nice(d date) returns text language sql immutable set search_path = '' as
$$ select to_char(d, 'FMDD FMMonth YYYY') $$;

create function private.status_name(s text) returns text language sql immutable set search_path = '' as
$$ select case s when 'internal_review' then 'Internal review' when 'client_review' then 'Client review'
     when 'under_review' then 'Under review' when 'in_progress' then 'In progress' else initcap(s) end $$;

create function private.on_project() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform private.log(new.id, 'project', 'Project created');
    return null;
  end if;
  if new.status is distinct from old.status then
    perform private.log(new.id, 'status', 'Project moved to ' || private.status_name(new.status));
    if new.status = 'client_review' then
      perform private.notify(new.id, 'client', 'review', new.name || ' is ready for your review', 'Take a look and tell us what you think.', '/deliverables');
    end if;
  end if;
  if new.target_date is distinct from old.target_date then
    perform private.log(new.id, 'schedule', case when new.target_date is null then 'Target completion date removed' else 'Target completion date set to ' || private.nice(new.target_date) end);
    perform private.notify(new.id, 'client', 'schedule', new.name || ': target date changed', case when new.target_date is null then 'We will confirm a new date.' else 'New target: ' || private.nice(new.target_date) end, '');
  end if;
  return null;
end $$;
create trigger on_project after insert or update on public.projects for each row execute function private.on_project();

create function private.on_milestone() returns trigger
language plpgsql security definer set search_path = '' as $$
declare pname text;
begin
  select name into pname from public.projects where id = new.project_id;
  if new.status = 'completed' and (tg_op = 'INSERT' or old.status <> 'completed') then
    update public.tasks set done = true where milestone_id = new.id and not done;
    perform private.log(new.project_id, 'milestone', new.title || ' completed');
    perform private.notify(new.project_id, 'client', 'milestone', new.title || ' is complete', pname, '/timeline');
  end if;
  if tg_op = 'UPDATE' and new.due_date is distinct from old.due_date then
    -- updates tied to this milestone move with it
    update public.scheduled_updates set scheduled_for = new.due_date
      where milestone_id = new.id and status = 'scheduled' and new.due_date is not null;
    perform private.log(new.project_id, 'schedule', case when new.due_date is null then new.title || ' has no date yet' else new.title || ' moved to ' || private.nice(new.due_date) end);
    perform private.notify(new.project_id, 'client', 'schedule', new.title || ': date changed', case when new.due_date is null then 'We will confirm a new date.' else 'Now planned for ' || private.nice(new.due_date) end, '/timeline');
  end if;
  return null;
end $$;
create trigger on_milestone after insert or update on public.milestones for each row execute function private.on_milestone();

create function private.number_version() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.deliverables where id = new.deliverable_id for update;
  select coalesce(max(version), 0) + 1 into new.version from public.deliverable_versions where deliverable_id = new.deliverable_id;
  return new;
end $$;
create trigger number_version before insert on public.deliverable_versions for each row execute function private.number_version();

create function private.on_version() returns trigger
language plpgsql security definer set search_path = '' as $$
declare d public.deliverables;
begin
  select * into d from public.deliverables where id = new.deliverable_id;
  if tg_op = 'INSERT' then
    perform private.log(new.project_id, 'deliverable', d.title || ' version ' || new.version || ' uploaded');
    perform private.notify(new.project_id, 'client', 'deliverable', d.title || ': version ' || new.version || ' is ready', new.notes, '/deliverables/' || d.id);
  elsif new.approved_at is not null and old.approved_at is null then
    perform private.log(new.project_id, 'approval', d.title || ' version ' || new.version || ' approved');
    perform private.notify(new.project_id, 'admin', 'approval', d.title || ' version ' || new.version || ' was approved', '', '/deliverables/' || d.id);
  end if;
  return null;
end $$;
create trigger on_version after insert or update on public.deliverable_versions for each row execute function private.on_version();

create function private.stamp_feedback() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'resolved' then new.resolved_at := coalesce(new.resolved_at, now()); else new.resolved_at := null; end if;
  return new;
end $$;
create trigger stamp before insert or update on public.feedback for each row execute function private.stamp_feedback();

create function private.on_feedback() returns trigger
language plpgsql security definer set search_path = '' as $$
declare pname text;
begin
  select name into pname from public.projects where id = new.project_id;
  if tg_op = 'INSERT' then
    perform private.log(new.project_id, 'feedback', case new.kind when 'revision' then 'Revision requested' else 'Feedback received' end);
    perform private.notify(new.project_id, 'admin', 'feedback', case new.kind when 'revision' then 'Revision requested on ' else 'New feedback on ' end || pname, new.body, '/feedback#' || new.id);
  elsif new.status is distinct from old.status then
    perform private.log(new.project_id, 'feedback', 'Feedback marked ' || lower(private.status_name(new.status)));
    perform private.notify(new.project_id, 'client', 'feedback', case new.status when 'resolved' then 'Your feedback is resolved' else 'Your feedback is now ' || lower(private.status_name(new.status)) end, new.body, '/feedback#' || new.id);
  end if;
  return null;
end $$;
create trigger on_feedback after insert or update on public.feedback for each row execute function private.on_feedback();

create function private.on_feedback_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare by_admin boolean;
begin
  select role = 'admin' into by_admin from public.profiles where id = new.author_id;
  perform private.notify(new.project_id, case when by_admin then 'client' else 'admin' end, 'feedback',
    case when by_admin then 'Tecto Mark replied to your feedback' else 'New reply on feedback' end, new.body, '/feedback#' || new.feedback_id);
  return null;
end $$;
create trigger on_feedback_comment after insert on public.feedback_comments for each row execute function private.on_feedback_comment();

-- ───────────────────────── scheduled updates ─────────────────────────

create function private.stamp_update() returns trigger
language plpgsql security definer set search_path = '' as $$
declare due date;
begin
  if new.status = 'published' then
    new.published_at := coalesce(new.published_at, now());
  else
    new.published_at := null;
    if new.milestone_id is not null then
      select due_date into due from public.milestones where id = new.milestone_id;
      new.scheduled_for := coalesce(due, new.scheduled_for);
    end if;
  end if;
  return new;
end $$;
create trigger stamp before insert or update on public.scheduled_updates for each row execute function private.stamp_update();

create function private.queue_messages(event_name text, u public.scheduled_updates, only_profile uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.app_settings;
begin
  select * into s from public.app_settings;
  insert into public.outbound_messages (event, channel, update_id, project_id, profile_id, recipient, vars)
  select event_name, c.channel, u.id, u.project_id, p.id, case c.channel when 'email' then p.email else p.phone end,
    jsonb_build_object('name', coalesce(nullif(split_part(p.full_name, ' ', 1), ''), 'there'), 'project', j.name, 'title', u.title)
  from public.project_members m
  join public.profiles p on p.id = m.profile_id
  join public.projects j on j.id = m.project_id
  join public.clients k on k.id = j.client_id
  cross join (values ('email'), ('whatsapp')) c(channel)
  where m.project_id = u.project_id and p.is_active and k.is_active and (only_profile is null or p.id = only_profile)
    and case c.channel when 'email' then p.notify_email else p.notify_whatsapp and p.phone is not null end
    and case event_name || ':' || c.channel
      when 'update_published:email' then s.published_email when 'update_published:whatsapp' then s.published_whatsapp
      when 'update_seen:email' then s.seen_email else s.seen_whatsapp end
  on conflict do nothing;
end $$;

create function private.on_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status <> 'published') then
    perform private.log(new.project_id, 'update', 'Progress update published: ' || new.title);
    perform private.notify(new.project_id, 'client', 'update', 'New update: ' || new.title, new.body, '#updates');
    perform private.queue_messages('update_published', new);
  elsif new.status = 'scheduled' and (tg_op = 'INSERT' or new.scheduled_for <> old.scheduled_for) then
    perform private.log(new.project_id, 'schedule', 'Next update planned for ' || private.nice(new.scheduled_for));
    if tg_op = 'UPDATE' then
      perform private.notify(new.project_id, 'client', 'schedule', 'Your next update moved to ' || private.nice(new.scheduled_for), new.title, '');
    end if;
  end if;
  return null;
end $$;
create trigger on_update after insert or update on public.scheduled_updates for each row execute function private.on_update();

-- The one source of "next update". An update the team scheduled comes first;
-- without one, the next dated milestone is used. Past dates never show.
create view public.project_next_update with (security_invoker = true) as
  select distinct on (project_id) project_id, scheduled_for, title, source
  from (
    select project_id, scheduled_for, title, 'update'::text as source, 0 as rank from public.scheduled_updates
      where status = 'scheduled' and scheduled_for >= private.today()
    union all
    select project_id, due_date, title, 'milestone', 1 from public.milestones
      where status <> 'completed' and due_date >= private.today()
  ) x order by project_id, rank, scheduled_for;

-- ───────────────────────── functions the app calls ─────────────────────────

-- Names only, so clients can see who wrote something without seeing phone numbers or emails.
create function public.people() returns table (id uuid, full_name text, role text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.full_name, p.role from public.profiles p
  where (select private.is_admin())
     or p.id = auth.uid()
     or exists (select 1 from public.profiles me where me.id = auth.uid() and me.is_active
                and (p.role = 'admin' or p.client_id = me.client_id))
$$;

create function public.unread_messages() returns table (project_id uuid, unread bigint)
language sql stable set search_path = '' as $$
  select m.project_id, count(*) from public.messages m
  left join public.message_reads r on r.project_id = m.project_id and r.profile_id = auth.uid()
  where m.author_id is distinct from auth.uid() and m.created_at > coalesce(r.last_read_at, '-infinity')
  group by m.project_id
$$;

create function public.mark_messages_read(pid uuid) returns void
language sql set search_path = '' as $$
  insert into public.message_reads (project_id, profile_id, last_read_at) values (pid, auth.uid(), now())
  on conflict (project_id, profile_id) do update set last_read_at = excluded.last_read_at
$$;

-- Called when a client opens an update. The first time queues the "thanks for looking" message.
create function public.mark_update_seen(uid uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u public.scheduled_updates; n int;
begin
  select * into u from public.scheduled_updates where id = uid and status = 'published';
  if u.id is null or not private.is_member(u.project_id) then return false; end if;
  insert into public.update_views (update_id, profile_id) values (u.id, auth.uid()) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then perform private.queue_messages('update_seen', u, auth.uid()); end if;
  return n = 1;
end $$;

create function public.approve_version(vid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare pid uuid;
begin
  select project_id into pid from public.deliverable_versions where id = vid;
  if pid is null or not private.is_member(pid) then raise exception 'Not allowed' using errcode = '42501'; end if;
  update public.deliverable_versions set approved_at = now(), approved_by = auth.uid() where id = vid and approved_at is null;
end $$;

-- Runs once a day: tells clients about reviews due within two days.
create function private.remind_reviews() returns void
language plpgsql security definer set search_path = '' as $$
declare m record;
begin
  for m in select x.*, j.name as project_name from public.milestones x join public.projects j on j.id = x.project_id
    where x.is_review and x.status <> 'completed' and j.archived_at is null
      and x.due_date between private.today() and private.today() + 2 and x.reminded_for is distinct from x.due_date loop
    perform private.notify(m.project_id, 'client', 'review', 'Coming up: ' || m.title, m.project_name || ', ' || private.nice(m.due_date), '/timeline');
    perform private.notify(m.project_id, 'admin', 'review', 'Review due ' || private.nice(m.due_date) || ': ' || m.title, m.project_name, '/plan');
    update public.milestones set reminded_for = due_date where id = m.id;
  end loop;
end $$;
create extension if not exists pg_cron;
select cron.schedule('portal-review-reminders', '30 3 * * *', 'select private.remind_reviews()'); -- 9:00 in India

-- ───────────────────────── row level security ─────────────────────────

do $$ declare t text; begin
  foreach t in array array['clients','profiles','projects','project_members','milestones','tasks','deliverables','deliverable_versions','feedback','feedback_comments','messages','message_reads','scheduled_updates','update_views','project_activities','notifications','internal_notes','outbound_messages','app_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
  -- the team manages these in full; clients only read their own projects
  foreach t in array array['milestones','tasks','deliverables','deliverable_versions','scheduled_updates'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "read own projects" on public.%I for select to authenticated using (private.can_access(project_id))', t);
    execute format('create policy "team adds" on public.%I for insert to authenticated with check ((select private.is_admin()))', t);
    execute format('create policy "team edits" on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    execute format('create policy "team deletes" on public.%I for delete to authenticated using ((select private.is_admin()))', t);
  end loop;
  foreach t in array array['internal_notes','outbound_messages','app_settings'] loop
    execute format('create policy "team only" on public.%I for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end $$;
grant select, insert, update, delete on public.internal_notes to authenticated;
grant select on public.outbound_messages to authenticated;
grant select, update on public.app_settings to authenticated;

grant select, insert, update, delete on public.clients, public.projects to authenticated;
create policy "read own" on public.clients for select to authenticated using ((select private.is_admin()) or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and p.client_id = clients.id));
create policy "team adds" on public.clients for insert to authenticated with check ((select private.is_admin()));
create policy "team edits" on public.clients for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "team deletes" on public.clients for delete to authenticated using ((select private.is_admin()));
create policy "read own projects" on public.projects for select to authenticated using (private.can_access(id));
create policy "team adds" on public.projects for insert to authenticated with check ((select private.is_admin()));
create policy "team edits" on public.projects for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "team deletes" on public.projects for delete to authenticated using ((select private.is_admin()));

-- People change only their own name, phone and message preferences. Role, client and
-- active state are changed by the server after it has checked for an admin.
grant select on public.profiles to authenticated;
grant update (full_name, phone, notify_email, notify_whatsapp) on public.profiles to authenticated;
create policy "read self or team" on public.profiles for select to authenticated using (id = (select auth.uid()) or (select private.is_admin()));
create policy "edit self" on public.profiles for update to authenticated using (id = (select auth.uid()) and is_active) with check (id = (select auth.uid()));

grant select, insert, delete on public.project_members to authenticated;
create policy "read own" on public.project_members for select to authenticated using (profile_id = (select auth.uid()) or (select private.is_admin()));
create policy "team adds" on public.project_members for insert to authenticated with check ((select private.is_admin()));
create policy "team removes" on public.project_members for delete to authenticated using ((select private.is_admin()));

grant select, insert, update on public.feedback to authenticated;
create policy "read own projects" on public.feedback for select to authenticated using (private.can_access(project_id));
create policy "write as yourself" on public.feedback for insert to authenticated with check (author_id = (select auth.uid()) and status = 'submitted' and private.can_access(project_id));
create policy "team edits" on public.feedback for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

grant select, insert on public.feedback_comments, public.messages to authenticated;
create policy "read own projects" on public.feedback_comments for select to authenticated using (private.can_access(project_id));
create policy "write as yourself" on public.feedback_comments for insert to authenticated with check (author_id = (select auth.uid()) and private.can_access(project_id));
create policy "read own projects" on public.messages for select to authenticated using (private.can_access(project_id));
create policy "write as yourself" on public.messages for insert to authenticated with check (author_id = (select auth.uid()) and private.can_access(project_id));

grant select, insert, update on public.message_reads to authenticated;
create policy "own" on public.message_reads for all to authenticated using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()) and private.can_access(project_id));

grant select on public.update_views, public.project_activities to authenticated;
create policy "read self or team" on public.update_views for select to authenticated using (profile_id = (select auth.uid()) or (select private.is_admin()));
create policy "read own projects" on public.project_activities for select to authenticated using (private.can_access(project_id));

grant select, update (read_at) on public.notifications to authenticated;
create policy "own" on public.notifications for select to authenticated using (profile_id = (select auth.uid()));
create policy "mark own" on public.notifications for update to authenticated using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));

grant select on public.project_next_update to authenticated, service_role;
revoke all on public.project_next_update from anon;

revoke execute on all functions in schema private from public, anon;
grant execute on function private.today(), private.is_admin(), private.is_member(uuid), private.can_access(uuid), private.path_project(text) to authenticated;
grant execute on all functions in schema private to service_role;
revoke execute on function public.people(), public.unread_messages(), public.mark_messages_read(uuid), public.mark_update_seen(uuid), public.approve_version(uuid) from public, anon;
grant execute on function public.people(), public.unread_messages(), public.mark_messages_read(uuid), public.mark_update_seen(uuid), public.approve_version(uuid) to authenticated;

-- ───────────────────────── files ─────────────────────────
-- Private bucket, 25 MB a file, no HTML or SVG. Path: <project>/… for the team,
-- <project>/u/<person>/… for clients.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('project-files', 'project-files', false, 26214400,
  array['image/png','image/jpeg','image/webp','image/gif','image/avif','application/pdf','video/mp4','video/quicktime','video/webm','application/zip','application/x-zip-compressed','text/plain','text/csv',
  'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/postscript','image/vnd.adobe.photoshop']);

create policy "portal read" on storage.objects for select to authenticated
  using (bucket_id = 'project-files' and private.can_access(private.path_project(name)));
create policy "portal upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'project-files' and ((select private.is_admin()) or (private.is_member(private.path_project(name)) and split_part(name, '/', 2) = 'u' and split_part(name, '/', 3) = (select auth.uid())::text)));
create policy "portal delete" on storage.objects for delete to authenticated
  using (bucket_id = 'project-files' and (select private.is_admin()));

-- ───────────────────────── live updates ─────────────────────────
alter publication supabase_realtime add table public.messages, public.notifications, public.project_activities, public.feedback_comments;

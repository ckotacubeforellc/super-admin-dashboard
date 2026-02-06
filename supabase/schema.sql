-- SUNCUBE AI - SUPER ADMIN BACKEND SCHEMA
-- IMMUTABLE GOVERNANCE & AUTHORITY RECORDS
-- PLATFORM: SUPABASE (POSTGRESQL)

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. ENUMS
create type user_role as enum ('customer', 'technician', 'super_admin');
create type alert_severity as enum ('WARNING', 'CRITICAL');
create type alert_status as enum ('PREDICTED', 'MONITORED', 'DISMISSED');
create type directive_status as enum ('PENDING', 'AUTHORIZED', 'REJECTED');

-- 3. TABLES

-- Governance Ledger: Append-only immutable record of sensitive authority actions
create table governance_ledger (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  actor_id uuid references auth.users(id),
  actor_role text not null,
  protocol_type text not null, -- e.g. EMERGENCY_HALT, TECH_OVERRIDE
  module text not null,        -- e.g. TICKET_COMMAND, GLOBAL_CONTROL
  target_entity text,          -- e.g. Node Zeta-4, Ticket T-1001
  metadata jsonb default '{}'::jsonb,
  hash text not null           -- SHA-256 or similar computed hash of the entry
);

-- Audit Logs: General system activity tracking
create table audit_logs (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb default '{}'::jsonb
);

-- AI Predictions: Source events from the predictive engine
create table ai_predictions (
  id uuid primary key default uuid_generate_v4(),
  target_id text not null,
  target_name text not null,
  type text not null,
  confidence numeric not null check (confidence >= 0 and confidence <= 1),
  forecast_window text not null,
  description text,
  severity alert_severity default 'WARNING',
  status alert_status default 'PREDICTED',
  created_at timestamptz default now() not null
);

-- AI Directives: Authorized approvals of predictions
create table ai_directives (
  id uuid primary key default uuid_generate_v4(),
  prediction_id uuid references ai_predictions(id),
  approved_by uuid references auth.users(id),
  status directive_status default 'PENDING',
  approved_at timestamptz,
  notes text
);

-- Tickets: Work orders managed by the command center
create table tickets (
  id uuid primary key default uuid_generate_v4(),
  customer_id text not null,
  customer_name text not null,
  subject text not null,
  status text not null,
  priority text not null,
  assigned_to uuid references auth.users(id),
  created_at timestamptz default now() not null,
  sla_deadline timestamptz,
  metadata jsonb default '{}'::jsonb
);

-- 4. ROW LEVEL SECURITY (RLS)

-- Governance Ledger Policies (IMMUTABLE)
alter table governance_ledger enable row level security;

create policy "Super admins can view governance ledger"
  on governance_ledger for select
  using ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' );

create policy "Super admins can insert governance records"
  on governance_ledger for insert
  with check ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' );

-- Update/Delete are explicitly forbidden by not creating policies for them.

-- Audit Logs Policies
alter table audit_logs enable row level security;

create policy "Super admins can view audit logs"
  on audit_logs for select
  using ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' );

create policy "System and admins can insert audit logs"
  on audit_logs for insert
  with check ( true ); -- Typically system-level, but role check can be added

-- AI Predictions Policies
alter table ai_predictions enable row level security;

create policy "Admins and technicians can view predictions"
  on ai_predictions for select
  using ( (auth.jwt() -> 'user_metadata' ->> 'role') in ('super_admin', 'technician') );

-- AI Directives Policies
alter table ai_directives enable row level security;

create policy "Only super admins can manage directives"
  on ai_directives for all
  using ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' );

-- 5. FUNCTIONS & TRIGGERS

-- Function to automatically log governance actions when a directive is authorized
create or replace function log_authorized_directive()
returns trigger as $$
begin
  if (NEW.status = 'AUTHORIZED' and OLD.status = 'PENDING') then
    insert into governance_ledger (actor_id, actor_role, protocol_type, module, target_entity, metadata, hash)
    values (
      NEW.approved_by,
      'super_admin',
      'AI_DIRECTIVE_AUTHORIZED',
      'PREDICTIVE_ENGINE',
      NEW.prediction_id::text,
      jsonb_build_object('directive_id', NEW.id),
      md5(now()::text || NEW.id::text) -- Placeholder hash
    );
  end if;
  return NEW;
end;
$$ language plpgsql;

create trigger on_directive_authorized
  after update on ai_directives
  for each row execute function log_authorized_directive();

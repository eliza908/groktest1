create table task_state (
  owner text not null,
  task_id text not null,
  checked boolean not null default false,
  checked_at timestamptz,
  note text not null default '',
  title text,
  task_date text,
  minutes integer,
  minutes_custom boolean not null default false,
  href text,
  href_custom boolean not null default false,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, task_id)
);

create table custom_tasks (
  owner text not null,
  id text not null,
  task_date text not null,
  title text not null,
  minutes integer,
  href text,
  note text not null default '',
  checked boolean not null default false,
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (owner, id)
);

create table milestone_state (
  owner text not null,
  week_n integer not null,
  checked boolean not null default false,
  checked_at timestamptz,
  primary key (owner, week_n)
);

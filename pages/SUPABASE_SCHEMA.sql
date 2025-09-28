-- Run this in Supabase SQL editor
create extension if not exists "uuid-ossp";

create table shipments (
  id uuid primary key default uuid_generate_v4(),
  tracking_id text unique,
  status text,
  location text,
  latitude numeric,
  longitude numeric,
  expected text,
  tracking_enabled boolean default true,
  created_at timestamp default now()
);

create table messages (
  id uuid primary key default uuid_generate_v4(),
  shipment_id uuid references shipments(id),
  sender text,
  content text,
  created_at timestamp default now()
);

create table subscriptions (
  id uuid primary key default uuid_generate_v4(),
  shipment_id uuid references shipments(id),
  subscription jsonb
);

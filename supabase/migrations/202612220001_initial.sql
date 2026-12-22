create extension if not exists "pgcrypto";

create type public.user_role as enum ('buyer', 'seller', 'admin');
create type public.verification_status as enum ('unverified', 'pending', 'verified', 'rejected');
create type public.order_status as enum ('created', 'confirmed', 'in_delivery', 'delivered', 'received', 'cancelled');
create type public.claim_status as enum ('open', 'in_review', 'resolved', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.user_role not null default 'buyer',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.sellers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  category text,
  city text not null,
  address text,
  phone text,
  trust_score integer not null default 50 check (trust_score between 0 and 100),
  verification_status public.verification_status not null default 'unverified',
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  buyer_id uuid not null references public.profiles(id),
  seller_id uuid not null references public.sellers(id),
  item_name text not null,
  amount integer not null check (amount >= 0),
  status public.order_status not null default 'created',
  delivery_proof_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id),
  seller_id uuid not null references public.sellers(id),
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  constraint review_requires_received_order check (
    exists (select 1 from public.orders o where o.id = order_id and o.status = 'received')
  )
);

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id),
  reporter_id uuid not null references public.profiles(id),
  subject text not null,
  description text not null,
  status public.claim_status not null default 'open',
  moderator_id uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.sellers enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.claims enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles are public" on public.profiles for select using (true);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id);

create policy "seller profiles are public" on public.sellers for select using (true);
create policy "sellers update own profile" on public.sellers for update using (auth.uid() = owner_id);
create policy "sellers create own profile" on public.sellers for insert with check (auth.uid() = owner_id);

create policy "order participants read" on public.orders for select using (
  auth.uid() = buyer_id or exists (select 1 from public.sellers s where s.id = seller_id and s.owner_id = auth.uid())
);
create policy "buyers create orders" on public.orders for insert with check (auth.uid() = buyer_id);
create policy "order participants update" on public.orders for update using (
  auth.uid() = buyer_id or exists (select 1 from public.sellers s where s.id = seller_id and s.owner_id = auth.uid())
);

create policy "verified reviews public" on public.reviews for select using (true);
create policy "buyers create own reviews" on public.reviews for insert with check (
  auth.uid() = buyer_id and exists (
    select 1 from public.orders o where o.id = order_id and o.buyer_id = auth.uid() and o.status = 'received'
  )
);

create policy "claim reporter read" on public.claims for select using (auth.uid() = reporter_id);
create policy "claim reporter create" on public.claims for insert with check (auth.uid() = reporter_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Utilisateur'),
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'buyer')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

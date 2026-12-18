-- 경매메이트 v2 용 Supabase(무료 플랜) 스키마. ADR-0002 참고.
create table if not exists public.auction_items (
  id text primary key,
  bid_date date not null,
  sido text not null,
  type text not null,
  min_bid_price bigint not null,
  data jsonb not null,          -- AuctionItem 전체 (src/lib/domain/types.ts)
  updated_at timestamptz not null default now()
);
create index if not exists auction_items_bid_date_idx on public.auction_items (bid_date);
create index if not exists auction_items_sido_idx on public.auction_items (sido);

alter table public.auction_items enable row level security;
create policy "public read" on public.auction_items for select using (true);

-- v2: 관심물건·메모 (로그인 사용자)
create table if not exists public.favorites (
  user_id uuid references auth.users not null,
  item_id text references public.auction_items not null,
  memo text,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table public.favorites enable row level security;
create policy "own favorites" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- postsテーブル
create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  username    text not null,
  content     text not null check (char_length(content) between 1 and 280),
  created_at  timestamptz default now() not null
);

-- インデックス（フィード取得の高速化）
create index if not exists posts_created_at_idx on public.posts(created_at desc);

-- Row Level Security を有効化
alter table public.posts enable row level security;

-- 全員が投稿を閲覧できる
create policy "posts_select_all"
  on public.posts for select
  using (true);

-- ログイン済みユーザーは自分の投稿を作成できる
create policy "posts_insert_own"
  on public.posts for insert
  with check (auth.uid() = user_id);

-- ログイン済みユーザーは自分の投稿を削除できる
create policy "posts_delete_own"
  on public.posts for delete
  using (auth.uid() = user_id);

-- リアルタイム購読を有効化
alter publication supabase_realtime add table public.posts;

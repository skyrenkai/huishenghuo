-- 17-view-buffer.sql：减少数据库硬盘写入（Disk IO）
-- 原来每打开一次帖子，就要马上写两次数据库（帖子浏览数 + 当天浏览统计）。
-- 现在先记在一张"草稿表"里（不写日志，几乎不占硬盘读写），每 10 分钟一次性汇总写进去。
-- 代价：浏览数最多晚 10 分钟显示；数据库意外重启时可能丢掉最近 10 分钟的浏览数。
-- 可以重复执行。

-- 1. 草稿表（unlogged：不写日志，速度快、硬盘读写少）
create unlogged table if not exists public.view_buffer (
  post_id bigint primary key,
  views   integer not null default 0
);
alter table public.view_buffer enable row level security;   -- 没有任何规则 = 访客不能直接读写
revoke all on public.view_buffer from anon, authenticated;

-- 2. 打开帖子时：只在草稿表里 +1
create or replace function public.increment_view(pid bigint)
returns void language sql security definer set search_path = public as $$
  insert into public.view_buffer (post_id, views) values (pid, 1)
  on conflict (post_id) do update set views = view_buffer.views + 1;
$$;
grant execute on function public.increment_view(bigint) to anon, authenticated;

-- 3. 每 10 分钟：把草稿表的数字加到帖子浏览数和当天统计里，然后清空草稿表
create or replace function public.flush_views()
returns void language plpgsql security definer set search_path = public as $$
begin
  perform set_config('app.bypass', 'on', true);
  with taken as (
    delete from public.view_buffer returning post_id, views
  ), upd as (
    update public.posts p set view_count = p.view_count + t.views
    from taken t
    where p.id = t.post_id and not p.is_hidden
    returning p.id, t.views
  )
  insert into public.post_views_daily (day, post_id, views)
  select (now() at time zone 'America/Chicago')::date, id, views from upd
  on conflict (day, post_id) do update set views = post_views_daily.views + excluded.views;
end $$;
revoke execute on function public.flush_views() from public, anon, authenticated;

-- 4. 定时任务（Supabase 自带的 pg_cron）：每 10 分钟汇总一次
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('flush-views', '*/10 * * * *', 'select public.flush_views()');

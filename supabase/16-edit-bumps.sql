-- 16-edit-bumps.sql：帖子内容修改后，时间改成修改的时间，并排到列表最前面（等于自动"刷新到最前"）
-- 只有标题、正文、价格、图片、分类、详细信息改了才算；标记已完成、置顶、隐藏、浏览数变化都不算。
-- 可以重复执行。

create or replace function public.posts_set_edited_at()
returns trigger language plpgsql as $$
begin
  if (new.title, new.body, new.body_html, new.price, new.extra, new.images, new.category, new.subcategory)
     is distinct from
     (old.title, old.body, old.body_html, old.price, old.extra, old.images, old.category, old.subcategory) then
    new.edited_at := now();
    new.bumped_at := now();   -- 排到最前面，列表里显示的时间也变成现在
  else
    new.edited_at := old.edited_at;  -- 不允许前端自己改这个时间
  end if;
  return new;
end $$;

notify pgrst, 'reload schema';

-- Search input is treated literally and catalogue searches stay fast as it grows.
create extension if not exists pg_trgm;
create index if not exists products_title_trgm_idx on public.products using gin (title gin_trgm_ops);
create index if not exists products_brand_trgm_idx on public.products using gin (brand gin_trgm_ops);
create index if not exists products_description_trgm_idx on public.products using gin (description gin_trgm_ops);
create index if not exists products_featured_published_idx
  on public.products (published_at desc) where status = 'PUBLISHED' and featured;

-- A review is a post-purchase privilege, including direct API calls that bypass
-- the storefront server action.
drop policy if exists "Customers write own pending reviews" on public.reviews;
create policy "Delivered customers write own pending reviews" on public.reviews for insert to authenticated
  with check (
    customer_id = (select auth.uid())
    and (select public.is_active_customer())
    and status = 'PENDING'
    and exists (
      select 1
      from public.orders o
      join public.order_items oi on oi.order_id = o.id
      where o.customer_id = (select auth.uid())
        and oi.product_id = reviews.product_id
        and o.status = 'DELIVERED'
    )
  );

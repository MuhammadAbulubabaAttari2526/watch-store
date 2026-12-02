insert into public.store_settings (key, value, is_public)
values
  ('store_phone', '"03292946313"'::jsonb, true),
  ('store_email', '"muhammadabulubabaattari192@gmail.com"'::jsonb, true),
  ('whatsapp_number', '"923292946313"'::jsonb, true)
on conflict (key) do update
set value = excluded.value,
    is_public = true,
    updated_at = now();

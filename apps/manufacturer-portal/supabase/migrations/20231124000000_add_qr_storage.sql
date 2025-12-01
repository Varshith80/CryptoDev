-- Create storage bucket for QR codes
insert into storage.buckets (id, name, public) 
values ('qr-codes', 'qr-codes', true)
on conflict (id) do nothing;

-- Add qr_url column if it doesn't exist
do $$
begin
  if not exists (select 1 from information_schema.columns 
                where table_schema = 'public' 
                and table_name = 'qr_codes' 
                and column_name = 'qr_url') then
    alter table public.qr_codes add column qr_url text;
  end if;
end $$;

-- Create storage policy for public read access to QR codes
create policy "Public read access for QR codes"
on storage.objects for select
using (bucket_id = 'qr-codes');

-- Add index on qr_id for faster lookups
create index if not exists idx_qr_codes_qr_id on public.qr_codes(qr_id);

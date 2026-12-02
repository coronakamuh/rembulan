-- Rembulan v1.12.0: pesanan bouquet bebas (nama, harga, jumlah, catatan, No. HP).
-- Jalankan di Supabase > SQL Editor. Aman dijalankan ulang (create or replace); data lama tidak diubah.
-- Kalau sebelumnya sudah menjalankan versi v1.11.0, jalankan lagi file ini: yang berubah hanya fungsi
-- rb_simpan_pesanan (sekarang menyimpan jumlah per bouquet; subtotal = harga x jumlah).

-- 1. Kolom baru
alter table public.rb_penjualan add column if not exists no_hp text;
alter table public.rb_penjualan_item add column if not exists catatan text;

-- 2. Item boleh tanpa bunga katalog (bouquet bebas)
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'rb_penjualan_item'
      and column_name = 'bunga_id' and is_nullable = 'NO'
  ) then
    alter table public.rb_penjualan_item alter column bunga_id drop not null;
  end if;
end $$;

-- 3. Fungsi simpan pesanan: satu pembeli, satu atau banyak bouquet (masing-masing dengan jumlah)
create or replace function public.rb_simpan_pesanan(
  p_pembeli text,
  p_no_hp text,
  p_metode text,
  p_items jsonb
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id public.rb_penjualan.id%type;
  v_total numeric := 0;
  it jsonb;
  v_harga numeric;
  v_jumlah int;
begin
  if not public.rb_is_admin() then
    raise exception 'Tidak diizinkan';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Pesanan kosong';
  end if;

  for it in select * from jsonb_array_elements(p_items) loop
    if coalesce(btrim(it->>'nama'), '') = '' then
      raise exception 'Nama bouquet wajib diisi';
    end if;
    v_harga := coalesce((it->>'harga')::numeric, 0);
    v_jumlah := coalesce((it->>'jumlah')::int, 1);
    if v_harga <= 0 then
      raise exception 'Harga bouquet tidak valid';
    end if;
    if v_jumlah < 1 or v_jumlah > 99 then
      raise exception 'Jumlah bouquet tidak valid';
    end if;
    v_total := v_total + v_harga * v_jumlah;
  end loop;

  insert into public.rb_penjualan (tanggal, pembeli, no_hp, metode, total)
  values (
    (now() at time zone 'Asia/Jakarta')::date,
    nullif(btrim(p_pembeli), ''),
    nullif(btrim(p_no_hp), ''),
    p_metode,
    v_total
  )
  returning id into v_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_harga := (it->>'harga')::numeric;
    v_jumlah := coalesce((it->>'jumlah')::int, 1);
    insert into public.rb_penjualan_item (penjualan_id, nama_bunga, jumlah, harga, subtotal, catatan)
    values (
      v_id,
      btrim(it->>'nama'),
      v_jumlah,
      v_harga,
      v_harga * v_jumlah,
      left(nullif(btrim(it->>'catatan'), ''), 200)
    );
  end loop;
end;
$$;

grant execute on function public.rb_simpan_pesanan(text, text, text, jsonb) to authenticated;

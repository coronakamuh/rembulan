-- Rembulan v1.14.0: status pembayaran (belum lunas, DP, lunas).
-- Jalankan di Supabase > SQL Editor SEBELUM memakai v1.14.0. Aman dijalankan ulang; data lama tidak diubah.
-- Kolom `dibayar` yang kosong (null) dianggap lunas oleh aplikasi, jadi penjualan lama tetap LUNAS.

-- 1. Kolom jumlah yang sudah dibayar
alter table public.rb_penjualan add column if not exists dibayar numeric;

-- 2. Fungsi simpan pesanan dengan parameter dibayar (p_dibayar kosong = lunas penuh).
--    Fungsi lama (4 parameter) dihapus supaya tidak ada dua versi yang bentrok.
drop function if exists public.rb_simpan_pesanan(text, text, text, jsonb);

create or replace function public.rb_simpan_pesanan(
  p_pembeli text,
  p_no_hp text,
  p_metode text,
  p_items jsonb,
  p_dibayar numeric default null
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

  if p_dibayar is not null and (p_dibayar < 0 or p_dibayar > v_total) then
    raise exception 'Jumlah dibayar tidak valid';
  end if;

  insert into public.rb_penjualan (tanggal, pembeli, no_hp, metode, total, dibayar)
  values (
    (now() at time zone 'Asia/Jakarta')::date,
    nullif(btrim(p_pembeli), ''),
    nullif(btrim(p_no_hp), ''),
    p_metode,
    v_total,
    coalesce(p_dibayar, v_total)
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

grant execute on function public.rb_simpan_pesanan(text, text, text, jsonb, numeric) to authenticated;

-- 3. Muat ulang skema API supaya fungsi baru langsung terbaca
notify pgrst, 'reload schema';

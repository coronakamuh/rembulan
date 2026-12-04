-- Rembulan v1.15.0: ubah nota (pembeli, No. HP, item, status bayar) dalam satu transaksi.
-- Jalankan di Supabase > SQL Editor sebelum memakai tombol Ubah di Riwayat. Aman dijalankan ulang.
-- id, tanggal, dan created_at tidak berubah, jadi nomor nota dan jam nota tetap sama.
-- Butuh kolom `dibayar` dari supabase/pembayaran.sql (v1.14.0).

alter table public.rb_penjualan add column if not exists diubah_at timestamptz;

create or replace function public.rb_ubah_pesanan(
  p_id uuid,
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
  v_total numeric := 0;
  it jsonb;
  v_harga numeric;
  v_jumlah int;
begin
  if not public.rb_is_admin() then
    raise exception 'Tidak diizinkan';
  end if;
  if not exists (select 1 from public.rb_penjualan where id = p_id) then
    raise exception 'Penjualan tidak ditemukan';
  end if;
  if p_metode not in ('tunai', 'transfer') then
    raise exception 'Metode bayar tidak valid';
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

  update public.rb_penjualan
  set pembeli = nullif(btrim(p_pembeli), ''),
      no_hp = nullif(btrim(p_no_hp), ''),
      metode = p_metode,
      total = v_total,
      dibayar = coalesce(p_dibayar, v_total),
      diubah_at = now()
  where id = p_id;

  delete from public.rb_penjualan_item where penjualan_id = p_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_harga := (it->>'harga')::numeric;
    v_jumlah := coalesce((it->>'jumlah')::int, 1);
    insert into public.rb_penjualan_item (penjualan_id, bunga_id, nama_bunga, jumlah, harga, subtotal, catatan)
    values (
      p_id,
      -- bunga_id lama dipertahankan hanya kalau bunganya masih ada di katalog
      (select b.id from public.rb_bunga b where b.id::text = nullif(it->>'bunga_id', '')),
      btrim(it->>'nama'),
      v_jumlah,
      v_harga,
      v_harga * v_jumlah,
      left(nullif(btrim(it->>'catatan'), ''), 200)
    );
  end loop;
end;
$$;

grant execute on function public.rb_ubah_pesanan(uuid, text, text, text, jsonb, numeric) to authenticated;

notify pgrst, 'reload schema';

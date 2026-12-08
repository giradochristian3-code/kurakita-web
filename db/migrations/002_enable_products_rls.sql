-- Aktifkan Row Level Security agar tabel public.products terlindungi dari akses Data API (anon/authenticated)
-- saat menggunakan Supabase. Aplikasi Next.js terhubung dari server melalui koneksi Postgres (role postgres).
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

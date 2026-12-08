import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/admin-session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Masuk pengelola", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (verifyAdminSession((await cookies()).get(ADMIN_SESSION_COOKIE)?.value)) redirect("/admin");
  const { status } = await searchParams;
  return (
    <section className="page-section admin-login" aria-labelledby="admin-title">
      <div className="container admin-login-inner">
        <Link href="/" className="admin-login-brand" aria-label="KuraKita, beranda"><Image src="/images/kurakita-wordmark.webp" alt="KuraKita" width={180} height={61} priority /></Link>
        <h1 id="admin-title">Masuk pengelola</h1>
        <p>Kelola produk dan ketersediaan katalog KuraKita</p>
        {status === "invalid" && <p role="alert" className="alert alert-error">Email atau password salah, coba lagi</p>}
        {status === "unavailable" && <p role="alert" className="alert alert-error">Akses pengelola belum dikonfigurasi di server</p>}
        <form action="/admin/login/session" method="post" className="admin-login-form">
          <label htmlFor="admin-email" className="form-label">Email</label>
          <input id="admin-email" name="email" type="email" autoComplete="username" maxLength={254} required className="form-input" />
          <label htmlFor="admin-password" className="form-label">Password</label>
          <input id="admin-password" name="password" type="password" autoComplete="current-password" maxLength={256} required className="form-input" />
          <button type="submit" className="btn btn-primary">Masuk</button>
        </form>
        <Link href="/" className="admin-login-back">Kembali ke website</Link>
      </div>
    </section>
  );
}

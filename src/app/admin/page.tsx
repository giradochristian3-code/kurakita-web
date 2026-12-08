import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AdminWorkspace } from "@/components/AdminWorkspace";
import { listProducts } from "@/lib/db";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengelola katalog",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!verifyAdminSession(session)) redirect('/admin/login');
  let products;
  try {
    products = await listProducts();
  } catch {
    return (
      <section id="admin-content" tabIndex={-1} className="page-section admin-login" aria-labelledby="admin-title">
        <div className="container admin-login-inner">
          <h1 id="admin-title">Kelola katalog</h1>
          <p role="alert" className="alert alert-error">Data produk belum dapat dimuat, muat ulang halaman untuk mencoba lagi</p>
          <div className="form-actions"><a href="/admin" className="btn btn-primary">Coba lagi</a><Link href="/produk" className="btn btn-secondary">Kembali ke etalase</Link><form action="/admin/logout" method="post"><button type="submit" className="btn btn-secondary">Keluar</button></form></div>
        </div>
      </section>
    );
  }

  return <AdminWorkspace initialProducts={products} />;
}

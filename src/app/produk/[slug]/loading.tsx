export default function ProductDetailLoading() {
  return (
    <section className="page-section" aria-busy="true" aria-live="polite">
      <div className="container">
        <div className="alert alert-neutral">
          <strong>Memuat detail produk dari database...</strong>
        </div>
      </div>
    </section>
  );
}

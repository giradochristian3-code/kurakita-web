export default function ProductDetailLoading() {
  return (
    <section className="page-section" aria-busy="true" aria-live="polite">
      <div className="container">
        <div className="alert alert-neutral">
          <strong>Memuat detail produk</strong>
        </div>
        <div className="detail-layout" aria-hidden="true">
          <div className="loading-block" />
          <div className="loading-block" />
        </div>
      </div>
    </section>
  );
}

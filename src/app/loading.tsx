export default function Loading() {
  return (
    <section className="page-section" aria-busy="true" aria-live="polite">
      <div className="container">
        <div className="alert alert-neutral">
          <strong>Memuat katalog KuraKita...</strong>
        </div>
      </div>
    </section>
  );
}

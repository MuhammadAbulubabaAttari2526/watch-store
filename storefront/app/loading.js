export default function Loading() {
  return (
    <section className="section" aria-busy="true" aria-label="Loading">
      <div className="container stack">
        <div className="skeleton" style={{ height: 36, width: '32%' }} />
        <div className="product-grid">{[0, 1, 2, 3].map((item) => <div className="skeleton" key={item} style={{ height: 360 }} />)}</div>
      </div>
    </section>
  );
}

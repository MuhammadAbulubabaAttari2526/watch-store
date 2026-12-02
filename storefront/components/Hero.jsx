import Dial from './Dial';
import Link from 'next/link';

export default function Hero({ banner }) {
  return (
    <section className="hero theme-dark" style={banner?.imageUrl ? {
      backgroundImage: `linear-gradient(90deg, rgba(16, 16, 16, .94), rgba(16, 16, 16, .45)), url("${banner.imageUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    } : undefined}>
      <div className="container hero__grid">
        <div className="hero__copy motion-in">
          <p className="hero__eyebrow">{banner?.title || 'Precision in every second'}</p>
          <h1>
            <span>Timeless</span>
            <em>Style.</em>
            <span className="hero__headline-note">Defining you.</span>
          </h1>
          <p>Watches with a classic Swiss spirit, delivered across Pakistan.</p>
          <Link className="btn btn--gold hero__cta" href={banner?.linkUrl || '/products'}>
            <span>Explore collection</span>
            <span className="hero__cta-arrow" aria-hidden="true">→</span>
          </Link>
          <div className="hero__trust" aria-label="Store benefits">
            <span>Cash on delivery</span>
            <span>Delivery across Pakistan</span>
          </div>
        </div>
        <div className="hero__visual">
          <span className="hero__visual-label hero__visual-label--top" aria-hidden="true">RAZA HOURS <i /> LOCAL TIME</span>
          <Dial className="dial motion-in" />
          <span className="hero__visual-label hero__visual-label--bottom" aria-hidden="true">TIME, REFINED</span>
        </div>
      </div>
      <div className="container"><hr className="tick-rule tick-rule--gold" /></div>
    </section>
  );
}

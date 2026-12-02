'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatPrice } from '@/lib/utils/format';
import { useCart } from './CartProvider';
import QuickView from './QuickView';
import { useStoreCurrency } from './StoreProvider';

function FeaturedCartAction({ product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [working, setWorking] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');
  const options = product.options || [];
  const needsChoice = options.some((option) => option.values.length > 1);
  const variant = needsChoice ? null : product.variants?.find((item) =>
    options.every((option) => option.values.length !== 1
      || String(item.options?.[option.id] ?? '') === String(option.values[0]))
  );
  const label = needsChoice ? 'Choose options'
    : variant ? (variant.available ? 'Add to Cart' : 'Sold Out')
      : 'View Details';

  async function addToCart(event) {
    const source = event.currentTarget;
    if (needsChoice || !variant) {
      router.push(`/products/${product.handle}`);
      return;
    }
    if (!variant.available || !variant.id) return;
    setWorking(true);
    setAdded(false);
    setError('');
    try {
      await addItem(variant.id, 1, source);
      setAdded(true);
    } catch (caught) {
      setError(caught.message);
    } finally {
      setWorking(false);
    }
  }

  return (
    <>
      <button className="featured-card__cart" type="button" onClick={addToCart}
        disabled={working || (variant && !variant.available)}>
        <span className={added ? 'add-cart-label is-added' : 'add-cart-label'}>{working ? 'Adding…' : added ? 'Added ✓' : label}</span>
        <svg className="add-cart-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 5l7 7-7 7" />
        </svg>
      </button>
      {error && <span className="featured-card__error" role="alert">{error}</span>}
    </>
  );
}

export default function ProductCard({ product: p, showPrice = true }) {
  const currency = useStoreCurrency();
  const href = `/products/${p.handle}`;
  return (
    <article className="product-card product-card--featured">
      <Link href={href} className="product-card__media" tabIndex={-1} aria-hidden="true">
        {p.thumbnail ? <img src={p.thumbnail} alt="" loading="lazy" decoding="async" width="640" height="800" sizes="(min-width: 72em) 20vw, (min-width: 48em) 30vw, 50vw" /> : <div className="ph">No image yet</div>}
      </Link>
      {p.featured && <span className="featured-card__badge">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 2.2 6.1 6.5.3-5 4 1.7 6.3-5.4-3.6-5.4 3.6 1.7-6.3-5-4 6.5-.3L12 2Z" /></svg>
        Featured
      </span>}
      {p.onSale && <span className="featured-card__sale">-{p.discount}%</span>}
      <QuickView product={p} featured />
      <div className="product-card__body product-card__body--featured">
        <Link href={href} className="product-card__link"><h3 className="product-card__name">{p.title}</h3></Link>
        {p.subtitle && <span className="product-card__meta">{p.subtitle}</span>}
        {showPrice && (p.price != null
          ? <div className={'price price--featured' + (p.onSale ? ' price--sale' : '')}>{formatPrice(p.price, currency)}{p.onSale && <s>{formatPrice(p.original, currency)}</s>}</div>
          : <div className="product-card__meta">Price on request</div>)}
        <FeaturedCartAction product={p} />
      </div>
    </article>
  );
}

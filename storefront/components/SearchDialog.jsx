'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { suggest } from '@/lib/api/suggest';

export default function SearchDialog({ open, onClose }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const ref = useRef(null);
  const [hits, setHits] = useState([]);
  const [searchError, setSearchError] = useState(null);
  useEffect(() => {
    const t = q.trim();
    if (!open || t.length < 2) { setHits([]); setSearchError(null); return; }
    let alive = true;
    setSearchError(null);
    const id = setTimeout(() => suggest(t)
      .then((r) => alive && setHits(r))
      .catch((error) => alive && setSearchError(error.message)), 250);
    return () => { alive = false; clearTimeout(id); };
  }, [q, open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open, onClose]);
  if (!open) return null;
  function submit(e) {
    e.preventDefault();
    const t = q.trim();
    if (!t) return;
    onClose();
    router.push(`/products?q=${encodeURIComponent(t)}`);
  }
  return createPortal(
    <div className="modal modal--top" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="search-box" role="search" onSubmit={submit}>
        <label htmlFor="site-search" className="visually-hidden">Search watches</label>
        <div className="search-box__header">
          <div>
            <span className="search-box__eyebrow">RAZA HOURS / SEARCH</span>
            <h2>Find your next timepiece</h2>
          </div>
          <button className="search-box__close" type="button" onClick={onClose} aria-label="Close search">&times;</button>
        </div>
        <div className="search-box__controls">
          <div className="search-box__field">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>
            <input id="site-search" ref={ref} className="input" type="search" placeholder="Search watches" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
          </div>
          <button className="btn btn--gold" type="submit">Search</button>
        </div>
        {!hits.length && !searchError && <p className="search-box__hint">Search by watch name, brand, or collection.</p>}
        {searchError && <p className="field__error" role="alert">{searchError}</p>}
        {hits.length > 0 && <ul className="suggest" aria-label="Suggestions">{hits.map((h) => <li key={h.id}><Link href={`/products/${h.handle}`} onClick={onClose}>{h.thumbnail ? <img src={h.thumbnail} alt="" /> : <div className="ph" />}<span>{h.title}</span></Link></li>)}</ul>}
      </form>
    </div>,
    document.body,
  );
}

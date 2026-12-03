'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '@/lib/api/cart';
import { flyToCart } from '@/lib/utils/cart-motion';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const KEY = 'veltrix_cart_v2';
const read = () => {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || 'null');
    return value && Array.isArray(value.items) ? value : null;
  } catch {
    return null;
  }
};

export default function CartProvider({ children }) {
  const [cart, setCart] = useState(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const [shipFrom, setShipFrom] = useState(null);

  useEffect(() => {
    setCart(read());
    setReady(true);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!cart?.items?.length) return cart;
    const refreshed = [];
    for (const line of cart.items) {
      try {
        const next = await api.updateItem({ ...cart, items: refreshed.concat(line) }, line.variantId, line.quantity);
        refreshed.push(next.items.at(-1));
      } catch {
        // Lines no longer available are removed instead of being charged at a stale price.
      }
    }
    const next = { ...cart, items: refreshed };
    setCart((current) => current === cart ? next : current);
    return next;
  }, [cart]);

  useEffect(() => {
    if (!ready) return;
    try {
      cart ? localStorage.setItem(KEY, JSON.stringify(cart)) : localStorage.removeItem(KEY);
    } catch (error) {
      setError(`Could not save your cart on this device: ${error.message}`);
    }
  }, [cart, ready]);

  const items = cart?.items || [];
  const count = items.reduce((n, i) => n + i.quantity, 0);

  // Delivery estimate: cheapest configured shipping option.
  useEffect(() => {
    if (items.length === 0) { setShipFrom(null); return; }
    let alive = true;
    api.listShippingOptions()
      .then((opts) => { const p = opts.map(api.optionPrice).filter((n) => n != null); if (alive) setShipFrom(p.length ? Math.min(...p) : null); })
      .catch((error) => { if (alive) { setShipFrom(null); setError(error.message); } });
    return () => { alive = false; };
  }, [count, items.length]);

  const run = useCallback(async (fn) => {
    setBusy(true); setError(null);
    try { const c = await fn(); if (c) setCart(c); return c; }
    catch (e) { setError(e.message); throw e; }
    finally { setBusy(false); }
  }, []);

  const keepValidDiscount = useCallback(async (nextCart) => {
    if (!nextCart?.discount?.code) return nextCart;
    try { return await api.applyDiscount(nextCart, nextCart.discount.code); }
    catch { return api.removeDiscount(nextCart); }
  }, []);

  const value = useMemo(() => ({
    cart, items, count, ready, busy, error, open, shipFrom, setError, refreshCart,
    openDrawer: () => setOpen(true), closeDrawer: () => setOpen(false),
    setCartData: setCart,
    addItem: async (variantId, qty, source) => {
      const flight = source ? flyToCart(source) : null;
      try {
        const result = await run(async () => keepValidDiscount(await api.addItem(cart || api.createCart(), variantId, qty)));
        if (flight) await flight.finished;
        setOpen(true);
        return result;
      } catch (caught) {
        flight?.cancel();
        throw caught;
      }
    },
    updateItem: (line, qty) => run(async () => keepValidDiscount(qty <= 0
      ? api.removeItem(cart, line)
      : await api.updateItem(cart, line, qty))),
    removeItem: (line) => run(() => keepValidDiscount(api.removeItem(cart, line))),
    applyCoupon: (code) => run(() => api.applyDiscount(cart, code)),
    removeCoupon: () => run(() => api.removeDiscount(cart)),
    clearCart: () => setCart(null),
  }), [cart, items, count, ready, busy, error, open, shipFrom, run, refreshCart, keepValidDiscount]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

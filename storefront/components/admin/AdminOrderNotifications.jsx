'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getNewAdminOrdersAction } from '@/lib/admin/actions';

const POLL_INTERVAL = 15_000;

export default function AdminOrderNotifications({ initialCursor }) {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let timer;
    let cursor = typeof initialCursor === 'string' && Number.isFinite(new Date(initialCursor).getTime())
      ? initialCursor
      : new Date(Date.now() - POLL_INTERVAL).toISOString();

    async function poll() {
      const requestCursor = new Date().toISOString();
      try {
        const newOrders = await getNewAdminOrdersAction(cursor);
        if (!active) return;
        cursor = requestCursor;
        setFailed(false);
        if (newOrders.length) {
          setOrders((current) => [...newOrders, ...current].slice(0, 5));
          router.refresh();
        }
      } catch (error) {
        if (!active) return;
        console.error('Could not refresh admin order notifications.', error);
        setFailed(true);
      } finally {
        if (active) timer = setTimeout(poll, POLL_INTERVAL);
      }
    }

    poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [initialCursor, router]);

  return (
    <div className="admin-order-notifications" aria-live="polite">
      {failed && <p className="admin-order-notifications__error" role="status">Order notifications are temporarily unavailable.</p>}
      {orders.map((order) => (
        <div className="admin-order-notification" key={order.id} role="status">
          <span>
            <strong>New order received</strong>
            <Link href={`/admin/orders/${encodeURIComponent(order.id)}`}>{order.order_number}</Link>
          </span>
          <button
            type="button"
            aria-label={`Dismiss notification for ${order.order_number}`}
            onClick={() => setOrders((current) => current.filter((item) => item.id !== order.id))}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

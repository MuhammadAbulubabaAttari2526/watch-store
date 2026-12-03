import { afterEach, describe, expect, it, vi } from 'vitest';

const { requireAdmin, getSupabaseServer, from, query } = vi.hoisted(() => {
  const query = {
    select: vi.fn(),
    gt: vi.fn(),
    order: vi.fn(),
    limit: vi.fn(),
  };
  for (const method of ['select', 'gt', 'order']) query[method].mockReturnValue(query);
  return {
    requireAdmin: vi.fn(),
    getSupabaseServer: vi.fn(),
    from: vi.fn(() => query),
    query,
  };
});

vi.mock('@/lib/admin/server', () => ({ requireAdmin }));
vi.mock('@/lib/supabase/server', () => ({
  getSupabasePasswordVerifier: vi.fn(),
  getSupabaseServer,
}));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));

import { getNewAdminOrdersAction } from '@/lib/admin/actions';

afterEach(() => {
  requireAdmin.mockReset();
  getSupabaseServer.mockReset();
  from.mockClear();
  query.select.mockClear();
  query.gt.mockClear();
  query.order.mockClear();
  query.limit.mockReset();
});

describe('admin order notification action', () => {
  it('only reads recent order fields after verifying the admin', async () => {
    const orders = [{ id: 'order-id', order_number: 'VLX-TEST', created_at: '2026-12-03T12:00:00.000Z' }];
    requireAdmin.mockResolvedValue({});
    getSupabaseServer.mockReturnValue({ from });
    query.limit.mockResolvedValue({ data: orders, error: null });

    await expect(getNewAdminOrdersAction('2026-12-03T11:59:00.000Z')).resolves.toEqual(orders);

    expect(requireAdmin).toHaveBeenCalledOnce();
    expect(from).toHaveBeenCalledWith('orders');
    expect(query.select).toHaveBeenCalledWith('id,order_number,created_at');
    expect(query.gt).toHaveBeenCalledWith('created_at', '2026-12-03T11:59:00.000Z');
    expect(query.order).toHaveBeenCalledWith('created_at', { ascending: true });
    expect(query.limit).toHaveBeenCalledWith(20);
  });

  it('rejects invalid cursors without querying orders', async () => {
    requireAdmin.mockResolvedValue({});
    getSupabaseServer.mockReturnValue({ from });

    await expect(getNewAdminOrdersAction('not-a-date')).rejects.toThrow('valid order notification cursor');
    expect(from).not.toHaveBeenCalled();
  });

  it('does not query orders without admin access', async () => {
    requireAdmin.mockRejectedValue(new Error('Unauthorized'));

    await expect(getNewAdminOrdersAction('2026-12-03T11:59:00.000Z')).rejects.toThrow('Unauthorized');
    expect(getSupabaseServer).not.toHaveBeenCalled();
  });
});

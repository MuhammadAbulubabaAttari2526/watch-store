import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const { getNewAdminOrdersAction, router } = vi.hoisted(() => ({
  getNewAdminOrdersAction: vi.fn(),
  router: { refresh: vi.fn() },
}));

vi.mock('@/lib/admin/actions', () => ({ getNewAdminOrdersAction }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));

import AdminOrderNotifications from '@/components/admin/AdminOrderNotifications';

afterEach(() => {
  cleanup();
  getNewAdminOrdersAction.mockReset();
  router.refresh.mockReset();
});

describe('admin order notifications', () => {
  it('notifies the admin and refreshes the dashboard for new orders', async () => {
    getNewAdminOrdersAction.mockResolvedValue([{
      id: 'order-id',
      order_number: 'VLX-TEST',
      created_at: '2026-12-03T12:00:00.000Z',
    }]);

    render(<AdminOrderNotifications initialCursor="2026-12-03T11:59:00.000Z" />);

    expect((await screen.findByRole('link', { name: 'VLX-TEST' })).getAttribute('href')).toBe('/admin/orders/order-id');
    expect(screen.getByText('New order received')).toBeTruthy();
    expect(router.refresh).toHaveBeenCalledOnce();
    expect(getNewAdminOrdersAction).toHaveBeenCalledWith('2026-12-03T11:59:00.000Z');
  });
});

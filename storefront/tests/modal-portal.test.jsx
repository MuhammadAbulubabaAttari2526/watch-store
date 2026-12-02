import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }) => <a href={href} {...props}>{children}</a>,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../components/StoreProvider', () => ({ useStoreCurrency: () => 'PKR' }));
vi.mock('../lib/api/suggest', () => ({ suggest: vi.fn(async () => []) }));

import QuickView from '../components/QuickView.jsx';
import SearchDialog from '../components/SearchDialog.jsx';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

describe('modal portals', () => {
  it('renders quick view outside the product card and restores focus on close', async () => {
    const user = userEvent.setup();
    render(<article><QuickView product={{ title: 'Meridian', handle: 'meridian' }} featured /></article>);
    const trigger = screen.getByRole('button', { name: 'Quick view of Meridian' });

    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Meridian' });
    expect(dialog.parentElement.parentElement).toBe(document.body);

    await user.click(screen.getByRole('button', { name: 'Close quick view' }));
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe('');
  });

  it('renders search outside the header container', () => {
    const onClose = vi.fn();
    render(<header><SearchDialog open onClose={onClose} /></header>);

    const search = screen.getByRole('search');
    expect(search.parentElement.parentElement).toBe(document.body);
    expect(screen.getByRole('heading', { name: 'Find your next timepiece' })).toBeTruthy();
  });
});

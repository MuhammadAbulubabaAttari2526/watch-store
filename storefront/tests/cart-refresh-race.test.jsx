import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const { addItem, createCart, listShippingOptions, updateItem } = vi.hoisted(() => ({
  addItem: vi.fn(),
  createCart: vi.fn(),
  listShippingOptions: vi.fn(),
  updateItem: vi.fn(),
}));

vi.mock('@/lib/api/cart', () => ({
  addItem,
  createCart,
  listShippingOptions,
  updateItem,
  applyDiscount: vi.fn(),
  removeDiscount: vi.fn(),
  removeItem: vi.fn(),
  optionPrice: vi.fn(),
}));
vi.mock('@/lib/utils/cart-motion', () => ({ flyToCart: vi.fn() }));

import CartProvider, { useCart } from '@/components/CartProvider';

function CartHarness() {
  const { cart, addItem: addToCart, clearCart, refreshCart } = useCart();
  return (
    <>
      <output data-testid="cart-state">{cart?.items.length ? 'Cart: item' : 'Cart: empty'}</output>
      <button onClick={() => addToCart('variant-id', 1)}>Add item</button>
      <button onClick={() => { void refreshCart(); }}>Refresh cart</button>
      <button onClick={clearCart}>Clear cart</button>
    </>
  );
}

beforeEach(() => {
  localStorage.clear();
  createCart.mockReturnValue({ id: 'cart-id', items: [], discount: null });
  addItem.mockImplementation(async (cart, variantId, quantity) => ({
    ...cart,
    items: [...cart.items, { id: variantId, variantId, quantity }],
  }));
  listShippingOptions.mockResolvedValue([]);
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  addItem.mockReset();
  createCart.mockReset();
  listShippingOptions.mockReset();
  updateItem.mockReset();
});

describe('cart refresh races', () => {
  it('does not restore a cart cleared while its refresh request is pending', async () => {
    let finishRefresh;
    updateItem.mockImplementation((cart) => new Promise((resolve) => {
      finishRefresh = () => resolve(cart);
    }));
    render(<CartProvider><CartHarness /></CartProvider>);

    fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
    await waitFor(() => expect(screen.getByTestId('cart-state').textContent).toBe('Cart: item'));
    fireEvent.click(screen.getByRole('button', { name: 'Refresh cart' }));
    await waitFor(() => expect(updateItem).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole('button', { name: 'Clear cart' }));
    await waitFor(() => expect(screen.getByTestId('cart-state').textContent).toBe('Cart: empty'));

    await act(async () => finishRefresh());

    expect(screen.getByTestId('cart-state').textContent).toBe('Cart: empty');
  });
});

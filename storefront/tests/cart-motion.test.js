import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flyToCart } from '../lib/utils/cart-motion.js';

let animateDescriptor;
let matchMediaDescriptor;
let onFinish;
let onCancel;

beforeEach(() => {
  animateDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate');
  matchMediaDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');
  onFinish = null;
  onCancel = null;
  document.body.innerHTML = '<header class="site-header"><button class="cart-btn"></button></header><button id="source"></button>';
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn(() => ({ matches: false })),
  });
  Object.defineProperty(HTMLElement.prototype, 'animate', {
    configurable: true,
    value: vi.fn(() => ({
      addEventListener: vi.fn((event, handler) => {
        if (event === 'finish') onFinish = handler;
        if (event === 'cancel') onCancel = handler;
      }),
      cancel: vi.fn(() => onCancel?.()),
    })),
  });
  document.querySelector('#source').getBoundingClientRect = () => ({ left: 10, top: 200, width: 120, height: 50 });
  document.querySelector('.cart-btn').getBoundingClientRect = () => ({ left: 300, top: 8, width: 42, height: 42 });
});

afterEach(() => {
  if (animateDescriptor) Object.defineProperty(HTMLElement.prototype, 'animate', animateDescriptor);
  else delete HTMLElement.prototype.animate;
  if (matchMediaDescriptor) Object.defineProperty(window, 'matchMedia', matchMediaDescriptor);
  else delete window.matchMedia;
  document.body.innerHTML = '';
});

describe('flyToCart', () => {
  it('moves an arrow from the add button and cleans it up on arrival', async () => {
    const flight = flyToCart(document.querySelector('#source'));
    expect(document.querySelector('.cart-flight')).not.toBeNull();
    expect(HTMLElement.prototype.animate).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ opacity: 1 })]),
      expect.objectContaining({ duration: 460 }),
    );

    onFinish();
    await flight.finished;
    expect(document.querySelector('.cart-flight')).toBeNull();
  });

  it('skips the flight when reduced motion is enabled', async () => {
    window.matchMedia.mockReturnValue({ matches: true });
    const flight = flyToCart(document.querySelector('#source'));

    await flight.finished;
    expect(HTMLElement.prototype.animate).not.toHaveBeenCalled();
    expect(document.querySelector('.cart-flight')).toBeNull();
  });
});

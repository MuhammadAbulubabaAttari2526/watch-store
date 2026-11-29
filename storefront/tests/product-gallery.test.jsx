import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import ProductGallery from '../components/ProductGallery.jsx';

const images = [
  { id: 'one', url: '/one.jpg' },
  { id: 'two', url: '/two.jpg' },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('ProductGallery', () => {
  it('automatically advances through product images', () => {
    vi.useFakeTimers();
    render(<ProductGallery images={images} title="Watch" />);
    expect(screen.getByAltText('Watch, view 1 of 2')).toBeTruthy();

    act(() => { vi.advanceTimersByTime(3500); });
    expect(screen.getByAltText('Watch, view 2 of 2')).toBeTruthy();

    act(() => { vi.advanceTimersByTime(3500); });
    expect(screen.getByAltText('Watch, view 1 of 2')).toBeTruthy();
  });
});

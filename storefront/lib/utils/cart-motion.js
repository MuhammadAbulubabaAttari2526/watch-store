const FLIGHT_DURATION = 460;

export function flyToCart(source) {
  const noFlight = { finished: Promise.resolve(), cancel() {} };
  if (typeof window === 'undefined' || !source?.isConnected) return noFlight;
  if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return noFlight;

  const target = document.querySelector('.site-header .cart-btn');
  if (!target) return noFlight;

  const sourceRect = source.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  if (!sourceRect.width || !sourceRect.height || !targetRect.width || !targetRect.height) return noFlight;

  const fromX = sourceRect.left + sourceRect.width * .78;
  const fromY = sourceRect.top + sourceRect.height / 2;
  const toX = targetRect.left + targetRect.width / 2;
  const toY = targetRect.top + targetRect.height / 2;
  const dx = toX - fromX;
  const dy = toY - fromY;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  const arrow = document.createElement('span');
  arrow.className = 'cart-flight';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7" /></svg>';
  arrow.style.left = `${fromX - 11}px`;
  arrow.style.top = `${fromY - 11}px`;
  document.body.appendChild(arrow);

  if (typeof arrow.animate !== 'function') {
    arrow.remove();
    return noFlight;
  }

  const transform = (x, y, scale) => `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg) scale(${scale})`;
  let resolveFlight;
  const finished = new Promise((resolve) => { resolveFlight = resolve; });
  let complete = false;
  const finish = () => {
    if (complete) return;
    complete = true;
    arrow.remove();
    resolveFlight();
  };
  const animation = arrow.animate([
    { opacity: 0, transform: transform(0, 0, .78) },
    { offset: .12, opacity: 1, transform: transform(0, 0, 1) },
    { offset: .54, opacity: 1, transform: transform(dx * .54, dy * .54 - 16, .82) },
    { opacity: 0, transform: transform(dx, dy, .52) },
  ], { duration: FLIGHT_DURATION, easing: 'cubic-bezier(.22,.68,.26,1)', fill: 'forwards' });

  animation.addEventListener('finish', finish, { once: true });
  animation.addEventListener('cancel', finish, { once: true });
  return { finished, cancel: () => animation.cancel() };
}

import CheckoutForm from '@/components/CheckoutForm';
export const metadata = { title: 'Checkout | RAZA HOURS', robots: { index: false } };
export default function CheckoutPage() {
  return <section className="section checkout-page"><div className="container"><div className="section-head"><h1 style={{ fontSize: 'var(--fs-2xl)', margin: 0 }}>Checkout</h1><hr className="tick-rule" /></div><CheckoutForm /></div></section>;
}

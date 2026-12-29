import { KIT_FULL_PRICE, KIT_PRICE, rupees } from '@/content/examPrep/pricing';

export default function KitPrice() {
  return (
    <p className="ep-price">
      <strong>{rupees(KIT_PRICE)}</strong>
      <s><span className="sr-only">Usual price </span>{rupees(KIT_FULL_PRICE)}</s>
      <span className="ep-price-tag">Limited-time offer</span>
    </p>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShoppingCart, ShieldCheck, Truck, Cpu } from 'lucide-react';
import { useCart, formatINR } from '@/lib/cart';
import { getImageUrl } from '@/lib/utils';

export default function CartPage() {
  const { items, count, subtotal, setQty, remove, setItemFastDelivery } = useCart();
  const navigate = useNavigate();

  const fastFee = items.reduce((s, i) => s + (i.fastDelivery && i.fastDeliveryPrice ? i.fastDeliveryPrice * i.qty : 0), 0);
  const grandTotal = subtotal + fastFee;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1380px] flex flex-col items-center px-4 py-24 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-[#2a2b2f] bg-dot-matrix text-[#ff4f1f]">
          <ShoppingCart className="h-10 w-10" />
        </div>
        <div className="mt-6 font-mono-hud text-[11px] text-[#9b978e]">( CART EMPTY )</div>
        <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
          YOUR LOADOUT IS EMPTY
        </h1>
        <p className="mt-3 max-w-md text-sm text-[#9b978e]">
          Browse our precision GPUs, processors, and custom rigs to start your build.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#ff4f1f] px-8 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] hover:brightness-110 transition"
        >
          SHOP THE LINEUP <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] px-3 sm:px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2a2b2f] pb-6">
        <div>
          <div className="font-mono-hud text-xs text-[#ff4f1f] mb-2">( CART TELEMETRY )</div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
            SHOPPING CART [{count}]
          </h1>
        </div>
        <Link to="/" className="font-mono-hud text-xs text-[#9b978e] hover:text-[#ff4f1f] transition">
          ← CONTINUE SHOPPING
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.slug}
              className="flex flex-col gap-4 rounded-2xl border border-[#2a2b2f] bg-[#131315] p-4 sm:flex-row"
            >
              <Link
                to={`/product/${item.productId || item.slug}`}
                className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-[#2a2b2f] bg-dot-matrix overflow-hidden sm:h-28 sm:w-28"
              >
                {item.image ? (
                  <img src={getImageUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <Cpu className="h-10 w-10 text-[#3d3e43]" strokeWidth={1.2} />
                )}
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono-hud text-[10px] text-[#ff4f1f]">{item.brand}</div>
                    <Link
                      to={`/product/${item.productId || item.slug}`}
                      className="mt-0.5 line-clamp-2 font-display text-base font-bold uppercase text-[#ece8df] hover:text-[#ff4f1f] transition"
                    >
                      {item.name}
                    </Link>
                  </div>
                  <button
                    onClick={() => remove(item.slug)}
                    className="rounded-full border border-[#2a2b2f] p-2 text-[#9b978e] hover:border-red-500/40 hover:text-red-400 transition"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                  <div className="flex items-center gap-1 rounded-full border border-[#2a2b2f] bg-[#0a0a0b] p-0.5">
                    <button
                      onClick={() => setQty(item.slug, item.qty - 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#9b978e] hover:text-[#ff4f1f] transition"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono text-sm font-bold text-[#ece8df]">{item.qty}</span>
                    <button
                      onClick={() => setQty(item.slug, item.qty + 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#9b978e] hover:text-[#ff4f1f] transition"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl font-extrabold text-[#ece8df]">{formatINR(item.price * item.qty)}</div>
                    <div className="font-mono text-[11px] text-[#9b978e]">{formatINR(item.price)} EACH</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:sticky lg:top-28 h-fit">
          <div className="rounded-3xl border border-[#2a2b2f] bg-[#131315] p-6">
            <div className="font-mono-hud text-[10px] text-[#ff4f1f] mb-1">( SUMMARY )</div>
            <h2 className="font-display text-xl font-extrabold uppercase text-[#ece8df]">ORDER SUMMARY</h2>

            <dl className="mt-5 space-y-3 text-sm">
              <Row label="Subtotal" value={formatINR(subtotal)} />
              <Row label="GST" value={<span className="font-mono-hud text-xs text-[#ece8df]">INCLUDED</span>} />
              <div className="my-2 border-t border-[#2a2b2f]" />
              <Row label="Shipping" value={<span className="font-mono-hud text-xs text-[#ff4f1f]">FREE PAN-INDIA</span>} />
              {items
                .filter((i) => i.fastDeliveryPrice)
                .map((i) => (
                  <label
                    key={i.slug}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#2a2b2f] bg-[#0a0a0b] p-3 text-xs"
                  >
                    <span className="flex items-center gap-2 font-semibold text-[#ece8df]">
                      <input
                        type="checkbox"
                        checked={!!i.fastDelivery}
                        onChange={(e) => setItemFastDelivery(i.slug, e.target.checked)}
                        className="accent-[#ff4f1f]"
                      />{' '}
                      Fast Delivery: {i.name}
                    </span>
                    <span className="font-mono font-bold text-[#ff4f1f]">
                      +{formatINR((i.fastDeliveryPrice || 0) * i.qty)}
                    </span>
                  </label>
                ))}
              {fastFee > 0 && <Row label="Fast Delivery" value={formatINR(fastFee)} />}
            </dl>

            <div className="mt-6 flex items-baseline justify-between border-t border-[#2a2b2f] pt-4">
              <span className="font-mono-hud text-xs text-[#9b978e]">GRAND TOTAL</span>
              <span className="font-display text-3xl font-extrabold text-[#ff4f1f]">{formatINR(grandTotal)}</span>
            </div>

            <p className="mt-1 font-mono text-[10px] text-[#5c5a55]">INCLUSIVE OF ALL TAXES</p>

            <button
              onClick={() => navigate('/checkout')}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ff4f1f] px-6 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] transition hover:brightness-110"
            >
              PROCEED TO CHECKOUT <ArrowRight className="h-4 w-4" />
            </button>

            <div className="mt-5 space-y-2.5 rounded-2xl border border-[#2a2b2f] bg-[#0a0a0b] p-4">
              <div className="flex items-center gap-2.5 text-xs text-[#9b978e]">
                <ShieldCheck className="h-4 w-4 text-[#ff4f1f]" /> Razorpay UPI / Cards / COD Advance
              </div>
              <div className="flex items-center gap-2.5 text-xs text-[#9b978e]">
                <Truck className="h-4 w-4 text-[#ff4f1f]" /> Insured PAN-India express delivery
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-[#9b978e]">{label}</dt>
      <dd className="font-mono font-semibold text-[#ece8df]">{value}</dd>
    </div>
  );
}

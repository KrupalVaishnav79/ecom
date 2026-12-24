import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart, formatINR } from '@/lib/cart';
import { getImageUrl } from '@/lib/utils';

export function CartDrawer() {
  const { items, isOpen, close, setQty, remove, subtotal, count } = useCart();

  return (
    <>
      <div
        onClick={close}
        className={`fixed inset-0 z-50 bg-black/75 backdrop-blur-sm transition-opacity ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!isOpen}
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#2a2b2f] bg-[#0a0a0b] shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Shopping cart"
        role="dialog"
      >
        <header className="flex items-center justify-between border-b border-[#2a2b2f] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-4 w-4 text-[#ff4f1f]" />
            <h2 className="font-display text-base font-extrabold uppercase tracking-tight text-[#ece8df]">
              YOUR CART <span className="font-mono text-xs text-[#ff4f1f]">[{count}]</span>
            </h2>
          </div>
          <button
            onClick={close}
            aria-label="Close cart"
            className="rounded-full border border-[#2a2b2f] p-2 text-[#9b978e] hover:border-[#ff4f1f] hover:text-[#ece8df] transition"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#2a2b2f] bg-dot-matrix text-[#ff4f1f]">
              <ShoppingCart className="h-8 w-8" />
            </div>
            <h3 className="mt-5 font-display text-xl font-bold uppercase text-[#ece8df]">CART IS EMPTY</h3>
            <p className="mt-2 text-sm text-[#9b978e]">Browse our hardware lineup and add components to your rig.</p>
            <button
              onClick={close}
              className="mt-6 rounded-full bg-[#ff4f1f] px-6 py-2.5 font-mono-hud text-[11px] font-bold text-[#0a0a0b] hover:brightness-110 transition"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="space-y-3">
                {items.map((i, idx) => (
                  <li key={`${i.slug}-${idx}`} className="flex min-w-0 gap-3 rounded-2xl border border-[#2a2b2f] bg-[#131315] p-3">
                    <Link
                      to={`/product/${i.productId || i.slug}`}
                      onClick={close}
                      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-[#2a2b2f] bg-dot-matrix overflow-hidden"
                    >
                      {i.image ? (
                        <img src={getImageUrl(i.image)} alt={i.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="font-mono text-xs font-bold text-[#ff4f1f]">
                          {i.brand.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </Link>
                    <div className="min-w-0 flex flex-1 flex-col">
                      <div className="font-mono-hud text-[10px] text-[#9b978e]">{i.brand}</div>
                      <Link
                        to={`/product/${i.productId || i.slug}`}
                        onClick={close}
                        className="line-clamp-2 text-sm font-semibold leading-snug text-[#ece8df] hover:text-[#ff4f1f] transition"
                      >
                        {i.name}
                      </Link>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center gap-1 rounded-full border border-[#2a2b2f] bg-[#0a0a0b] p-0.5">
                          <button
                            onClick={() => setQty(i.slug, i.qty - 1)}
                            aria-label="Decrease"
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#9b978e] hover:text-[#ff4f1f]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs font-bold text-[#ece8df]">{i.qty}</span>
                          <button
                            onClick={() => setQty(i.slug, i.qty + 1)}
                            aria-label="Increase"
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#9b978e] hover:text-[#ff4f1f]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-bold text-[#ff4f1f]">
                          {formatINR(i.price * i.qty)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => remove(i.slug)}
                      aria-label="Remove"
                      className="self-start rounded-full p-1.5 text-[#5c5a55] hover:text-red-400 transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <footer className="border-t border-[#2a2b2f] bg-[#131315] px-6 py-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-hud text-xs text-[#9b978e]">SUBTOTAL</span>
                <span className="font-display text-2xl font-extrabold text-[#ece8df]">{formatINR(subtotal)}</span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#5c5a55]">GST &amp; shipping calculated at checkout.</p>
              <Link
                to="/cart"
                onClick={close}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#3d3e43] px-6 py-2.5 font-mono-hud text-[11px] text-[#ece8df] hover:border-[#ff4f1f] hover:text-[#ff4f1f] transition"
              >
                VIEW FULL CART <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/checkout"
                onClick={close}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ff4f1f] px-6 py-3 font-mono-hud text-xs font-bold text-[#0a0a0b] hover:brightness-110 transition"
              >
                PROCEED TO CHECKOUT <ArrowRight className="h-4 w-4" />
              </Link>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}

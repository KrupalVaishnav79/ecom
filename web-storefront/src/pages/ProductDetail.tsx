import { Link, useParams } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Heart,
  Minus,
  Plus,
  Shield,
  ShoppingCart,
  Truck,
  Check,
  X,
  MemoryStick,
  ArrowUpRight,
} from 'lucide-react';
import { fetchProductById, fetchProducts } from '@/data/products';
import { useCart, formatINR } from '@/lib/cart';
import { getImageUrl } from '@/lib/utils';
import type { Product } from '@/types';
import { viewItem } from '@/lib/analytics';
import { useAuth } from '@/lib/auth';
import { userApi } from '@/lib/api';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { add, open: openCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setActiveImg(0);
    setQty(1);
    setWishlisted(false);
    let stale = false;
    Promise.all([fetchProductById(id), fetchProducts()])
      .then(([p, all]) => {
        if (stale) return;
        setProduct(p);
        setRelated(all.filter((x) => x._id !== id).slice(0, 3));
        setLoading(false);
        if (p) {
          viewItem({ id: p._id, name: p.name, price: p.salePrice || p.price, category: p.category });
        }
      })
      .catch(() => {
        if (stale) return;
        setProduct(null);
        setLoading(false);
      });
    return () => {
      stale = true;
      if (addedTimer.current) clearTimeout(addedTimer.current);
    };
  }, [id]);

  useEffect(() => {
    if (!user) {
      setWishlisted(false);
      return;
    }
    userApi
      .getWishlist()
      .then((d) => {
        const list = (d.wishlist || []) as { _id: string }[];
        setWishlisted(list.some((w) => String(w._id) === id));
      })
      .catch(() => {});
  }, [user, id]);

  useEffect(() => {
    if (!product) return;
    if (product.video) setActiveImg(-1);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const images = product.images || [];
    if (images.length <= 1) return;
    if (activeImg === -1) return;
    const timer = setInterval(() => {
      setActiveImg((prev) => {
        const next = (prev + 1) % images.length;
        if (next === 0 && product.video) return -1;
        return next;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [product, activeImg]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center font-mono-hud text-xs text-[#9b978e]">
        LOADING TELEMETRY…
      </div>
    );
  }
  if (!product) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#0a0a0b] px-4">
        <div className="text-center">
          <div className="font-mono-hud text-xs text-[#ff4f1f] mb-2">( 404 )</div>
          <h1 className="font-display text-3xl font-extrabold uppercase text-[#ece8df]">PRODUCT NOT FOUND</h1>
          <Link
            to="/"
            className="mt-6 inline-flex items-center rounded-full bg-[#ff4f1f] px-6 py-2.5 font-mono-hud text-xs font-bold text-[#0a0a0b]"
          >
            BACK TO HOME
          </Link>
        </div>
      </div>
    );
  }

  const handleAdd = () => {
    add(product, qty);
    openCart();
    setAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 2000);
  };

  const handleWishlist = () => {
    if (!user) {
      window.location.href = '/auth';
      return;
    }
    if (!product) return;
    if (wishlisted) {
      userApi.removeFromWishlist(product._id).then(() => setWishlisted(false)).catch(() => {});
    } else {
      userApi.addToWishlist(product._id).then(() => setWishlisted(true)).catch(() => {});
    }
  };

  const images = product.images || [];
  const totalSlides = (images.length || 0) + (product.video ? 1 : 0);
  const safeActive = activeImg >= images.length ? 0 : activeImg;

  const goLeft = () => {
    setActiveImg((prev) => {
      if (prev <= 0) return images.length - 1;
      return prev - 1;
    });
  };
  const goRight = () => {
    setActiveImg((prev) => {
      if (product.video && prev === -1) return 0;
      return (prev + 1) % images.length;
    });
  };

  return (
    <div className="mx-auto max-w-[1380px] px-3 sm:px-6 py-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex min-w-0 items-center gap-2 font-mono-hud text-[10px] text-[#9b978e] overflow-hidden">
        <Link to="/" className="shrink-0 hover:text-[#ff4f1f] transition">
          HOME
        </Link>
        <ChevronRight className="h-3 w-3 shrink-0" />
        <Link to={`/category/${encodeURIComponent(product.category)}`} className="shrink-0 hover:text-[#ff4f1f] transition">
          {product.category}
        </Link>
        <ChevronRight className="h-3 w-3 shrink-0" />
        <span className="truncate text-[#ece8df]">{product.name}</span>
      </div>

      {/* Main 2-Column Hardware Showcase */}
      <section className="grid gap-10 pb-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div
            className="viewfinder-card relative flex h-[320px] sm:h-[440px] items-center justify-center overflow-hidden rounded-3xl border border-[#2a2b2f] bg-dot-matrix"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 50%, rgba(255, 79, 31, 0.16), transparent 65%), radial-gradient(rgba(236, 232, 223, 0.1) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 16px 16px',
            }}
          >
            {product.video && activeImg === -1 ? (
              <video
                ref={videoRef}
                key={product.video}
                src={getImageUrl(product.video)}
                controls
                className="h-full w-full object-contain"
                autoPlay
                muted
                playsInline
                onEnded={() => setActiveImg(0)}
              />
            ) : images.length > 0 ? (
              <img src={getImageUrl(images[safeActive])} alt={product.name} className="h-full w-full object-contain p-4" />
            ) : (
              <MemoryStick className="h-24 w-24 text-[#3d3e43]" />
            )}

            {totalSlides > 1 && (
              <>
                <button
                  onClick={goLeft}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 rounded-full border border-[#2a2b2f] bg-[#0a0a0b]/85 p-2 text-[#ece8df] hover:border-[#ff4f1f] transition"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={goRight}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 rounded-full border border-[#2a2b2f] bg-[#0a0a0b]/85 p-2 text-[#ece8df] hover:border-[#ff4f1f] transition"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-1.5">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`h-1.5 rounded-full transition ${i === activeImg ? 'bg-[#ff4f1f] w-6' : 'bg-[#ece8df]/40 w-2'}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {(images.length > 1 || product.video) && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {product.video && (
                <button
                  onClick={() => setActiveImg(-1)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border transition flex items-center justify-center bg-[#131315] font-mono-hud text-[9px] text-[#ff4f1f] ${
                    activeImg === -1 ? 'border-[#ff4f1f]' : 'border-[#2a2b2f] opacity-60 hover:opacity-100'
                  }`}
                >
                  ▶ VID
                </button>
              )}
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-dot-matrix transition ${
                    i === activeImg ? 'border-[#ff4f1f]' : 'border-[#2a2b2f] opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={getImageUrl(img)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center gap-2.5 font-mono-hud text-[11px] text-[#ff4f1f]">
            <span>{product.category}</span>
            <span>·</span>
            <span>{(product.condition || 'refurbished').toUpperCase()}</span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold uppercase leading-[0.98] text-[#ece8df]">
            {product.name}
          </h1>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            {product.salePrice && product.salePrice > 0 ? (
              <>
                <span className="font-display text-3xl sm:text-4xl font-extrabold text-[#ff4f1f]">
                  {formatINR(product.salePrice)}
                </span>
                <span className="font-mono text-lg text-[#5c5a55] line-through">{formatINR(product.price)}</span>
                <span className="rounded-full bg-[#ff4f1f] px-3 py-0.5 font-mono-hud text-[10px] font-bold text-[#0a0a0b]">
                  -{product.price > 0 && product.salePrice <= product.price ? Math.round((1 - product.salePrice / product.price) * 100) : 0}% OFF
                </span>
              </>
            ) : (
              <span className="font-display text-3xl sm:text-4xl font-extrabold text-[#ece8df]">
                {formatINR(product.price)}
              </span>
            )}
          </div>
          <p className="mt-1 font-mono text-[11px] text-[#9b978e]">INCLUSIVE OF ALL TAXES (GST)</p>

          <div
            className={`mt-5 inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1 font-mono-hud text-[10px] ${
              product.stock > 0
                ? 'border-[#ff4f1f]/40 bg-[#ff4f1f]/10 text-[#ff4f1f]'
                : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}
          >
            {product.stock > 0 ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
            {product.stock > 0 ? `IN STOCK (${product.stock} UNITS)` : 'OUT OF STOCK'}
          </div>

          <p className="mt-6 text-sm sm:text-base leading-relaxed text-[#9b978e]">{product.description}</p>

          {product.specifications && product.specifications.length > 0 && (
            <div className="mt-8">
              <div className="mb-3 font-mono-hud text-[11px] text-[#9b978e]">TECHNICAL SPECIFICATIONS</div>
              <div className="divide-y divide-[#2a2b2f] overflow-hidden rounded-2xl border border-[#2a2b2f] bg-[#131315]">
                {product.specifications.map((spec, i) => (
                  <div key={i} className="flex px-4 py-3 text-sm">
                    <span className="w-1/2 font-mono text-xs text-[#9b978e] uppercase">{spec.name}</span>
                    <span className="w-1/2 font-medium text-[#ece8df]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {product.stock > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-full border border-[#2a2b2f] bg-[#131315] p-1">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#9b978e] hover:text-[#ff4f1f] transition"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-bold text-[#ece8df]">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#9b978e] hover:text-[#ff4f1f] transition"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={handleAdd}
                className="inline-flex min-w-[180px] flex-1 items-center justify-center gap-2 rounded-full bg-[#ff4f1f] px-6 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] transition hover:brightness-110"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" /> ADDED TO CART
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" /> ADD TO CART
                  </>
                )}
              </button>
              <button
                onClick={handleWishlist}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
                  wishlisted
                    ? 'border-[#ff4f1f] bg-[#ff4f1f]/15 text-[#ff4f1f]'
                    : 'border-[#2a2b2f] bg-[#131315] text-[#9b978e] hover:border-[#ff4f1f] hover:text-[#ff4f1f]'
                }`}
              >
                <Heart className={`h-5 w-5 ${wishlisted ? 'fill-[#ff4f1f]' : ''}`} />
              </button>
            </div>
          )}

          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#2a2b2f] pt-6">
            {[
              { icon: Truck, t: 'FREE PAN-INDIA SHIPPING' },
              { icon: Shield, t: '72H BENCH TESTED' },
            ].map((b) => (
              <div key={b.t} className="flex items-center gap-2.5 font-mono-hud text-[10px] text-[#9b978e]">
                <b.icon className="h-4 w-4 text-[#ff4f1f]" />
                <span>{b.t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-[#2a2b2f] pt-12 pb-16">
          <div className="font-mono-hud text-xs text-[#9b978e] mb-2">( SIMILAR HARDWARE )</div>
          <h2 className="mb-8 font-display text-2xl sm:text-4xl font-extrabold uppercase text-[#ece8df]">
            YOU MIGHT ALSO LIKE
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => {
              const eff = p.salePrice && p.salePrice > 0 ? p.salePrice : p.price;
              return (
                <Link
                  key={p._id}
                  to={`/product/${p._id}`}
                  className="group flex flex-col rounded-2xl border border-[#2a2b2f] bg-[#131315] p-4 transition hover:border-[#ff4f1f]"
                >
                  <div className="aspect-square flex items-center justify-center overflow-hidden rounded-xl border border-[#2a2b2f] bg-dot-matrix mb-4">
                    {p.images?.[0] ? (
                      <img src={getImageUrl(p.images[0])} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition" />
                    ) : (
                      <MemoryStick className="h-14 w-14 text-[#3d3e43]" />
                    )}
                  </div>
                  <div className="font-mono-hud text-[10px] text-[#9b978e]">{p.category}</div>
                  <h3 className="mt-1 font-display text-base font-bold uppercase line-clamp-2 text-[#ece8df] group-hover:text-[#ff4f1f] transition">
                    {p.name}
                  </h3>
                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#2a2b2f]/60">
                    <div>
                      <span className="font-mono text-sm font-bold text-[#ece8df]">{formatINR(eff)}</span>
                      {p.salePrice && p.salePrice > 0 && (
                        <span className="ml-2 font-mono text-xs text-[#5c5a55] line-through">{formatINR(p.price)}</span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono-hud text-[10px] text-[#ff4f1f]">
                      VIEW <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

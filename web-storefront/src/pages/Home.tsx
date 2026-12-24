import { Link } from 'react-router-dom';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Cpu,
  Fan,
  CircuitBoard,
  MemoryStick,
  HardDrive,
  MonitorSmartphone,
  Power,
  Box,
  Monitor,
  Keyboard,
  Headphones,
  Laptop,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowRight,
  Check,
  ShoppingCart,
} from 'lucide-react';
import { fetchProducts, fetchCategories, fetchFeaturedProducts } from '@/data/products';
import { useCart, formatINR } from '@/lib/cart';
import { getImageUrl } from '@/lib/utils';
import type { Product } from '@/types';
import { FeaturedCardSkeleton, ProductCardSkeleton } from '@/components/Skeleton';
import api from '@/lib/api';

const catIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Processor: Cpu,
  'CPU Cooler': Fan,
  Motherboard: CircuitBoard,
  RAM: MemoryStick,
  GPU: MonitorSmartphone,
  Storage: HardDrive,
  PSU: Power,
  Case: Box,
  Monitor: Monitor,
  Peripherals: Keyboard,
  Accessories: Headphones,
  Laptop: Laptop,
};

function CountdownCells({ endsAt }: { endsAt: string }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const diff = Math.max(0, new Date(endsAt).getTime() - now.getTime());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

  if (diff <= 0) {
    return (
      <div className="inline-flex items-center rounded-full border border-red-500/40 bg-red-500/10 px-4 py-1.5 font-mono-hud text-xs text-red-400">
        DROP ENDED
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2 max-w-sm">
      {[
        { label: 'DAYS', val: String(d).padStart(2, '0') },
        { label: 'HOURS', val: String(h).padStart(2, '0') },
        { label: 'MIN', val: String(m).padStart(2, '0') },
        { label: 'SEC', val: String(s).padStart(2, '0') },
      ].map((cell) => (
        <div key={cell.label} className="rounded-xl border border-[#2a2b2f] bg-[#0a0a0b] p-3 text-center">
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#ece8df]">{cell.val}</div>
          <div className="font-mono-hud text-[9px] text-[#9b978e] mt-1">{cell.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState({ products: false, featured: false });
  const [visibleCount, setVisibleCount] = useState(8);
  const [banners, setBanners] = useState<string[]>([]);
  const [bannerIdx, setBannerIdx] = useState(0);
  const bannerTimer = useRef<ReturnType<typeof setInterval>>(undefined);
  const bannerLength = banners.length;
  const { add, open: openCart } = useCart();

  const condition = localStorage.getItem('primex_condition') || 'refurbished';

  const nextBanner = useCallback(() => setBannerIdx((p) => (p + 1) % bannerLength), [bannerLength]);
  const prevBanner = useCallback(() => setBannerIdx((p) => (p - 1 + bannerLength) % bannerLength), [bannerLength]);

  useEffect(() => {
    api.get('/settings/public/banners').then((r) => {
      if (Array.isArray(r.data) && r.data.length > 0) setBanners(r.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (banners.length < 2) return;
    bannerTimer.current = setInterval(nextBanner, 3500);
    return () => clearInterval(bannerTimer.current);
  }, [banners.length, nextBanner]);

  useEffect(() => {
    fetchProducts().then((d) => {
      setProducts(d);
      setLoaded((p) => ({ ...p, products: true }));
    });
  }, []);

  useEffect(() => {
    fetchCategories(condition).then(setCategories);
  }, [condition]);

  useEffect(() => {
    fetchFeaturedProducts().then((d) => {
      setFeatured(d);
      setLoaded((p) => ({ ...p, featured: true }));
    });
  }, []);

  useEffect(() => {
    if (loaded.products && loaded.featured) setLoading(false);
  }, [loaded]);

  const filtered: Product[] = activeCat ? products.filter((p) => p.category === activeCat) : products;
  const primaryDeal = featured[0] || products[0];

  const handleQuickAdd = (e: React.MouseEvent, p: Product) => {
    e.preventDefault();
    e.stopPropagation();
    if (p.stock <= 0) return;
    add(p);
    openCart();
  };

  return (
    <div className="bg-[#0a0a0b] text-[#ece8df]">
      {/* ================= HERO SECTION ================= */}
      <section className="px-3 sm:px-6 pt-2 pb-8">
        <div
          className="relative mx-auto max-w-[1380px] overflow-hidden rounded-3xl border border-[#2a2b2f] bg-grid-hud"
          style={{ backgroundImage: 'radial-gradient(circle at 50% 45%, rgba(184, 54, 15, 0.34), rgba(10, 10, 11, 0.92) 60%), linear-gradient(to right, rgba(42,43,47,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(42,43,47,0.28) 1px, transparent 1px)', backgroundSize: '100% 100%, 64px 64px, 64px 64px' }}
        >
          {/* Top HUD Metadata Bar */}
          <div className="flex items-center justify-between border-b border-[#2a2b2f]/80 px-5 sm:px-8 py-4 font-mono-hud text-[10px] sm:text-[11px] text-[#9b978e]">
            <span>(EST. 2019) · AHMEDABAD, IN</span>
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline">(CUSTOM RIGS &amp; GPUS)</span>
              <span className="text-[#ece8df]">X 0000 / Y 0000</span>
            </div>
          </div>

          {/* Center Massive Backdrop Wordmark + Hardware Centerpiece */}
          <div className="relative flex min-h-[420px] sm:min-h-[500px] flex-col items-center justify-center px-4 py-12 text-center">
            <div
              className="pointer-events-none select-none font-display text-[20vw] sm:text-[17vw] lg:text-[210px] font-extrabold leading-none tracking-tighter text-[#ece8df]/[0.07] uppercase"
              aria-hidden="true"
            >
              PRIMEX
            </div>

            {/* Centerpiece Logo / Featured Visual */}
            <div className="relative z-10 -mt-12 sm:-mt-20 mb-6 flex flex-col items-center">
              <div className="relative flex h-36 w-36 sm:h-48 sm:w-48 items-center justify-center rounded-full border border-[#ff4f1f]/40 bg-[#131315]/90 p-2 shadow-[0_0_80px_-10px_rgba(255,79,31,0.55)]">
                <img
                  src="/primex-logo.jpeg"
                  alt="PrimeX Technologies"
                  className="h-full w-full rounded-full object-cover"
                />
                <span className="absolute -top-2 -right-2 rounded-full bg-[#ff4f1f] px-2.5 py-0.5 font-mono-hud text-[9px] font-bold text-[#0a0a0b]">
                  LIVE
                </span>
              </div>
            </div>

            {/* Bottom 3-Column Hero Controls */}
            <div className="relative z-10 mt-4 grid w-full items-end gap-6 lg:grid-cols-12 px-2 sm:px-6">
              {/* Bottom Left: Drop Indicator */}
              <div className="hidden lg:flex lg:col-span-3 items-center gap-3 text-left">
                <a href="#hot-deals" className="group flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#ff4f1f] font-mono text-xs font-bold text-[#ff4f1f] group-hover:bg-[#ff4f1f] group-hover:text-[#0a0a0b] transition">
                    {String(featured.length || 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="font-mono-hud text-[10px] text-[#ff4f1f]">HOT DEALS / DROPS</div>
                    <div className="font-mono-hud text-[11px] text-[#ece8df] group-hover:underline">LIVE NOW →</div>
                  </div>
                </a>
              </div>

              {/* Bottom Center: Main Headline + CTAs */}
              <div className="lg:col-span-6 flex flex-col items-center text-center">
                <div className="font-mono-hud text-[11px] text-[#9b978e] mb-2">( PRECISION HARDWARE )</div>
                <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold uppercase leading-[0.95] tracking-tight text-[#ece8df]">
                  MACHINES FOR THE LONG GAME
                </h1>
                <p className="mt-3 max-w-lg text-sm sm:text-base text-[#9b978e]">
                  Custom gaming rigs, stress-tested GPUs, and enterprise workstations built for creators and pros across India.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to={`/category/all?condition=${condition}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#ff4f1f] px-7 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] hover:brightness-110 transition shadow-[var(--shadow-glow)]"
                  >
                    SHOP THE LINEUP <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/sell"
                    className="inline-flex items-center gap-2 rounded-full border border-[#3d3e43] bg-[#131315]/80 px-6 py-3.5 font-mono-hud text-xs text-[#ece8df] hover:border-[#ff4f1f] hover:text-[#ff4f1f] transition"
                  >
                    [ SELL YOUR HARDWARE ]
                  </Link>
                </div>
              </div>

              {/* Bottom Right: Analog Telemetry Gauge */}
              <div className="hidden lg:flex lg:col-span-3 justify-end">
                <div className="flex flex-col items-center rounded-2xl border border-[#2a2b2f] bg-[#131315]/85 px-5 py-3">
                  <svg viewBox="0 0 100 58" className="h-12 w-24" aria-hidden="true">
                    <path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="#2a2b2f" strokeWidth="6" strokeLinecap="round" />
                    <path d="M62 12 A40 40 0 0 1 90 50" fill="none" stroke="#ff4f1f" strokeWidth="6" strokeLinecap="round" />
                    <line x1="50" y1="50" x2="78" y2="24" stroke="#ece8df" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="50" cy="50" r="4" fill="#ff4f1f" />
                  </svg>
                  <div className="font-mono-hud text-[10px] text-[#ece8df]">72H TESTED</div>
                  <div className="font-mono-hud text-[9px] text-[#9b978e]">PRIME BENCHMARK</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= DYNAMIC BANNERS SLIDER ================= */}
      {banners.length > 0 && (
        <section className="mx-auto max-w-[1380px] px-3 sm:px-6 pb-10">
          <div className="viewfinder-card relative overflow-hidden rounded-3xl border border-[#2a2b2f] bg-[#131315]">
            <div className="relative aspect-[2/1] md:aspect-[2.6/1]">
              {banners.map((b, i) => (
                <img
                  key={i}
                  src={getImageUrl(b)}
                  alt={`PrimeX Banner ${i + 1}`}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                    i === bannerIdx ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ))}
            </div>
            {banners.length > 1 && (
              <>
                <button
                  onClick={prevBanner}
                  aria-label="Previous banner"
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#2a2b2f] bg-[#0a0a0b]/80 text-[#ece8df] hover:border-[#ff4f1f] transition"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={nextBanner}
                  aria-label="Next banner"
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#2a2b2f] bg-[#0a0a0b]/80 text-[#ece8df] hover:border-[#ff4f1f] transition"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                  {banners.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setBannerIdx(i)}
                      className={`h-1.5 rounded-full transition ${
                        i === bannerIdx ? 'w-7 bg-[#ff4f1f]' : 'w-2 bg-[#ece8df]/40 hover:bg-[#ece8df]/70'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* ================= (01) THE LINEUP (ALL PRODUCTS) ================= */}
      <section id="products" className="mx-auto max-w-[1380px] px-3 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2a2b2f] pb-6 mb-8">
          <div>
            <div className="font-mono-hud text-xs text-[#9b978e] mb-2">(01) HARDWARE CATALOG</div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
              {activeCat ?? 'THE LINEUP'}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {activeCat && (
              <button
                onClick={() => setActiveCat(null)}
                className="rounded-full border border-[#ff4f1f] px-4 py-1.5 font-mono-hud text-[11px] text-[#ff4f1f] hover:bg-[#ff4f1f] hover:text-[#0a0a0b] transition"
              >
                CLEAR FILTER ×
              </button>
            )}
            <Link
              to={`/category/all?condition=${condition}`}
              className="font-mono-hud text-xs text-[#ece8df] hover:text-[#ff4f1f] transition"
            >
              ALL PRODUCTS [{products.length}] →
            </Link>
          </div>
        </div>

        {/* Category Filter Chips */}
        {categories.length > 0 && (
          <div className="mb-8 flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
            <button
              onClick={() => setActiveCat(null)}
              className={`shrink-0 rounded-full border px-4 py-1.5 font-mono-hud text-[10px] transition ${
                !activeCat
                  ? 'border-[#ff4f1f] bg-[#ff4f1f] text-[#0a0a0b] font-bold'
                  : 'border-[#2a2b2f] bg-[#131315] text-[#9b978e] hover:text-[#ece8df]'
              }`}
            >
              ALL [{products.length}]
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCat(cat)}
                className={`shrink-0 rounded-full border px-4 py-1.5 font-mono-hud text-[10px] transition ${
                  activeCat === cat
                    ? 'border-[#ff4f1f] bg-[#ff4f1f] text-[#0a0a0b] font-bold'
                    : 'border-[#2a2b2f] bg-[#131315] text-[#9b978e] hover:text-[#ece8df]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#2a2b2f] p-14 text-center font-mono-hud text-xs text-[#9b978e]">
            NO PRODUCTS FOUND{activeCat ? ` IN ${activeCat.toUpperCase()}` : ''}.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filtered.slice(0, visibleCount).map((p) => {
              const effectivePrice = p.salePrice && p.salePrice > 0 ? p.salePrice : p.price;
              const isNew = p.condition === 'new';
              return (
                <Link
                  key={p._id}
                  to={`/product/${p._id}`}
                  className="group flex flex-col rounded-2xl border border-[#2a2b2f] bg-[#131315] p-4 transition duration-200 hover:border-[#ff4f1f]"
                >
                  {/* Square Dot-Matrix Product Render Well */}
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#2a2b2f]/80 bg-dot-matrix flex items-center justify-center mb-4">
                    <span
                      className={`absolute left-3 top-3 z-10 rounded-full px-2.5 py-0.5 font-mono-hud text-[9px] font-bold ${
                        p.stock <= 0
                          ? 'bg-[#2a2b2f] text-[#9b978e]'
                          : p.salePrice && p.salePrice > 0
                            ? 'bg-[#ff4f1f] text-[#0a0a0b]'
                            : 'border border-[#3d3e43] bg-[#0a0a0b]/80 text-[#ece8df]'
                      }`}
                    >
                      {p.stock <= 0 ? 'SOLD OUT' : p.salePrice && p.salePrice > 0 ? 'HOT DEAL' : isNew ? 'NEW' : 'REFURB'}
                    </span>
                    {p.images?.[0] ? (
                      <img
                        src={getImageUrl(p.images[0])}
                        alt={p.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <MemoryStick className="h-14 w-14 text-[#3d3e43]" strokeWidth={1.2} />
                    )}
                  </div>

                  {/* Metadata + Title */}
                  <div className="font-mono-hud text-[10px] text-[#9b978e]">{p.category || 'HARDWARE'}</div>
                  <h3 className="mt-1 font-display text-base font-bold uppercase leading-snug text-[#ece8df] line-clamp-2 group-hover:text-[#ff4f1f] transition">
                    {p.name}
                  </h3>

                  {/* Bottom Price + BUY Pill */}
                  <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#2a2b2f]/60">
                    <div>
                      <div className="font-mono text-sm font-bold text-[#ece8df]">{formatINR(effectivePrice)}</div>
                      {p.salePrice && p.salePrice > 0 ? (
                        <div className="font-mono text-[10px] text-[#5c5a55] line-through">{formatINR(p.price)}</div>
                      ) : (
                        <div className="font-mono-hud text-[9px] text-[#5c5a55]">
                          {p.stock > 0 ? 'IN STOCK' : 'OUT OF STOCK'}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={(e) => handleQuickAdd(e, p)}
                      disabled={p.stock <= 0}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono-hud text-[10px] transition ${
                        p.stock > 0
                          ? 'border-[#3d3e43] bg-[#0a0a0b] text-[#ece8df] hover:border-[#ff4f1f] hover:bg-[#ff4f1f] hover:text-[#0a0a0b]'
                          : 'border-[#2a2b2f] text-[#5c5a55] cursor-not-allowed'
                      }`}
                    >
                      {p.stock > 0 ? (
                        <>
                          BUY <ArrowUpRight className="h-3 w-3" />
                        </>
                      ) : (
                        'SOLD OUT'
                      )}
                    </button>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!loading && visibleCount < filtered.length && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => setVisibleCount((c) => c + 8)}
              className="rounded-full border border-[#3d3e43] bg-[#131315] px-8 py-3 font-mono-hud text-xs text-[#ece8df] hover:border-[#ff4f1f] hover:text-[#ff4f1f] transition"
            >
              LOAD MORE [{filtered.length - visibleCount} LEFT]
            </button>
          </div>
        )}
      </section>

      {/* ================= (02) HOT DEALS — FEATURED DROP ================= */}
      {(featured.length > 0 || loading) && (
        <section id="hot-deals" className="mx-auto max-w-[1380px] px-3 sm:px-6 py-12 sm:py-16">
          <div className="flex items-end justify-between border-b border-[#2a2b2f] pb-6 mb-8">
            <div>
              <div className="font-mono-hud text-xs text-[#ff4f1f] mb-2">(02) LIMITED TIME OFFERS</div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
                HOT DEALS &amp; DROPS
              </h2>
            </div>
            <Link
              to={`/category/all?condition=${condition}`}
              className="font-mono-hud text-xs text-[#9b978e] hover:text-[#ff4f1f] transition hidden sm:inline"
            >
              VIEW ALL DEALS →
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <FeaturedCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <>
              {primaryDeal && (
                <div className="grid gap-6 lg:grid-cols-12 items-center rounded-3xl border border-[#2a2b2f] bg-[#131315] p-6 sm:p-10 mb-6">
                  {/* Left Column: Details + Countdown */}
                  <div className="lg:col-span-6 space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#ff4f1f]/40 bg-[#ff4f1f]/10 px-3.5 py-1 font-mono-hud text-[10px] text-[#ff4f1f]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#ff4f1f] animate-pulse-dot" />
                      FEATURED DROP · {primaryDeal.category}
                    </div>
                    <h3 className="font-display text-2xl sm:text-4xl font-extrabold uppercase text-[#ece8df] leading-tight">
                      {primaryDeal.name}
                    </h3>
                    <p className="text-sm sm:text-base text-[#9b978e] line-clamp-3">
                      {primaryDeal.description ||
                        'Benchmarked and stress-tested by PrimeX engineers. Ready for immediate dispatch with insured PAN-India delivery.'}
                    </p>

                    {primaryDeal.dealEndsAt && <CountdownCells endsAt={primaryDeal.dealEndsAt} />}

                    <div className="flex flex-wrap items-baseline gap-3">
                      <span className="font-display text-3xl font-extrabold text-[#ff4f1f]">
                        {formatINR(primaryDeal.salePrice && primaryDeal.salePrice > 0 ? primaryDeal.salePrice : primaryDeal.price)}
                      </span>
                      {primaryDeal.salePrice && primaryDeal.salePrice > 0 && (
                        <>
                          <span className="font-mono text-base text-[#5c5a55] line-through">
                            {formatINR(primaryDeal.price)}
                          </span>
                          <span className="rounded-full bg-[#ff4f1f] px-2.5 py-0.5 font-mono-hud text-[10px] font-bold text-[#0a0a0b]">
                            SAVE {Math.round((1 - primaryDeal.salePrice / primaryDeal.price) * 100)}%
                          </span>
                        </>
                      )}
                    </div>

                    {/* Segmented Progress Bar */}
                    <div>
                      <div className="flex justify-between font-mono-hud text-[10px] text-[#9b978e] mb-2">
                        <span>STOCK STATUS</span>
                        <span>{primaryDeal.stock > 0 ? `${primaryDeal.stock} UNITS AVAILABLE` : 'SOLD OUT'}</span>
                      </div>
                      <div className="grid grid-cols-10 gap-1">
                        {Array.from({ length: 10 }).map((_, idx) => (
                          <div
                            key={idx}
                            className={`h-2 rounded-sm ${idx < 7 ? 'bg-[#ff4f1f]' : 'bg-[#2a2b2f]'}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <Link
                        to={`/product/${primaryDeal._id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#ff4f1f] px-7 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] hover:brightness-110 transition"
                      >
                        CLAIM THIS DEAL <ArrowRight className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={(e) => handleQuickAdd(e, primaryDeal)}
                        disabled={primaryDeal.stock <= 0}
                        className="inline-flex items-center gap-2 rounded-full border border-[#3d3e43] px-6 py-3.5 font-mono-hud text-xs text-[#ece8df] hover:border-[#ff4f1f] transition"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" /> ADD TO CART
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Viewfinder Product Frame */}
                  <Link
                    to={`/product/${primaryDeal._id}`}
                    className="lg:col-span-6 viewfinder-card relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-[#2a2b2f] bg-dot-matrix"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 50% 50%, rgba(255, 79, 31, 0.22), transparent 65%), radial-gradient(rgba(236, 232, 223, 0.1) 1px, transparent 1px)',
                      backgroundSize: '100% 100%, 16px 16px',
                    }}
                  >
                    {primaryDeal.images?.[0] ? (
                      <img
                        src={getImageUrl(primaryDeal.images[0])}
                        alt={primaryDeal.name}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <MemoryStick className="h-24 w-24 text-[#ff4f1f]/60" />
                    )}
                    <div className="absolute bottom-4 left-4 z-10 rounded-full border border-[#2a2b2f] bg-[#0a0a0b]/85 px-3.5 py-1.5 font-mono-hud text-[10px] text-[#ece8df]">
                      {primaryDeal.category} · {(primaryDeal.condition || 'refurbished').toUpperCase()}
                    </div>
                  </Link>
                </div>
              )}

              {/* Remaining Hot Deal Cards */}
              {featured.length > 1 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {featured.slice(1, 5).map((p) => (
                    <Link
                      key={p._id}
                      to={`/product/${p._id}`}
                      className="group flex flex-col rounded-2xl border border-[#2a2b2f] bg-[#131315] p-4 hover:border-[#ff4f1f] transition"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-xl border border-[#2a2b2f] bg-dot-matrix mb-3 flex items-center justify-center">
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-[#ff4f1f] px-2 py-0.5 font-mono-hud text-[9px] font-bold text-[#0a0a0b]">
                          HOT
                        </span>
                        {p.images?.[0] ? (
                          <img src={getImageUrl(p.images[0])} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition" />
                        ) : (
                          <MemoryStick className="h-12 w-12 text-[#3d3e43]" />
                        )}
                      </div>
                      <h4 className="font-display text-sm font-bold uppercase text-[#ece8df] line-clamp-2">{p.name}</h4>
                      <div className="mt-auto pt-3 flex items-baseline gap-2">
                        <span className="font-mono text-sm font-bold text-[#ff4f1f]">
                          {formatINR(p.salePrice && p.salePrice > 0 ? p.salePrice : p.price)}
                        </span>
                        {p.salePrice && p.salePrice > 0 && (
                          <span className="font-mono text-xs text-[#5c5a55] line-through">{formatINR(p.price)}</span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* ================= (03) SHOP BY CATEGORY (INVERTED WARM BONE SECTION) ================= */}
      <section className="section-bone py-16 sm:py-24 px-3 sm:px-6">
        <div className="mx-auto max-w-[1380px]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <div className="font-mono-hud text-xs text-[#5c5a55] mb-2">(03) BUILD YOUR RIG</div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#0a0a0b]">
                EXPLORE CATEGORIES
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#0a0a0b]/70">
              Every verified component you need to assemble a custom workstation or championship gaming rig.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((c, idx) => {
              const Icon = catIcons[c] || Box;
              return (
                <Link
                  key={c}
                  to={`/category/${encodeURIComponent(c)}?condition=${condition}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#0a0a0b]/15 bg-[#e2ddd1] p-4 transition hover:border-[#ff4f1f]"
                >
                  <div className="flex items-center justify-between font-mono-hud text-[10px] text-[#5c5a55] mb-3">
                    <span>{String(idx + 1).padStart(2, '0')} COMPONENT</span>
                    <ArrowUpRight className="h-4 w-4 text-[#0a0a0b] group-hover:text-[#ff4f1f] transition" />
                  </div>
                  <div className="flex h-32 items-center justify-center rounded-xl bg-dot-matrix text-[#ece8df] group-hover:text-[#ff4f1f] transition mb-3">
                    <Icon className="h-10 w-10" />
                  </div>
                  <div className="font-display text-base font-extrabold uppercase text-[#0a0a0b]">{c}</div>
                </Link>
              );
            })}
          </div>

          {/* Hairline Rule + Bottom CTA */}
          <div className="mt-10 pt-8 border-t border-[#0a0a0b]/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono-hud text-xs text-[#0a0a0b]">
                {categories.length} HARDWARE CATEGORIES AVAILABLE
              </span>
              <span className="rounded-full bg-[#ff4f1f] px-3 py-1 font-mono-hud text-[10px] font-bold text-[#0a0a0b]">
                FREE PAN-INDIA SHIPPING
              </span>
            </div>
            <Link
              to="/categories"
              className="inline-flex items-center gap-2 rounded-full bg-[#0a0a0b] px-7 py-3.5 font-mono-hud text-xs font-bold text-[#ece8df] hover:bg-[#ff4f1f] hover:text-[#0a0a0b] transition"
            >
              BROWSE ALL CATEGORIES <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= STORY BANNER ================= */}
      <section className="px-3 sm:px-6 py-16 sm:py-24">
        <div
          className="mx-auto max-w-[1380px] rounded-3xl border border-[#2a2b2f] px-6 sm:px-12 py-16 sm:py-24 text-center"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(184, 54, 15, 0.38), rgba(19, 19, 21, 0.95) 68%), #131315',
          }}
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center justify-between border-b border-[#2a2b2f] pb-4 mb-10 font-mono-hud text-xs text-[#9b978e]">
              <span>(2019)</span>
              <span>PRIMEX ENGINEERING</span>
              <span>(2026)</span>
            </div>

            <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase leading-[0.95] text-[#ece8df]">
              BUILT FOR <br />
              THE <span className="font-editorial lowercase text-[#ff4f1f] px-1">long</span> <br />
              GAME
            </h2>

            <div className="border-t border-[#2a2b2f] pt-8 mt-10">
              <div className="font-mono-hud text-[11px] text-[#9b978e] mb-3">( STORY )</div>
              <p className="mx-auto max-w-xl font-mono-hud text-xs sm:text-sm leading-relaxed text-[#ece8df]/90">
                MACHINES, NOT TOYS. SEVEN YEARS OF CUSTOM RIGS AND TESTED HARDWARE ENGINEERED TO OUTLAST GENERATIONS.
              </p>
              <Link
                to="/contact"
                className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#3d3e43] px-6 py-3 font-mono-hud text-xs text-[#ece8df] hover:border-[#ff4f1f] hover:text-[#ff4f1f] transition"
              >
                [ TALK TO AN ENGINEER ]
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= (04) MEASURED, NOT MARKETED ================= */}
      <section className="mx-auto max-w-[1380px] px-3 sm:px-6 py-12 sm:py-16">
        <div className="mb-10">
          <div className="font-mono-hud text-xs text-[#9b978e] mb-2">(04) QUALITY TELEMETRY</div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
            MEASURED, NOT MARKETED
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#2a2b2f]">
          {[
            { idx: '01', metric: '72 HRS', desc: 'Thermal & FurMark burn-in stress testing on every GPU and rig.' },
            { idx: '02', metric: '10,000+', desc: 'Custom gaming PCs & workstations delivered across India.' },
            { idx: '03', metric: '100%', desc: 'Verified serial numbers, GST invoicing & genuine silicon.' },
            { idx: '04', metric: 'PAN INDIA', desc: 'Insured express shipping with Shiprocket live AWB tracking.' },
          ].map((stat, i) => (
            <div
              key={stat.idx}
              className={`p-6 sm:p-8 ${i < 3 ? 'lg:border-r border-[#2a2b2f]' : ''} ${
                i < 2 ? 'border-b lg:border-b-0 border-[#2a2b2f]' : ''
              }`}
            >
              <div className="h-1 w-8 bg-[#ff4f1f] mb-6" />
              <div className="font-mono-hud text-[10px] text-[#9b978e] mb-2">{stat.idx}</div>
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#ece8df]">{stat.metric}</div>
              <p className="mt-3 text-xs sm:text-sm text-[#9b978e]">{stat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= (05) SELL YOUR HARDWARE (BUYBACK FLOW) ================= */}
      <section className="mx-auto max-w-[1380px] px-3 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <div className="font-mono-hud text-xs text-[#ff4f1f] mb-2">(05) BUYBACK PROGRAM</div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
              SELL YOUR OLD HARDWARE
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#9b978e]">
            Upgrading your rig? Submit your GPU, CPU, or full PC for an instant buyback evaluation and doorstep pickup.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: 'STEP 01',
              title: 'SELECT BRAND',
              perks: ['NVIDIA, AMD, Intel & more', 'GPUs, CPUs & full rigs'],
              highlight: false,
            },
            {
              step: 'STEP 02',
              title: 'CONDITION CHECK',
              perks: ['Transparent grading scale', 'Box & warranty bonus'],
              highlight: false,
            },
            {
              step: 'STEP 03',
              title: 'INSTANT QUOTE',
              perks: ['Fair market valuation', 'Zero hidden deductions'],
              highlight: false,
            },
            {
              step: 'STEP 04',
              title: 'PICKUP & PAY',
              perks: ['Free doorstep courier', 'Fast UPI / Bank payout'],
              highlight: true,
            },
          ].map((card) => (
            <div
              key={card.step}
              className={`rounded-2xl border p-6 bg-[#131315] flex flex-col justify-between ${
                card.highlight ? 'border-[#ff4f1f]' : 'border-[#2a2b2f]'
              }`}
            >
              <div>
                <div className="font-mono-hud text-[10px] text-[#ff4f1f] mb-2">{card.step}</div>
                <h3 className="font-display text-2xl font-extrabold uppercase text-[#ece8df] mb-5">{card.title}</h3>
                <ul className="space-y-2.5 text-sm text-[#9b978e]">
                  {card.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#ff4f1f] shrink-0" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/sell"
            className="inline-flex items-center gap-2 rounded-full bg-[#ff4f1f] px-7 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] hover:brightness-110 transition"
          >
            START SELLING NOW <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/sell/status"
            className="inline-flex items-center gap-2 rounded-full border border-[#3d3e43] px-6 py-3.5 font-mono-hud text-xs text-[#ece8df] hover:border-[#ff4f1f] transition"
          >
            TRACK BUYBACK LEAD
          </Link>
        </div>
      </section>

      {/* ================= (06) PLAYER REVIEWS ================= */}
      <section className="mx-auto max-w-[1380px] px-3 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <div className="font-mono-hud text-xs text-[#9b978e] mb-2">(06) VERIFIED BUILDERS</div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
              PLAYER REVIEWS
            </h2>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-[#2a2b2f] bg-[#131315] px-5 py-3">
            <span className="font-display text-3xl font-extrabold text-[#ece8df]">4.9</span>
            <div>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="h-2.5 w-2.5 rounded-xs bg-[#ff4f1f]" />
                ))}
              </div>
              <div className="font-mono-hud text-[10px] text-[#9b978e] mt-1">2,318+ VERIFIED ORDERS</div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              quote:
                'Ordered a refurbished RTX 3080 — arrived in anti-static foam with full stress-test temps under 68°C. Cleanest packaging in India.',
              author: 'ARJUN M.',
              meta: 'RTX 3080 · BENGALURU',
            },
            {
              quote:
                'Sold my old GTX 1660 Super through PrimeX and upgraded to a custom Ryzen 7 build. GST invoice and Shiprocket tracking were seamless.',
              author: 'ROHAN K.',
              meta: 'CUSTOM RIG · MUMBAI',
            },
            {
              quote:
                'Support team helped me match PSU wattage and motherboard clearance over WhatsApp before dispatch. Zero coil whine, rock solid.',
              author: 'DEVIKA S.',
              meta: 'WORKSTATION · PUNE',
            },
          ].map((rev) => (
            <div key={rev.author} className="rounded-2xl border border-[#2a2b2f] bg-[#131315] p-6 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className="h-2.5 w-2.5 rounded-xs bg-[#ff4f1f]" />
                  ))}
                </div>
                <p className="text-sm sm:text-base text-[#ece8df]/90 leading-relaxed">“{rev.quote}”</p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#2a2b2f] flex items-center justify-between font-mono-hud text-[10px]">
                <span className="text-[#ece8df]">{rev.author}</span>
                <span className="text-[#9b978e]">{rev.meta}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

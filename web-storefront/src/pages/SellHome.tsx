import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu,
  MonitorSmartphone,
  Laptop,
  Monitor,
  Box,
  Server,
  HardDrive,
  Power,
  ChevronRight,
  Zap,
  Shield,
  Coins,
  CircuitBoard,
  MemoryStick,
  Disc,
  Network,
  ArrowRight,
} from 'lucide-react';
import api from '@/lib/api';

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'Graphics Card (GPU)': MonitorSmartphone,
  Laptop: Laptop,
  'Desktop PC': Monitor,
  'Gaming PC': Monitor,
  'CPU Processor': Cpu,
  Motherboard: CircuitBoard,
  RAM: MemoryStick,
  SSD: Disc,
  HDD: HardDrive,
  'Power Supply': Power,
  Server: Server,
  'Networking Equipment': Network,
  'Complete Mining Rig': Box,
};

type SellProduct = {
  _id: string;
  name: string;
  icon: string;
  image: string;
  description: string;
  active: boolean;
  sortOrder: number;
};

export default function SellHome() {
  const [sellProducts, setSellProducts] = useState<SellProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/sell-data')
      .then((r) => {
        if (r.data?.categories?.length > 0) {
          const mapped = r.data.categories.map((c: any) => ({
            _id: c._id,
            name: c.name,
            icon: c.icon,
            image: c.image,
            description: c.description,
            active: c.active,
            sortOrder: c.sortOrder,
          }));
          setSellProducts(mapped);
        } else {
          api.get('/public/sell-products').then((r2) => setSellProducts(r2.data || [])).catch(() => setSellProducts([]));
        }
      })
      .catch(() => {
        api.get('/public/sell-products').then((r2) => setSellProducts(r2.data || [])).catch(() => setSellProducts([]));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#0a0a0b] text-[#ece8df]">
      {/* Hero */}
      <section className="px-3 sm:px-6 pt-2 pb-12">
        <div
          className="mx-auto max-w-[1380px] rounded-3xl border border-[#2a2b2f] p-6 sm:p-12 lg:p-16 grid items-center gap-10 lg:grid-cols-12"
          style={{
            backgroundImage:
              'radial-gradient(circle at 75% 45%, rgba(184, 54, 15, 0.35), rgba(10, 10, 11, 0.96) 62%), linear-gradient(to right, rgba(42,43,47,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(42,43,47,0.22) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 64px 64px, 64px 64px',
          }}
        >
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ff4f1f]/40 bg-[#ff4f1f]/10 px-3.5 py-1 font-mono-hud text-[10px] text-[#ff4f1f] mb-4">
              <Coins className="h-3.5 w-3.5" /> BUYBACK PROGRAM · INDIA
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[0.96] text-[#ece8df]">
              SELL YOUR USED <span className="text-[#ff4f1f]">HARDWARE</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm sm:text-base text-[#9b978e]">
              Get top market value for your GPUs, CPUs, laptops, and custom rigs. Free doorstep pickup across India after quote approval.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/sell/submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#ff4f1f] px-7 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] hover:brightness-110 transition"
              >
                GET INSTANT QUOTE <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                to="/sell/status"
                className="inline-flex items-center gap-2 rounded-full border border-[#3d3e43] bg-[#131315] px-6 py-3.5 font-mono-hud text-xs text-[#ece8df] hover:border-[#ff4f1f] transition"
              >
                TRACK SUBMISSION
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 max-w-md border-t border-[#2a2b2f] pt-6">
              {[
                { v: 'BEST', l: 'MARKET VALUE' },
                { v: 'FREE', l: 'PAN-INDIA PICKUP' },
                { v: '24-48H', l: 'PAYOUT TIME' },
              ].map((s) => (
                <div key={s.l}>
                  <div className="font-display text-xl sm:text-2xl font-extrabold text-[#ff4f1f]">{s.v}</div>
                  <div className="font-mono-hud text-[9px] text-[#9b978e] mt-1">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="viewfinder-card relative aspect-square overflow-hidden rounded-2xl border border-[#2a2b2f] bg-dot-matrix">
              <img src="/images/gpu-flagship.jpg" alt="Sell Hardware" className="h-full w-full object-cover" />
              <div className="absolute bottom-4 left-4 rounded-full border border-[#2a2b2f] bg-[#0a0a0b]/85 px-3.5 py-1.5 font-mono-hud text-[10px] text-[#ece8df]">
                INSTANT BUYBACK VALUATION
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="mx-auto max-w-[1380px] px-3 sm:px-6 py-12">
        <div className="mb-8 border-b border-[#2a2b2f] pb-6">
          <div className="font-mono-hud text-xs text-[#ff4f1f] mb-2">(01) SELECT HARDWARE</div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#ece8df]">
            WHAT ARE YOU SELLING?
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-[#2a2b2f] bg-[#131315] p-4 animate-pulse h-32" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {sellProducts
              .filter((p) => p.active)
              .map((p) => {
                const Icon =
                  p.icon && categoryIcons[p.name]
                    ? categoryIcons[p.name]
                    : p.icon && p.icon !== 'Box'
                      ? (categoryIcons as Record<string, React.ComponentType<{ className?: string }>>)[p.icon] || Box
                      : Box;
                return (
                  <Link
                    key={p._id}
                    to={`/sell/submit?category=${encodeURIComponent(p._id)}`}
                    className="group flex flex-col items-center gap-3 rounded-2xl border border-[#2a2b2f] bg-[#131315] p-5 transition hover:border-[#ff4f1f] text-center"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2a2b2f] bg-dot-matrix text-[#ff4f1f] group-hover:bg-[#ff4f1f] group-hover:text-[#0a0a0b] transition">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-xs font-bold uppercase text-[#ece8df] leading-tight">
                      {p.name}
                    </span>
                  </Link>
                );
              })}
          </div>
        )}
      </section>

      {/* Process */}
      <section className="mx-auto max-w-[1380px] px-3 sm:px-6 py-12">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { step: '01', icon: Box, title: 'SUBMIT DETAILS', desc: 'Select your hardware, condition, and upload photos or video.' },
            { step: '02', icon: Coins, title: 'GET QUOTE', desc: 'Our bench engineers review and send you a competitive offer.' },
            { step: '03', icon: Zap, title: 'GET PAID', desc: 'Free doorstep pickup & fast UPI / Bank transfer after testing.' },
          ].map((s) => (
            <div key={s.step} className="rounded-2xl border border-[#2a2b2f] bg-[#131315] p-6">
              <div className="font-mono-hud text-[10px] text-[#ff4f1f] mb-3">STEP {s.step}</div>
              <h3 className="font-display text-xl font-extrabold uppercase text-[#ece8df]">{s.title}</h3>
              <p className="mt-2 text-sm text-[#9b978e]">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            { icon: Shield, t: 'TRANSPARENT PRICING', d: 'Competitive market-indexed quotes with zero hidden deductions.' },
            { icon: Zap, t: '48-HOUR PAYOUT', d: 'Instant bank or UPI transfer once your component clears bench testing.' },
          ].map((f) => (
            <div key={f.t} className="rounded-2xl border border-[#2a2b2f] bg-[#131315] p-6 flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#2a2b2f] bg-dot-matrix text-[#ff4f1f]">
                <f.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-extrabold uppercase text-[#ece8df]">{f.t}</h3>
                <p className="mt-1 text-sm text-[#9b978e]">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-[1380px] px-3 sm:px-6 pb-16">
        <div
          className="rounded-3xl border border-[#2a2b2f] p-10 text-center md:p-16"
          style={{
            background: 'radial-gradient(circle at 50% 50%, rgba(184, 54, 15, 0.35), rgba(19, 19, 21, 0.96) 70%)',
          }}
        >
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
            READY TO <span className="text-[#ff4f1f]">UPGRADE?</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#9b978e]">
            Submit your hardware details and lock in your buyback quote today.
          </p>
          <Link
            to="/sell/submit"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#ff4f1f] px-8 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] hover:brightness-110 transition"
          >
            GET INSTANT QUOTE <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

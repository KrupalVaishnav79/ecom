import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Phone, Mail, MapPin, Clock, Send, Loader2 } from 'lucide-react';
import api from '@/lib/api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/contact', form);
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setError('Failed to send message. Please try again or email us directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-3 sm:px-6 py-10">
      <Link to="/" className="inline-flex items-center gap-2 font-mono-hud text-[11px] text-[#9b978e] hover:text-[#ff4f1f] mb-6 transition">
        <ChevronLeft className="h-4 w-4" /> BACK TO HOME
      </Link>

      <div className="border-b border-[#2a2b2f] pb-6 mb-8">
        <div className="font-mono-hud text-xs text-[#ff4f1f] mb-2">( SUPPORT DESK )</div>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">CONTACT US</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-[#2a2b2f] bg-[#131315] p-6 sm:p-8 space-y-6">
          <div className="font-mono-hud text-[11px] text-[#9b978e]">DIRECT CHANNELS</div>
          <ContactItem icon={MapPin} line1="PrimeX Technologies" line2="Tech Park, Business District" line3="India — PAN India Delivery" />
          <ContactItem icon={Phone} line1="+91 99713 31723" />
          <ContactItem icon={Mail} line1="support@primexpc.com" />
          <ContactItem icon={Clock} line1="Mon – Sat: 10:00 AM – 7:00 PM IST" line2="Sunday: Closed" />
        </div>

        <div className="rounded-3xl border border-[#2a2b2f] bg-[#131315] p-6 sm:p-8">
          <div className="font-mono-hud text-[11px] text-[#9b978e] mb-5">SEND A MESSAGE</div>
          {sent ? (
            <div className="rounded-2xl border border-[#ff4f1f]/40 bg-[#ff4f1f]/10 px-6 py-10 text-center">
              <Send className="mx-auto h-8 w-8 text-[#ff4f1f] mb-3" />
              <p className="font-display text-xl font-bold uppercase text-[#ece8df]">MESSAGE DISPATCHED</p>
              <p className="text-sm text-[#9b978e] mt-1">Our team will reply within 24 hours.</p>
              <button onClick={() => setSent(false)} className="mt-4 font-mono-hud text-xs text-[#ff4f1f] hover:underline">
                SEND ANOTHER
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <FormField label="NAME" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Your name" />
                <FormField label="EMAIL" value={form.email} onChange={(v) => setForm({ ...form, email: v })} type="email" placeholder="your@email.com" />
              </div>
              <FormField label="SUBJECT" value={form.subject} onChange={(v) => setForm({ ...form, subject: v })} placeholder="Custom rig / GPU inquiry" />
              <div>
                <label className="font-mono-hud text-[10px] text-[#9b978e]">MESSAGE</label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write your message…"
                  rows={5}
                  className="mt-1.5 w-full rounded-xl border border-[#2a2b2f] bg-[#0a0a0b] px-3.5 py-2.5 text-sm text-[#ece8df] placeholder:text-[#5c5a55] outline-none focus:border-[#ff4f1f] resize-none"
                />
              </div>
              {error && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-semibold text-red-400">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading || !form.name || !form.email || !form.message}
                className="inline-flex items-center gap-2 rounded-full bg-[#ff4f1f] px-7 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] hover:brightness-110 disabled:opacity-50 transition"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> SENDING...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" /> SEND MESSAGE
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function ContactItem({ icon: Icon, line1, line2, line3 }: { icon: React.ComponentType<{ className?: string }>; line1: string; line2?: string; line3?: string }) {
  return (
    <div className="flex items-start gap-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2a2b2f] bg-dot-matrix text-[#ff4f1f]">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-sm font-semibold text-[#ece8df]">{line1}</p>
        {line2 && <p className="text-xs text-[#9b978e]">{line2}</p>}
        {line3 && <p className="text-xs text-[#9b978e]">{line3}</p>}
      </div>
    </div>
  );
}

function FormField({ label, value, onChange, type = 'text', placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <div>
      <label className="font-mono-hud text-[10px] text-[#9b978e]">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 h-11 w-full rounded-xl border border-[#2a2b2f] bg-[#0a0a0b] px-3.5 text-sm text-[#ece8df] placeholder:text-[#5c5a55] outline-none focus:border-[#ff4f1f]"
      />
    </div>
  );
}

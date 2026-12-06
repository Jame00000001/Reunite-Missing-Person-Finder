import React from 'react';
import { Users, PhoneCall, Shield, HeartHandshake } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="relative isolate mt-20 overflow-hidden border-t border-white/10 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-300">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 left-1/4 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-16 xl:px-10">
        <div className="grid grid-cols-1 gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-y-10">
          <div className="space-y-6 sm:col-span-2 lg:col-span-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-950/40 ring-1 ring-white/15">
                <Users className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tracking-tight text-white">Reunite</span>
                <span className="rounded-md border border-blue-300/20 bg-blue-400/10 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-blue-200">
                  Finder
                </span>
              </div>
            </div>

            <p className="max-w-lg text-sm leading-7 text-slate-400 sm:text-base">
              A community platform that helps families and neighbors report missing people, share
              information about people who have been found, and support safe reunions.
            </p>

            <div className="flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-300">
                <Shield className="h-4 w-4 text-emerald-300" />
                Verified guardians
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-300">
                <HeartHandshake className="h-4 w-4 text-blue-300" />
                Community-supported
              </span>
            </div>
          </div>

          <section className="space-y-5 lg:col-span-3" aria-labelledby="footer-hotlines">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-rose-300">Here when you need help</p>
              <h2 id="footer-hotlines" className="text-sm font-bold text-white sm:text-base">
                Emergency hotlines
              </h2>
            </div>
            <ul className="stagger-grid space-y-2.5">
              <li className="surface-panel-dark flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-400/10 text-rose-300">
                  <PhoneCall className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-slate-200 sm:text-sm">Emergency services: 999 / 911</span>
              </li>
              <li className="surface-panel-dark flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/10 text-amber-300">
                  <PhoneCall className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-slate-200 sm:text-sm">Child helpline: 109</span>
              </li>
              <li className="surface-panel-dark flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-400/10 text-blue-300">
                  <PhoneCall className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-slate-200 sm:text-sm">Older adult helpline: 1098</span>
              </li>
            </ul>
            <p className="text-[11px] leading-5 text-slate-500">
              Hotline availability may vary by location.
            </p>
          </section>

          <section className="space-y-5 lg:col-span-3" aria-labelledby="footer-technology">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300">Built for communities</p>
              <h2 id="footer-technology" className="text-sm font-bold text-white sm:text-base">
                Platform technology
              </h2>
            </div>
            <ul className="divide-y divide-white/[0.08] text-xs text-slate-400 sm:text-sm">
              <li className="py-2.5">Web app: React + TypeScript</li>
              <li className="py-2.5">Interface: Tailwind CSS + Lucide</li>
              <li className="py-2.5">Server: Node.js + Express</li>
              <li className="py-2.5">Accounts and data: Firebase</li>
              <li className="py-2.5">Maps: Leaflet + OpenStreetMap</li>
            </ul>
          </section>
        </div>
      </div>

      <div className="relative border-t border-white/[0.08] bg-black/15">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-2 px-4 py-5 text-center sm:flex-row sm:justify-between sm:text-left sm:px-6 xl:px-10">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} Reunite – Missing Person Finder. All rights reserved.
          </p>
          <p className="text-xs font-medium text-slate-500">Helping communities bring people home</p>
        </div>
      </div>
    </footer>
  );
};

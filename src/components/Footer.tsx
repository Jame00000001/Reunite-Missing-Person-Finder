import React from 'react';
import { Users, PhoneCall, Shield, HeartHandshake } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-20 text-slate-600">
      {/* Upper Footer Links and Hotlines */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 xl:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand & Purpose */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-blue-900/15">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-xl font-extrabold text-slate-900 tracking-tight">Reunite</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                Finder
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md leading-relaxed">
              A community platform that helps families and neighbors report missing people, share
              information about people who have been found, and support safe reunions.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-emerald-600" /> Verified guardians
              </span>
              <span className="flex items-center gap-1">
                <HeartHandshake className="w-3.5 h-3.5 text-blue-600" /> Community-supported
              </span>
            </div>
          </div>

          {/* Emergency Helplines */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Emergency Hotlines
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2 text-rose-600 font-bold">
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span>Emergency services: 999 / 911</span>
              </li>
              <li className="flex items-center gap-2 text-amber-700 font-semibold">
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span>Child helpline: 109</span>
              </li>
              <li className="flex items-center gap-2 text-blue-700 font-semibold">
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span>Older adult helpline: 1098</span>
              </li>
              <li className="text-[11px] text-slate-400 pt-0.5">
                Hotline availability may vary by location.
              </li>
            </ul>
          </div>

          {/* Project Details */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Platform technology
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-500">
              <li>Web app: React + TypeScript</li>
              <li>Interface: Tailwind CSS + Lucide</li>
              <li>Server: Node.js + Express</li>
              <li>Accounts and data: Firebase</li>
              <li>Maps: Leaflet + OpenStreetMap</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Compact Copyright Bar */}
      <div className="border-t border-slate-200/80 py-5 bg-slate-50/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 xl:px-10 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-2">
          <p>© {new Date().getFullYear()} Reunite – Missing Person Finder. All rights reserved.</p>
          <p className="text-[11px] text-slate-400">Helping communities bring people home</p>
        </div>
      </div>
    </footer>
  );
};

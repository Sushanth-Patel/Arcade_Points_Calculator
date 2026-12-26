import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Award, CheckCircle2 } from 'lucide-react';

// Target Prize Counter opening (11 days post-season end reference: Jan 7, 2027 17:00 IST)
const PRIZE_COUNTER_TARGET = new Date('2027-01-07T11:30:00Z').getTime();

function getCountdown() {
  const diff = Math.max(0, PRIZE_COUNTER_TARGET - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, done: diff === 0 };
}

export const BasecampSchedule: React.FC = () => {
  const [cd, setCd] = useState(getCountdown);

  useEffect(() => {
    const id = window.setInterval(() => setCd(getCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="nb-card p-5 sm:p-6 bg-white mt-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E0F1FF] border border-[#161B26]/10 flex items-center justify-center shrink-0">
            <Calendar size={20} strokeWidth={2.25} className="text-[#1D4ED8]" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#161B26] leading-tight">
              Basecamp Schedule
            </h2>
            <p className="text-xs font-medium text-[#667085]">Program timeline 2026</p>
          </div>
        </div>

        <span className="nb-pill px-3 py-1 bg-[#FFE1E7] text-[11px] font-extrabold text-[#BE123C]">
          Facilitator Program Ended
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Arcade Program Window */}
        <div className="rounded-2xl border border-[#161B26]/10 bg-[#F7F8FC] p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#161B26] mb-1">
            <CheckCircle2 size={14} strokeWidth={2.5} className="text-[#16A34A]" />
            Arcade Program
          </div>
          <div className="text-xs font-bold text-[#1D4ED8]">
            Jan 1, 2026 – Dec 31, 2026
          </div>
          <p className="text-[11px] font-medium text-[#667085] mt-1">
            Earn points from games, trivia &amp; skill badges.
          </p>
        </div>

        {/* Facilitator Window */}
        <div className="rounded-2xl border border-[#161B26]/10 bg-[#F7F8FC] p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#161B26] mb-1">
            <Award size={14} strokeWidth={2.5} className="text-[#9333EA]" />
            Facilitator Program
          </div>
          <div className="text-xs font-bold text-[#475467]">
            Jul 13, 2026 – Sep 14, 2026
          </div>
          <p className="text-[11px] font-medium text-[#667085] mt-1">
            Earn milestone &amp; GEAR bonus points.
          </p>
        </div>

        {/* Live Prize Counter Countdown */}
        <div className="rounded-2xl border border-[#161B26]/10 bg-[#FFF4C2] p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#161B26] mb-2">
            <Clock size={14} strokeWidth={2.5} className="text-[#B45309]" />
            {cd.done ? 'Prize Counter Window' : 'Prize Counter Opens In'}
          </div>
          {cd.done ? (
            <p className="text-xs font-extrabold text-[#161B26]">
              Check discuss.google.dev for the live Prize Counter announcement.
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {[
                { val: cd.days, label: 'Days' },
                { val: cd.hours, label: 'Hrs' },
                { val: cd.minutes, label: 'Min' },
                { val: cd.seconds, label: 'Sec' },
              ].map((u) => (
                <div
                  key={u.label}
                  className="rounded-xl bg-white border border-[#161B26]/10 py-1.5 shadow-sm"
                >
                  <div className="font-mono-num text-base font-extrabold text-[#161B26] leading-none">
                    {String(u.val).padStart(2, '0')}
                  </div>
                  <div className="text-[9px] font-bold uppercase text-[#667085] mt-0.5">
                    {u.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

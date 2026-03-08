import React, { useState, useEffect } from 'react';
import { gsap } from 'gsap';
import StarCanvas from '../components/StarCanvas';

interface HomePageProps {
  onSubmit: (year: number, month: number, day: number) => void;
}

const YEARS = Array.from({ length: 107 }, (_, i) => 2026 - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const HomePage: React.FC<HomePageProps> = ({ onSubmit }) => {
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo('.home-eyebrow', { opacity: 0 }, { opacity: 1, duration: 1 }, 0.3)
      .fromTo('.home-title', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 1 }, 0.6)
      .fromTo('.home-subtitle', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 1)
      .fromTo('.home-divider', { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.8 }, 1.2)
      .fromTo('.home-trinity', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 }, 1.4)
      .fromTo('.trinity-item', { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.2 }, 1.5)
      .fromTo('.home-form', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8 }, 1.8)
      .fromTo('.home-footer', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 2.2);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!year || !month || !day) {
      setError('請填寫完整的出生日期');
      return;
    }
    setError('');
    onSubmit(parseInt(year), parseInt(month), parseInt(day));
  };

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      <StarCanvas />
      <div className="fixed inset-0 bg-gradient-to-b from-navy-900 via-navy-800/50 to-navy-900 z-[1]" />

      <div className="relative z-10 w-full max-w-2xl mx-auto px-6 py-16 space-y-12">
        {/* Title */}
        <div className="text-center space-y-6">
          <div className="home-eyebrow text-gold-600 text-sm tracking-[0.5em] uppercase opacity-0" style={{ fontFamily: 'var(--font-cinzel)' }}>
            Arcana Mystical Journey
          </div>
          <h1 className="home-title text-4xl md:text-6xl font-black text-text-primary gold-text-glow leading-tight opacity-0">
            二十一道靈數密碼
          </h1>
          <p className="home-subtitle text-text-secondary text-base md:text-lg leading-relaxed max-w-lg mx-auto opacity-0">
            每一張牌都是靈魂的鏡像，<br />每一個數字都蘊含宇宙的智慧
          </p>
          <div className="home-divider ornament-divider max-w-xs mx-auto opacity-0">
            <span>✦ ✦ ✦</span>
          </div>
        </div>

        {/* Trinity */}
        <div className="home-trinity grid grid-cols-3 gap-4 max-w-md mx-auto opacity-0">
          {[
            { icon: '☽', title: '潛意識', sub: '你的深層渴望', delay: '0s' },
            { icon: '☀', title: '行為模式', sub: '外在如何展現', delay: '0.5s' },
            { icon: '⚝', title: '靈魂特質', sub: '星座的贈禮', delay: '1s' },
          ].map(({ icon, title, sub, delay }) => (
            <div key={title} className="trinity-item text-center space-y-2 opacity-0">
              <div className="text-2xl text-gold-400 animate-float" style={{ animationDelay: delay }}>{icon}</div>
              <p className="text-text-primary text-sm font-semibold">{title}</p>
              <p className="text-text-muted text-xs">{sub}</p>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="home-form opacity-0">
          <form className="w-full max-w-md mx-auto" onSubmit={handleSubmit}>
            <div className="glass-panel p-8 space-y-6">
              <div className="text-center space-y-2">
                <p className="text-text-secondary text-sm tracking-widest uppercase opacity-0" style={{ fontFamily: 'var(--font-cinzel)', opacity: 1 }}>
                  Birth Date
                </p>
                <h3 className="text-gold-400 text-lg font-semibold">請輸入您的出生日期</h3>
                <p className="text-text-muted text-sm">每一個生日，都藏著靈魂的密碼</p>
              </div>

              <div className="ornament-divider"><span>✦ ✦ ✦</span></div>

              <div className="grid grid-cols-3 gap-3">
                {/* Year */}
                <div className="space-y-1.5">
                  <label className="block text-text-secondary text-xs tracking-wider text-center">年</label>
                  <select
                    id="birth-year"
                    value={year}
                    onChange={e => setYear(e.target.value)}
                    className="w-full bg-navy-800 border border-gold-700/30 text-text-primary rounded-lg px-3 py-3 text-center appearance-none cursor-pointer focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition-all"
                  >
                    <option value="">--</option>
                    {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                {/* Month */}
                <div className="space-y-1.5">
                  <label className="block text-text-secondary text-xs tracking-wider text-center">月</label>
                  <select
                    id="birth-month"
                    value={month}
                    onChange={e => setMonth(e.target.value)}
                    className="w-full bg-navy-800 border border-gold-700/30 text-text-primary rounded-lg px-3 py-3 text-center appearance-none cursor-pointer focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition-all"
                  >
                    <option value="">--</option>
                    {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                {/* Day */}
                <div className="space-y-1.5">
                  <label className="block text-text-secondary text-xs tracking-wider text-center">日</label>
                  <select
                    id="birth-day"
                    value={day}
                    onChange={e => setDay(e.target.value)}
                    className="w-full bg-navy-800 border border-gold-700/30 text-text-primary rounded-lg px-3 py-3 text-center appearance-none cursor-pointer focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition-all"
                  >
                    <option value="">--</option>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              {error && <p className="text-red-400 text-sm text-center">{error}</p>}

              <button type="submit" id="start-reading-btn" className="btn-gold w-full text-center">
                ✦ 開始解讀命運 ✦
              </button>
              <p className="text-text-muted text-xs text-center">您的資料僅用於靈數計算，不會被儲存或分享</p>
            </div>
          </form>
        </div>

        {/* Footer note */}
        <div className="home-footer text-center space-y-3 opacity-0">
          <p className="text-text-muted text-xs tracking-wider">
            塔羅靈數不只是占卜，而是「看懂人性、看清局勢、做出選擇」的決策工具
          </p>
          <div className="flex items-center justify-center gap-4 text-text-muted/40 text-xs">
            <span>🔥 2026 九紫離火運</span>
            <span>·</span>
            <span>已有 12,847+ 人解碼</span>
          </div>
        </div>
      </div>
    </main>
  );
};

export default HomePage;

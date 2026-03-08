import React, { useEffect, useState } from 'react';
import { TAROT_CARDS } from '../utils/tarotMapping';

interface LoadingPageProps {
  onComplete: () => void;
}

const CARD_COUNT = 7;
const RANDOM_CARDS = Array.from({ length: CARD_COUNT }, () => Math.floor(Math.random() * 22));

const LoadingPage: React.FC<LoadingPageProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('正在排列星陣...');
  const [flipped, setFlipped] = useState<boolean[]>(Array(CARD_COUNT).fill(false));

  useEffect(() => {
    const messages = [
      '正在排列星陣...',
      '解讀靈魂藍圖...',
      '計算命運密碼...',
      '召喚塔羅力量...',
      '揭開命運面紗...',
    ];

    // 預載圖片邏輯
    const preloadImages = () => {
      RANDOM_CARDS.forEach(cardNum => {
        const img = new Image();
        img.src = TAROT_CARDS[cardNum];
      });
    };
    preloadImages();

    let pct = 0;
    const interval = setInterval(() => {
      // 加快進度：每次跳 3-8%
      pct += Math.random() * 5 + 3;
      if (pct > 100) pct = 100;
      setProgress(Math.round(pct));
      setMessage(messages[Math.floor((pct / 100) * (messages.length - 1))]);

      // flip cards sequentially
      const flipIdx = Math.floor((pct / 100) * CARD_COUNT);
      setFlipped(prev => {
        const next = [...prev];
        for (let i = 0; i < flipIdx; i++) next[i] = true;
        return next;
      });

      if (pct >= 100) {
        clearInterval(interval);
        setTimeout(onComplete, 300); // 減少完成後的延遲
      }
    }, 80); // 從 150ms 降到 80ms

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-navy-900">
      <div className="fixed inset-0 bg-gradient-to-b from-navy-900 via-navy-800/50 to-navy-900" />

      <div className="relative z-10 w-full max-w-2xl mx-auto px-6 text-center space-y-10">
        {/* Cards shuffle */}
        <div className="flex justify-center gap-2">
          {RANDOM_CARDS.map((cardNum, i) => (
            <div
              key={i}
              style={{
                animationDelay: `${i * 0.1}s`,
                perspective: '600px',
                transition: 'transform 0.5s',
              }}
              className="w-12 h-20"
            >
              <div
                style={{
                  transform: flipped[i] ? 'rotateY(0deg)' : 'rotateY(180deg)',
                  transition: 'transform 0.6s',
                  transformStyle: 'preserve-3d',
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                }}
              >
                {/* Back */}
                <div
                  style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', position: 'absolute', inset: 0 }}
                  className="tarot-card flex items-center justify-center"
                >
                  <span className="text-gold-500 text-lg opacity-60">✦</span>
                </div>
                {/* Front */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                    position: 'absolute', inset: 0,
                  }}
                  className="rounded-lg overflow-hidden border-2 border-gold-600"
                >
                  <img
                    src={TAROT_CARDS[cardNum]}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div className="space-y-6">
          <div className="animate-spin-slow text-gold-400 text-5xl mx-auto shadow-gold">⚝</div>
          <p className="text-gold-300 text-base font-medium tracking-widest animate-pulse">{message}</p>
          <div className="max-w-md mx-auto px-4">
            <div className="progress-track h-3 bg-navy-800 border border-gold-900/30">
              <div 
                className="progress-fill shadow-[0_0_15px_rgba(201,169,110,0.5)]" 
                style={{ width: `${progress}%`, transition: 'width 0.2s ease-out' }} 
              />
            </div>
            <div className="flex justify-between items-center mt-3">
              <span className="text-text-muted text-[10px] uppercase tracking-tighter">Synchronizing Soul Data</span>
              <p className="text-gold-400 text-xl font-bold font-mono">{progress}%</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default LoadingPage;

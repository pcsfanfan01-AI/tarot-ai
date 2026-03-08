import React, { useEffect, useState, useRef } from 'react';
import { TAROT_CARDS, BACKGROUND_IMAGE } from '../utils/tarotMapping';
import { getZodiac } from '../utils/numerology';
import type { NumerologyResult } from '../utils/numerology';
import { getArchetypes } from '../services/archetypeService';
import type { ArchetypeData } from '../services/archetypeService';
import StarCanvas from '../components/StarCanvas';

interface ResultPageProps {
  result: NumerologyResult;
  onReset: () => void;
}

interface CardSectionProps {
  label: string;
  roleName: string;
  roleDesc: string;
  cardNum: number;
  archetype?: ArchetypeData;
  delay?: number;
}

const CardSection: React.FC<CardSectionProps> = ({ label, roleName, roleDesc, cardNum, archetype, delay = 0 }) => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      ref={ref}
      className="glass-panel p-6 space-y-4 transition-all duration-700"
      style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(30px)' }}
    >
      {/* Role label */}
      <div className="text-center">
        <p className="text-gold-600 text-xs tracking-[0.4em] uppercase mb-1">{label}</p>
        <h3 className="text-text-primary text-lg font-semibold">{roleName}</h3>
        <p className="text-text-muted text-xs mt-1">{roleDesc}</p>
      </div>

      <div className="ornament-divider"><span>✦</span></div>

      {/* Card image + info */}
      <div className="flex gap-6 items-start">
        <div className="shrink-0 w-24">
          <div className="relative group cursor-pointer" style={{ perspective: '1000px' }}>
            <div className="tarot-card animate-card-flip shadow-[0_10px_30px_rgba(0,0,0,0.5)] border-gold-600/50 group-hover:shadow-gold-glow transition-all duration-500">
              <img
                src={TAROT_CARDS[cardNum]}
                alt={archetype?.name ?? String(cardNum)}
                className="w-full h-36 object-cover brightness-90 group-hover:brightness-110 transition-all"
              />
              {/* Card Glare Effect */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </div>
            {/* Soft Floating Shadow */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4/5 h-1 bg-black/40 blur-md rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
          </div>
          <div className="text-center mt-3">
            <p className="text-gold-400 text-xs font-bold tracking-widest uppercase">{archetype?.name ?? '...'}</p>
            <p className="text-text-muted text-[9px] font-mono mt-0.5">ARCANA No.{cardNum}</p>
          </div>
        </div>

        <div className="flex-1 space-y-2">
          {archetype?.keywords && (
            <div className="flex flex-wrap gap-1">
              {archetype.keywords.slice(0, 4).map(k => (
                <span key={k} className="bg-gold-500/10 border border-gold-700/30 text-gold-400 text-[10px] rounded-full px-2 py-0.5">{k}</span>
              ))}
            </div>
          )}
          <p className="interpretation-text text-sm leading-relaxed italic">
            {label.includes('潛意識') ? (archetype?.subconsciousDesc || archetype?.subconscious) :
             label.includes('行為模式') ? (archetype?.behaviorDesc || archetype?.behavior) :
             label.includes('靈魂特質') ? (archetype?.soulDesc || archetype?.soul) :
             archetype?.description ?? '正在召喚宇宙智慧...'}
          </p>
        </div>
      </div>
    </div>
  );
};

const ResultPage: React.FC<ResultPageProps> = ({ result, onReset }) => {
  const [archetypes, setArchetypes] = useState<Record<number, ArchetypeData>>({});
  const [loading, setLoading] = useState(true);
  const zodiac = getZodiac(result.month, result.day);

  useEffect(() => {
    getArchetypes().then(list => {
      const map: Record<number, ArchetypeData> = {};
      list.forEach(a => { map[a.number] = a; });
      setArchetypes(map);
      setLoading(false);
    });
  }, []);

  const dateStr = `${result.year}年${result.month}月${result.day}日`;
  const destinyCard = archetypes[result.destiny];

  return (
    <main className="relative min-h-screen overflow-hidden">
      <StarCanvas />
      <div className="fixed inset-0 bg-gradient-to-b from-navy-900 via-navy-800/50 to-navy-900 z-[1]" />

      {/* Parchment BG overlay */}
      <div
        className="fixed inset-0 z-0 opacity-[0.07]"
        style={{ backgroundImage: `url(${BACKGROUND_IMAGE})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      />

      <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-12 pb-24 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="text-gold-600 text-xs tracking-[0.5em] uppercase" style={{ fontFamily: 'var(--font-cinzel)' }}>Your Soul Blueprint</div>
          <h1 className="text-3xl md:text-5xl font-black text-text-primary gold-text-glow">✦ 靈魂藍圖深度解讀 ✦</h1>
          <p className="text-text-secondary text-sm">{dateStr} ・ {zodiac}</p>
          <div className="ornament-divider max-w-xs mx-auto"><span>✦ ✦ ✦</span></div>
        </div>

        {/* Destiny card */}
        {!loading && destinyCard && (
          <div className="glass-panel-gold p-6 text-center space-y-4">
            <p className="text-gold-600 text-xs tracking-[0.4em] uppercase">命運數 · Destiny</p>
            <div className="text-gold-400 text-5xl font-black gold-text-glow">{result.destiny}</div>
            <p className="text-text-primary text-xl font-semibold">{destinyCard.name}</p>
            {destinyCard.destinyDesc && (
              <p className="text-text-secondary text-sm leading-relaxed max-w-sm mx-auto">{destinyCard.destinyDesc}</p>
            )}
          </div>
        )}

        {/* Numerology breakdown */}
        <div className="glass-panel p-5 space-y-3">
          <p className="text-gold-600 text-xs tracking-[0.4em] uppercase text-center">靈數拆解</p>
          <div className="grid grid-cols-4 gap-2 text-center">
            <div>
              <p className="text-text-muted text-xs">潛意識數</p>
              <p className="text-gold-400 text-2xl font-bold">{result.subconsciousCard}</p>
            </div>
            <div>
              <p className="text-text-muted text-xs">行為數</p>
              <p className="text-gold-400 text-2xl font-bold">{result.behaviorCard}</p>
            </div>
            <div>
              <p className="text-text-muted text-xs">特質數</p>
              <p className="text-gold-400 text-2xl font-bold">{result.soulCard}</p>
            </div>
            <div>
              <p className="text-text-muted text-[10px] break-keep">{result.fortuneYear}流年</p>
              <p className="text-gold-400 text-2xl font-bold">{result.fortuneCard}</p>
            </div>
          </div>
        </div>

        {/* Four main cards */}
        {!loading && (
          <>
            <CardSection
              label="潛意識數 · Subconscious"
              roleName="內心的渴望與盲點"
              roleDesc="冰山底部的潛意識，包含信念、恐懼與隱藏人格"
              cardNum={result.subconsciousCard}
              archetype={archetypes[result.subconsciousCard]}
              delay={100}
            />
            <CardSection
              label="行為數 · Behavior"
              roleName="外在表現與第一印象"
              roleDesc="他人眼中的你與處事風格"
              cardNum={result.behaviorCard}
              archetype={archetypes[result.behaviorCard]}
              delay={250}
            />
            <CardSection
              label="特質數 · Soul"
              roleName="天賦與性格特質"
              roleDesc="星座對應的塔羅靈數，補充天賦能量"
              cardNum={result.soulCard}
              archetype={archetypes[result.soulCard]}
              delay={400}
            />
            <CardSection
              label={`${result.fortuneYear} 流年運勢 · Fortune`}
              roleName="年度主題與宇宙考驗"
              roleDesc="當年度的發展方向與靈魂功課"
              cardNum={result.fortuneCard}
              archetype={archetypes[result.fortuneCard]}
              delay={550}
            />
          </>
        )}

        {loading && (
          <div className="text-center py-10 space-y-3">
            <div className="animate-spin-slow text-gold-400 text-3xl mx-auto">⚝</div>
            <p className="text-text-muted text-sm">正在從宇宙中召喚牌義...</p>
          </div>
        )}

        {/* Reset */}
        <div className="text-center">
          <button className="btn-outline-gold" onClick={onReset}>← 重新解讀</button>
        </div>
      </div>
    </main>
  );
};

export default ResultPage;

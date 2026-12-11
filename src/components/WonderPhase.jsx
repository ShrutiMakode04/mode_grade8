import { useState, useEffect, useCallback } from 'react';
import { playAudio, stopAudio } from '../utils/audioManager';

const BG_EMOJIS = ['📊', '🍕', '🍜', '🌮', '🍣', '🔢', '📈', '⭐', '🔍', '🎯', '1', '2', '3', '4', '5'];

export default function WonderPhase({ onComplete }) {
  const [stage, setStage] = useState(0);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const p = Array.from({ length: 22 }, (_, i) => ({
      id: i,
      emoji: BG_EMOJIS[i % BG_EMOJIS.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 12,
      size: 1.2 + Math.random() * 1.5,
    }));
    setParticles(p);
  }, []);

  useEffect(() => {
    // Play wonder intro audio
    playAudio('/audio/wonder_intro.mp3');
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 300);
    const t2 = setTimeout(() => setStage(2), 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleDiscover = useCallback(() => {
    stopAudio();
    setTimeout(() => onComplete(), 400);
  }, [onComplete]);

  return (
    <div className="wonder-phase">
      {/* Background particles */}
      <div className="wonder-particles">
        {particles.map(p => (
          <span key={p.id} className="wonder-particle" style={{
            left: `${p.x}%`, top: `${p.y}%`,
            animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
            fontSize: `${p.size}rem`,
          }}>{p.emoji}</span>
        ))}
      </div>

      <div className="wonder-content">
        {/* Question Card */}
        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`}>
          <div className="wonder-emoji">🗳️</div>
          <h2 className="wonder-question-text">
            Sarah asked 20 students to vote for the festival snack stall. The votes came flying in —{' '}
            <span style={{ color: 'var(--gold)' }}>pizza, noodles, tacos, pizza, sushi, pizza…</span>
          </h2>
          <p className="wonder-subtext">
            Which snack won the most votes? How do we find the{' '}
            <strong>most popular value</strong> in a dataset?{' '}
            That's what a <strong style={{ color: 'var(--coral)' }}>Mode</strong> does! 🕵️
          </p>
        </div>

        {/* Animated vote stacks preview */}
        {stage >= 1 && (
          <div style={{
            display: 'flex', gap: 16, justifyContent: 'center', alignItems: 'flex-end',
            padding: '12px', animation: 'slideUp 0.6s ease'
          }}>
            {[
              { label: '🍕 Pizza', votes: 8, color: '#f59e0b' },
              { label: '🍜 Noodles', votes: 5, color: '#6366f1' },
              { label: '🌮 Tacos', votes: 4, color: '#10b981' },
              { label: '🍣 Sushi', votes: 3, color: '#ec4899' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <span style={{
                  fontFamily: 'var(--font-display)', fontWeight: 700,
                  fontSize: '0.9rem', color: item.color
                }}>{item.votes}</span>
                <div style={{
                  width: 48, height: item.votes * 10,
                  background: item.color, borderRadius: 6, opacity: 0.8,
                  transition: 'height 0.8s ease', animation: 'slideUp 0.5s ease',
                  animationDelay: `${i * 0.1}s`,
                  boxShadow: i === 0 ? `0 0 14px ${item.color}80` : 'none',
                  border: i === 0 ? `2px solid ${item.color}` : 'none',
                }} />
                <span style={{ fontSize: '1.2rem' }}>{item.label.split(' ')[0]}</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {item.label.split(' ')[1]}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Discover button */}
        <button
          className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`}
          onClick={handleDiscover}
          id="discover-btn"
        >
          <span className="wonder-btn-sparkle">✨</span>
          Let's Discover Mode!
          <span className="wonder-btn-sparkle">✨</span>
        </button>
      </div>
    </div>
  );
}

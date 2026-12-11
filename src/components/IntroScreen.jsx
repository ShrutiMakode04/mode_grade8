import { useState, useEffect } from 'react';
import { playAudio } from '../utils/audioManager';

const JOURNEY_PHASES = [
  { icon: '🔍', label: 'Wonder',   desc: 'A mystery about data!' },
  { icon: '📖', label: 'Story',    desc: 'See Mode in action' },
  { icon: '🧪', label: 'Simulate', desc: 'Explore Mode yourself' },
  { icon: '🎯', label: 'Practice', desc: 'Gamified challenges' },
  { icon: '📓', label: 'Reflect',  desc: 'What did you learn?' },
];

export default function IntroScreen({ onStart }) {
  // started = false → show "Start Learning" pre-screen
  // started = true  → show full intro + "Begin Your Journey" button (audio played)
  const [started, setStarted] = useState(false);
  const [journeyVisible, setJourneyVisible] = useState(false);

  // When user clicks "Start Learning" → play audio → after delay reveal "Begin" button
  const handleStartLearning = () => {
    playAudio('/audio/welcome_intro.mp3');
    setStarted(true);
    // Reveal Begin button after ~3.8s (audio duration ~12s but we show button at 4s mark)
    setTimeout(() => setJourneyVisible(true), 3800);
  };

  // ── Pre-screen (before clicking Start Learning) ──────────────────────────
  if (!started) {
    return (
      <div className="intro-screen" style={{ gap: 16 }}>
        {/* Badge */}
        <div className="intro-badge">📊 Statistics &nbsp;·&nbsp; Grade 8 Maths</div>

        {/* Title */}
        <h1 className="intro-title">
          <span style={{ color: 'var(--gold)' }}>Mode</span>{' '}—{' '}
          <span style={{ color: 'var(--coral)' }}>The Most Popular Value</span>
        </h1>

        {/* Mascot */}
        <div className="mascot-container">
          <div className="mascot" style={{ animation: 'wobble 2s infinite' }}>🕵️</div>
          <div className="speech-bubble">
            Psst… ready to crack the case of the Mode? 🔍
          </div>
        </div>

        {/* Feature cards */}
        <div className="feature-cards">
          {[
            { icon: '🔍', label: 'Wonder' },
            { icon: '📖', label: 'Story' },
            { icon: '🧪', label: 'Simulate' },
            { icon: '🎯', label: 'Practice' },
            { icon: '📓', label: 'Reflect' },
          ].map((f, i) => (
            <div key={i} className="feature-card" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="feature-card-icon">{f.icon}</div>
              <div className="feature-card-label">{f.label}</div>
            </div>
          ))}
        </div>

        {/* Start Learning CTA */}
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          onClick={handleStartLearning}
          id="start-learning-btn"
        >
          🚀 Start Learning!
        </button>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          🔊 Make sure your volume is on for the best experience!
        </p>
      </div>
    );
  }

  // ── After clicking "Start Learning" — full welcome screen + audio playing ─
  return (
    <div className="intro-screen">
      {/* Badge */}
      <div className="intro-badge">📊 Statistics &nbsp;·&nbsp; Grade 8 Maths</div>

      {/* Title */}
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Mode</span>{' '}—{' '}
        <span style={{ color: 'var(--coral)' }}>The Most Popular Value</span>
      </h1>

      {/* Mascot */}
      <div className="mascot-container">
        <div className="mascot">🕵️</div>
        <div className="speech-bubble">
          Let's crack the case of the Mode! 🔍
        </div>
      </div>

      {/* Description */}
      <p className="intro-desc">
        Discover how to find the{' '}
        <strong style={{ color: 'var(--gold)' }}>most frequent value</strong>{' '}
        in any dataset — through stories, simulations and exciting challenges!
      </p>

      {/* Journey map */}
      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {JOURNEY_PHASES.map((p, i) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < JOURNEY_PHASES.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Audio playing indicator while waiting */}
      {!journeyVisible && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 20px', borderRadius: 'var(--radius-full)',
          background: 'rgba(255,193,7,0.1)', border: '1px solid rgba(255,193,7,0.3)',
          animation: 'fadeIn 0.5s ease',
        }}>
          <span style={{ animation: 'pulse 1s infinite', fontSize: '1.2rem' }}>🔊</span>
          <span style={{ color: 'var(--gold)', fontSize: '0.9rem', fontWeight: 600 }}>
            Alice is introducing your module…
          </span>
          <span style={{ display: 'flex', gap: 3 }}>
            {[0,1,2].map(i => (
              <span key={i} style={{
                width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)',
                animation: `pulse 1s infinite ${i * 0.2}s`,
                display: 'inline-block',
              }}/>
            ))}
          </span>
        </div>
      )}

      {/* Begin Journey button — reveals after 4 sec */}
      {journeyVisible && (
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          onClick={onStart}
          id="begin-journey-btn"
          style={{ animation: 'bounceIn 0.6s ease' }}
        >
          🚀 Begin Your Journey!
        </button>
      )}

      {/* Feature stats */}
      <div className="feature-cards">
        <div className="feature-card">
          <div className="feature-card-icon">🎯</div>
          <div className="feature-card-label">80 Challenges</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">🧪</div>
          <div className="feature-card-label">5 Simulations</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">⭐</div>
          <div className="feature-card-label">Badges & XP</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">📊</div>
          <div className="feature-card-label">Mode Mastery</div>
        </div>
      </div>
    </div>
  );
}

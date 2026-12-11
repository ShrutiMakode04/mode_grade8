import { useState, useEffect } from 'react';
import { playAudio } from '../utils/audioManager';

const REFLECT_QUESTIONS = [
  {
    question: 'What is the MODE of a dataset?',
    emoji: '🔍',
    options: [
      { text: 'The middle value when data is sorted', correct: false },
      { text: 'The value that appears MOST frequently', correct: true, emoji: '✅' },
      { text: 'The sum of all values divided by the count', correct: false },
      { text: 'The difference between the highest and lowest values', correct: false },
    ],
    explanation: '🎯 Mode = the value that appears most often. For pizza votes: if pizza appeared 8 times and no other snack appeared more, pizza is the mode!',
  },
  {
    question: 'Sarah recorded pets: 🐶🐱🐶🐠🐶🐱🐶. What is the mode?',
    emoji: '🐾',
    options: [
      { text: '🐱 Cat — it appears 2 times', correct: false },
      { text: '🐠 Fish — it is different', correct: false },
      { text: '🐶 Dog — it appears 4 times (most!)', correct: true, emoji: '✅' },
      { text: 'No mode — all pets are different', correct: false },
    ],
    explanation: '🐶 Dog appears 4 times — more than any other pet. So mode = Dog!',
  },
  {
    question: 'Which type of data is MODE the ONLY suitable average for?',
    emoji: '🗂️',
    options: [
      { text: 'Numerical data like test scores', correct: false },
      { text: 'Categorical data like colours or food types', correct: true, emoji: '✅' },
      { text: 'Data with large numbers only', correct: false },
      { text: 'Data with exactly 10 values', correct: false },
    ],
    explanation: '🎨 For categorical data (like colours, food names, sports), you cannot calculate a mean or median — only MODE makes sense!',
  },
  {
    question: 'John\'s data: 5, 8, 5, 3, 5, 8. What is the mode?',
    emoji: '📊',
    options: [
      { text: '8 — it appears 2 times', correct: false },
      { text: '5 — it appears 3 times (most!)', correct: true, emoji: '✅' },
      { text: '5 and 8 — bimodal', correct: false },
      { text: '3 — it appears only once', correct: false },
    ],
    explanation: '5 appears 3 times, 8 appears 2 times. Since 5 appears most often, mode = 5 (unimodal).',
  },
  {
    question: 'An outlier score of 100 is added to: 60, 65, 65, 70, 68. Which average is LEAST affected?',
    emoji: '🌪️',
    options: [
      { text: 'Mean — it changes the most', correct: false },
      { text: 'Median — it shifts slightly', correct: false },
      { text: 'Mode — it stays at 65 no matter what!', correct: true, emoji: '✅' },
      { text: 'All three change equally', correct: false },
    ],
    explanation: '⚡ The mode (65) stays the same even when you add an extreme outlier! This is mode\'s superpower — it\'s resistant to outliers.',
  },
];

function Confetti() {
  return (
    <div className="confetti-container">
      {Array.from({ length: 40 }, (_, i) => (
        <div key={i} className="confetti-piece" style={{
          left: `${Math.random() * 100}%`,
          background: ['#f59e0b','#6366f1','#10b981','#ec4899','#f97316','#ffffff'][i % 6],
          width: 8 + Math.random() * 8, height: 10 + Math.random() * 12,
          animationDuration: `${2 + Math.random() * 2}s`,
          animationDelay: `${Math.random() * 0.5}s`,
        }} />
      ))}
    </div>
  );
}

export default function ReflectPhase({ stats, onRestart, onGoHome }) {
  const [qIndex, setQIndex] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [showCert, setShowCert] = useState(false);

  const q = REFLECT_QUESTIONS[qIndex];

  // Play reflect intro on mount
  useEffect(() => {
    playAudio('/audio/reflect_intro.mp3');
  }, []);

  // Play question audio when question changes
  useEffect(() => {
    if (!done) {
      const t = setTimeout(() => playAudio(`/audio/reflect_${qIndex + 1}.mp3`), 1200);
      return () => clearTimeout(t);
    }
  }, [qIndex, done]);

  // Play certificate audio when cert shows
  useEffect(() => {
    if (showCert) playAudio('/audio/certificate.mp3');
  }, [showCert]);

  const handleAnswer = (opt) => {
    if (answered !== null) return;
    setAnswered(opt);
    if (opt.correct) {
      setScore(s => s + 1);
      playAudio('/audio/very_good.mp3');
    } else {
      playAudio('/audio/incorrect.mp3');
    }
  };

  const next = () => {
    if (qIndex + 1 < REFLECT_QUESTIONS.length) {
      setQIndex(i => i + 1);
      setAnswered(null);
    } else {
      setDone(true);
      setTimeout(() => setShowCert(true), 400);
    }
  };

  if (showCert) {
    const totalScore = stats?.score || 0;
    const totalXP = stats?.xp || 0;
    const ms = stats?.maxStreak || 0;
    const reflectScore = score;
    return (
      <div className="reflect-phase">
        <Confetti />
        <div className="certificate-card">
          <div className="cert-badge">🏆</div>
          <div className="cert-title">Mode Master!</div>
          <div className="cert-subtitle">
            You have completed the <strong>Mode in Statistics</strong> module!<br/>
            Grade 8 Mathematics
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
            {['🏅 Data Detective', '🧺 Stall Sorter', '📈 Market Watcher', '⚖️ Tie Breaker', '🌪️ Storm Chaser', '🔍 Case Closed'].map((b, i) => (
              <div key={i} style={{
                padding: '4px 10px', borderRadius: 20,
                background: 'rgba(255,193,7,0.1)', border: '1px solid rgba(255,193,7,0.3)',
                fontSize: '0.7rem', fontWeight: 700, color: 'var(--gold)', whiteSpace: 'nowrap',
              }}>{b}</div>
            ))}
          </div>

          <div className="cert-stats">
            <div className="cert-stat">
              <div className="cert-stat-value" style={{ color: 'var(--gold)' }}>{totalXP}</div>
              <div className="cert-stat-label">Total XP</div>
            </div>
            <div className="cert-stat">
              <div className="cert-stat-value" style={{ color: 'var(--green)' }}>{totalScore}</div>
              <div className="cert-stat-label">Practice Score</div>
            </div>
            <div className="cert-stat">
              <div className="cert-stat-value" style={{ color: 'var(--coral)' }}>{ms}🔥</div>
              <div className="cert-stat-label">Best Streak</div>
            </div>
          </div>

          <div style={{
            background: 'rgba(255,193,7,0.08)', border: '1px solid rgba(255,193,7,0.2)',
            borderRadius: 'var(--radius-md)', padding: 14, marginBottom: 16,
            fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--gold)',
          }}>
            🔍 Reflect Score: {reflectScore}/{REFLECT_QUESTIONS.length}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-outline btn-sm" onClick={onGoHome}>🏠 Home</button>
            <button className="btn btn-primary btn-sm" onClick={onRestart}>🔄 Try Again</button>
          </div>
        </div>
      </div>
    );
  }

  if (done && !showCert) {
    return (
      <div className="reflect-phase">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎊</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>
            Reflect Score: {score}/{REFLECT_QUESTIONS.length}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reflect-phase">
      <div className="reflect-header">
        <div className="reflect-label">📓 Reflect & Remember</div>
        <div className="reflect-sublabel">Test your understanding of Mode!</div>
      </div>

      <div className="reflect-card">
        <div className="mascot-container" style={{ marginBottom: 12 }}>
          <div className="mascot" style={{ width: 60, height: 60, fontSize: '1.6rem' }}>🕵️</div>
          <div className="speech-bubble" style={{ fontSize: '0.9rem' }}>
            Let's see what you remember!
          </div>
        </div>

        <div style={{ fontSize: '1.6rem', marginBottom: 10 }}>{q.emoji}</div>
        <div className="reflect-card-title">{q.question}</div>

        <div className="reflect-options">
          {q.options.map((opt, i) => {
            let className = 'reflect-option';
            if (answered !== null) {
              if (opt.correct) className += ' correct';
              else if (answered === opt) className += ' wrong';
            }
            return (
              <button
                key={i}
                className={className}
                onClick={() => handleAnswer(opt)}
                disabled={answered !== null}
              >
                <span className="reflect-option-emoji">{opt.correct && answered !== null ? '✅' : answered === opt && !opt.correct ? '❌' : '○'}</span>
                {opt.text}
              </button>
            );
          })}
        </div>

        {answered !== null && (
          <div style={{
            padding: '12px 16px', borderRadius: 'var(--radius-md)', marginTop: 8,
            background: answered.correct ? 'rgba(76,175,80,0.1)' : 'rgba(239,83,80,0.1)',
            border: `1px solid ${answered.correct ? 'var(--green)' : 'var(--red)'}`,
            fontSize: '0.9rem', color: 'var(--text-secondary)', textAlign: 'left',
          }}>
            {q.explanation}
          </div>
        )}

        {answered !== null && (
          <button className="btn btn-primary btn-sm" style={{ marginTop: 14 }} onClick={next}>
            {qIndex + 1 < REFLECT_QUESTIONS.length ? 'Next Question →' : '🏆 See My Certificate!'}
          </button>
        )}

        {/* Progress dots */}
        <div className="reflect-progress">
          {REFLECT_QUESTIONS.map((_, i) => (
            <div key={i} className={`reflect-dot ${i < qIndex ? 'done' : i === qIndex ? 'active' : ''}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

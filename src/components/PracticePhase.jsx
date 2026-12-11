import { useState, useCallback, useRef, useEffect } from 'react';
import { playAudio } from '../utils/audioManager';

// ── Question Engine ───────────────────────────────────────────────────────────
const NAMES = ['John', 'Mike', 'Sarah', 'Priya', 'Aisha', 'Wei', 'Carlos', 'Fatima', 'Kofi', 'Yuki', 'Liam', 'Sofia', 'Emma', 'Ravi', 'Zara', 'Hans', 'Elena', 'Lucas'];
const CONTEXTS = ['shoe sizes', 'test scores', 'pets', 'favourite colours', 'music genres', 'sports', 'daily steps', 'temperatures', 'book genres', 'snack votes'];
const SNACKS = ['🍕 Pizza', '🍜 Noodles', '🌮 Tacos', '🍣 Sushi', '🧁 Cupcake', '🍔 Burger', '🌯 Wrap', '🍩 Donut'];
const PETS = ['🐶 Dog', '🐱 Cat', '🐠 Fish', '🐦 Bird', '🐰 Rabbit'];
const SPORTS = ['⚽ Soccer', '🏀 Basketball', '🎾 Tennis', '🏊 Swimming', '🏐 Volleyball'];
const COLOURS = ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange'];
const GENRES = ['Fantasy', 'Mystery', 'Sci-Fi', 'Romance', 'Thriller', 'Non-fiction'];

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function pickRandom(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeOptions(correct, distractors, rng) {
  const opts = [correct, ...distractors.filter(d => d !== correct).slice(0, 3)];
  while (opts.length < 4) opts.push(String(Number(correct) + opts.length));
  return shuffle([...new Set(opts)].slice(0, 4), rng);
}

function computeMode(arr) {
  const freq = {};
  arr.forEach(v => { freq[String(v)] = (freq[String(v)] || 0) + 1; });
  const maxF = Math.max(...Object.values(freq));
  const allSame = Object.values(freq).every(f => f === maxF);
  if (allSame && Object.keys(freq).length > 1) return { modes: [], freq: maxF, type: 'nomode' };
  const modes = Object.entries(freq).filter(([, f]) => f === maxF).map(([v]) => v);
  return { modes, freq: maxF, type: modes.length === 1 ? 'unimodal' : modes.length === 2 ? 'bimodal' : 'multimodal' };
}

// Ten generator functions — one per question type
const GENERATORS = [
  // Q1: Mode from unordered list (numbers)
  (rng) => {
    const mode = 2 + Math.floor(rng() * 8);
    const count = 3 + Math.floor(rng() * 3);
    const others = Array.from({ length: 5 }, () => {
      let v; do { v = 1 + Math.floor(rng() * 10); } while (v === mode); return v;
    });
    const data = shuffle([...Array(count).fill(mode), ...others], rng);
    const name = pickRandom(NAMES, rng);
    const ctx = pickRandom(CONTEXTS, rng);
    return {
      q: `${name} recorded the following data about ${ctx}: ${data.join(', ')}. What is the mode?`,
      correct: String(mode),
      options: makeOptions(String(mode), [String(others[0]), String(Math.max(...data)), String(count)], rng),
      type: 'Q1', hint: 'Count how many times each value appears.'
    };
  },
  // Q2: Mode from frequency table
  (rng) => {
    const items = shuffle([...SNACKS], rng).slice(0, 4);
    const freqs = items.map((_, i) => i === 0 ? 7 + Math.floor(rng() * 4) : 2 + Math.floor(rng() * 4));
    // Ensure first is mode
    freqs[0] = Math.max(...freqs) + 1;
    const name = pickRandom(NAMES, rng);
    const tableStr = items.map((it, i) => `${it}: ${freqs[i]}`).join(' | ');
    return {
      q: `${name} made a frequency table: ${tableStr}. What is the mode?`,
      correct: items[0],
      options: makeOptions(items[0], items.slice(1), rng),
      type: 'Q2', hint: 'Find the item with the highest frequency.'
    };
  },
  // Q3: Mode from bar chart description
  (rng) => {
    const cats = shuffle([...SPORTS], rng).slice(0, 4);
    const heights = [9 + Math.floor(rng() * 4), ...cats.slice(1).map(() => 2 + Math.floor(rng() * 6))];
    const tableStr = cats.map((c, i) => `${c}=${heights[i]}`).join(', ');
    const name = pickRandom(NAMES, rng);
    return {
      q: `A bar chart shows votes for each sport: ${tableStr}. Which sport is the mode?`,
      correct: cats[0],
      options: makeOptions(cats[0], cats.slice(1), rng),
      type: 'Q3', hint: 'The tallest bar in a chart = the mode!'
    };
  },
  // Q4: Mode from tally chart (numbers)
  (rng) => {
    const mode = 1 + Math.floor(rng() * 9);
    const tallies = {};
    tallies[mode] = 5 + Math.floor(rng() * 3);
    for (let i = 0; i < 4; i++) {
      let v; do { v = 1 + Math.floor(rng() * 9); } while (v === mode || tallies[v]);
      tallies[v] = 1 + Math.floor(rng() * 3);
    }
    const tallyStr = Object.entries(tallies).map(([k, v]) => `${k}: ${'I'.repeat(v)}`).join(' | ');
    const name = pickRandom(NAMES, rng);
    return {
      q: `${name}'s tally chart: ${tallyStr}. What is the mode?`,
      correct: String(mode),
      options: makeOptions(String(mode), Object.keys(tallies).filter(k => k !== String(mode)), rng),
      type: 'Q4', hint: 'Count the tally marks — most marks = mode!'
    };
  },
  // Q5: Classify unimodal/bimodal/multimodal/no mode
  (rng) => {
    const scenarios = [
      { data: [3,3,3,5,7,8,9], type: 'unimodal', label: 'Unimodal' },
      { data: [4,4,7,7,2,9], type: 'bimodal', label: 'Bimodal' },
      { data: [1,2,3,4,5,6,7], type: 'nomode', label: 'No Mode' },
      { data: [2,2,5,5,8,8,3], type: 'multimodal', label: 'Multimodal' },
    ];
    const sc = pickRandom(scenarios, rng);
    const data = shuffle([...sc.data], rng);
    return {
      q: `Classify this dataset: ${data.join(', ')}. How many modes does it have?`,
      correct: sc.label,
      options: makeOptions(sc.label, ['Unimodal', 'Bimodal', 'No Mode', 'Multimodal'].filter(l => l !== sc.label), rng),
      type: 'Q5', hint: 'Find the most frequent value(s), then classify!'
    };
  },
  // Q6: Word problem — categorical mode
  (rng) => {
    const name = pickRandom(NAMES, rng);
    const categories = shuffle([...PETS], rng).slice(0, 4);
    const counts = [5 + Math.floor(rng() * 3), 2, 3, 1];
    const dataArr = categories.flatMap((c, i) => Array(counts[i]).fill(c));
    const shuffledData = shuffle(dataArr, rng);
    const displayStr = shuffledData.slice(0, 10).join(', ') + (shuffledData.length > 10 ? '...' : '');
    return {
      q: `${name} asked 11 classmates about their pets: ${displayStr}. What is the modal pet?`,
      correct: categories[0],
      options: makeOptions(categories[0], categories.slice(1), rng),
      type: 'Q6', hint: 'Tally each pet — the most popular one is the mode!'
    };
  },
  // Q7: Missing value — find x
  (rng) => {
    const mode = 3 + Math.floor(rng() * 7);
    const base = [mode, mode, mode + 2, mode + 4, mode - 1];
    const name = pickRandom(NAMES, rng);
    return {
      q: `${name} has the data: ${base.join(', ')}, x. The mode is ${mode}. What could x be?`,
      correct: String(mode),
      options: makeOptions(String(mode), [String(mode + 1), String(mode - 1), String(mode + 3)], rng),
      type: 'Q7', hint: `x must be ${mode} to maintain the mode!`
    };
  },
  // Q8: Choose best average
  (rng) => {
    const scenarios = [
      { q: 'Sarah wants to know the most popular shirt size sold in a shop. Which average should she use?', a: 'Mode' },
      { q: 'John wants to find the typical test score. There is one very high score of 100. Which average is least affected?', a: 'Mode' },
      { q: 'Mike is choosing which food to stock for a party based on what most people prefer. Which average should he use?', a: 'Mode' },
      { q: 'Priya counts votes for the most popular pet in class. Which average tells her the winner?', a: 'Mode' },
    ];
    const sc = pickRandom(scenarios, rng);
    return {
      q: sc.q,
      correct: sc.a,
      options: makeOptions(sc.a, ['Mean', 'Median', 'Range'], rng),
      type: 'Q8', hint: 'Mode is best for finding the most popular/common value.'
    };
  },
  // Q9: Outlier effect
  (rng) => {
    const base = [5, 5, 5, 6, 7, 8];
    const outlier = 100;
    const withOutlier = [...base, outlier];
    const baseMean = +(base.reduce((a,b)=>a+b,0)/base.length).toFixed(1);
    const newMean = +(withOutlier.reduce((a,b)=>a+b,0)/withOutlier.length).toFixed(1);
    const name = pickRandom(NAMES, rng);
    return {
      q: `${name}'s scores are: ${base.join(', ')}. A score of ${outlier} is added. Which average stays the same?`,
      correct: 'Mode',
      options: makeOptions('Mode', ['Mean', 'Median', 'All change'], rng),
      type: 'Q9', hint: 'The outlier greatly affects the mean, but the mode stays at 5!'
    };
  },
  // Q10: Modal class from grouped data
  (rng) => {
    const name = pickRandom(NAMES, rng);
    const classes = [
      { label: '10–19', freq: 3 + Math.floor(rng() * 4) },
      { label: '20–29', freq: 8 + Math.floor(rng() * 5) },
      { label: '30–39', freq: 5 + Math.floor(rng() * 4) },
      { label: '40–49', freq: 2 + Math.floor(rng() * 3) },
    ];
    const maxF = Math.max(...classes.map(c => c.freq));
    const modalClass = classes.find(c => c.freq === maxF).label;
    const tableStr = classes.map(c => `${c.label}: ${c.freq}`).join(' | ');
    return {
      q: `${name} grouped data into classes: ${tableStr}. What is the modal class?`,
      correct: modalClass,
      options: makeOptions(modalClass, classes.filter(c => c.label !== modalClass).map(c => c.label), rng),
      type: 'Q10', hint: 'The modal class is the class with the highest frequency!'
    };
  },
];

// Generate 10 unique questions for a given world (seed = worldId * 1000 + attempt * 100)
function generateWorldQuestions(worldId, attempt = 0) {
  const seed = worldId * 10000 + attempt * 100 + Date.now() % 100;
  const rng = seededRandom(seed);
  const questions = [];
  const usedSignatures = new Set();
  let tries = 0;

  while (questions.length < 10 && tries < 100) {
    tries++;
    const genIndex = Math.floor(rng() * GENERATORS.length);
    const gen = GENERATORS[genIndex];
    const q = gen(seededRandom(seed + questions.length * 7 + tries));
    const sig = `${q.type}:${q.correct}:${q.q.slice(0, 30)}`;
    if (!usedSignatures.has(sig) && q.options.includes(q.correct)) {
      usedSignatures.add(sig);
      questions.push({ ...q, id: questions.length });
    }
  }

  return questions;
}

// ── Worlds config ─────────────────────────────────────────────────────────────
const WORLDS_DATA = [
  { id: 0, name: 'Festival Gate',      icon: '🎪', color: '#7C3AED', desc: 'Basic mode from lists',          types: 'Q1' },
  { id: 1, name: 'Flag Market',        icon: '🚩', color: '#EC4899', desc: 'Value vs frequency',             types: 'Q1,Q4' },
  { id: 2, name: 'Spice Bazaar',       icon: '🌶️', color: '#F59E0B', desc: 'Frequency tables',               types: 'Q2,Q4' },
  { id: 3, name: 'Sports Arena',       icon: '🏟️', color: '#10B981', desc: 'Bar charts & tallies',           types: 'Q3,Q4' },
  { id: 4, name: 'Language Lighthouse',icon: '🗼', color: '#4F46E5', desc: 'Categorical word problems',      types: 'Q6' },
  { id: 5, name: 'Bimodal Bay',        icon: '⚡', color: '#E11D48', desc: 'Bimodal, multimodal, no mode',   types: 'Q5,Q1' },
  { id: 6, name: 'Mystery Mansion',    icon: '🏚️', color: '#D97706', desc: 'Missing value x',               types: 'Q7' },
  { id: 7, name: 'Mode Summit',        icon: '🌟', color: '#8B5CF6', desc: 'Mixed boss round!',              types: 'All' },
];

function calcXP(streak) { return 10 + (streak >= 5 ? 5 : 0); }
function calcStars(correct, total) {
  const pct = correct / total;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.6) return 1;
  return 0;
}

// ── Confetti ──────────────────────────────────────────────────────────────────
function Confetti() {
  const pieces = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    color: ['#f59e0b', '#6366f1', '#10b981', '#ec4899', '#f97316'][i % 5],
    duration: 2 + Math.random() * 2,
    delay: Math.random() * 0.5,
    width: 8 + Math.random() * 8,
    height: 10 + Math.random() * 10,
  }));
  return (
    <div className="confetti-container">
      {pieces.map(p => (
        <div key={p.id} className="confetti-piece" style={{
          left: `${p.left}%`, background: p.color,
          width: p.width, height: p.height,
          animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s`,
        }} />
      ))}
    </div>
  );
}

// ── Main PracticePhase ────────────────────────────────────────────────────────
export default function PracticePhase({ onComplete }) {
  const [currentWorld, setCurrentWorld] = useState(-1);
  const [worldResults, setWorldResults] = useState({});
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [xpPopup, setXpPopup] = useState(null);
  const [worldComplete, setWorldComplete] = useState(false);
  const [worldQuestions, setWorldQuestions] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const attemptRef = useRef(0);

  const q = worldQuestions[qIndex];

  // Play practice intro audio on mount
  useEffect(() => {
    playAudio('/audio/practice_intro.mp3');
  }, []);

  const startWorld = useCallback((worldId) => {
    attemptRef.current += 1;
    const questions = generateWorldQuestions(worldId, attemptRef.current);
    setWorldQuestions(questions);
    setCurrentWorld(worldId);
    setQIndex(0); setScore(0); setLives(3); setStreak(0);
    setWorldComplete(false); setFeedback(null); setAnswered(false);
  }, []);

  const finishWorld = useCallback((finalScore, finalQLen) => {
    const stars = calcStars(finalScore, finalQLen);
    if (stars >= 2) { setShowConfetti(true); setTimeout(() => setShowConfetti(false), 2500); }
    setWorldResults(prev => ({ ...prev, [currentWorld]: { score: finalScore, total: finalQLen, stars } }));
    setWorldComplete(true);
  }, [currentWorld]);

  const backToMap = useCallback(() => {
    setCurrentWorld(-1); setWorldComplete(false); setFeedback(null);
  }, []);

  const handleAllComplete = useCallback(() => {
    const totalScore = Object.values(worldResults).reduce((a, r) => a + r.score, 0);
    const totalQ = Object.values(worldResults).reduce((a, r) => a + r.total, 0);
    onComplete({ score: totalScore, xp: totalXP, maxStreak, totalAnswered: totalQ, worldResults });
  }, [worldResults, totalXP, maxStreak, onComplete]);

  const advance = useCallback((currentScore, currentLives) => {
    setFeedback(null); setAnswered(false);
    if (qIndex + 1 < worldQuestions.length && currentLives > 0) {
      setQIndex(i => i + 1);
    } else {
      finishWorld(currentScore, worldQuestions.length);
    }
  }, [qIndex, worldQuestions.length, finishWorld]);

  const handleAnswer = useCallback((optIdx) => {
    if (answered || !q) return;
    setAnswered(true);
    const opt = q.options[optIdx];
    const isCorrect = opt === q.correct;

    if (isCorrect) {
      playAudio('/audio/very_good.mp3');
      const ns = streak + 1;
      const earned = calcXP(ns);
      const newScore = score + 1;
      setScore(newScore); setStreak(ns);
      setMaxStreak(ms => Math.max(ms, ns));
      setTotalXP(x => x + earned);
      setXpPopup(`+${earned} XP ⭐`);
      setTimeout(() => setXpPopup(null), 1500);
      setFeedback({ type: 'correct', message: ns >= 5 ? `🔥 ${ns} Streak!` : 'Correct! 🎉', sub: q.hint });
      setTimeout(() => advance(newScore, lives), 1800);
    } else {
      playAudio('/audio/incorrect.mp3');
      const newLives = lives - 1;
      setStreak(0); setLives(newLives);
      setFeedback({ type: 'wrong', message: 'Not quite!', sub: `Answer: ${q.correct}. ${q.hint}` });
      if (newLives <= 0) setTimeout(() => finishWorld(score, worldQuestions.length), 2000);
      else setTimeout(() => advance(score, newLives), 2200);
    }
  }, [streak, q, advance, lives, finishWorld, answered, score, worldQuestions.length]);

  // ── World Map ───────────────────────────────────────────────────────────────
  if (currentWorld < 0) {
    const allDone = WORLDS_DATA.every((_, i) => worldResults[i]);
    return (
      <div className="play-phase">
        {showConfetti && <Confetti />}
        <div className="play-header">
          <h2 className="play-title">🎯 Practice — Choose Your Zone!</h2>
          <p className="play-subtitle">Complete each world to unlock the next. Earn stars & XP!</p>
          {totalXP > 0 && <div className="play-xp-badge">⭐ {totalXP} XP earned</div>}
        </div>
        <div className="world-map">
          {WORLDS_DATA.map((w, i) => {
            const unlocked = i === 0 || worldResults[i - 1];
            const completed = worldResults[i];
            return (
              <div
                key={w.id}
                className={`world-card ${unlocked ? 'unlocked' : 'locked'} ${completed ? 'completed' : ''}`}
                onClick={() => unlocked && startWorld(i)}
                style={{ '--world-color': w.color }}
              >
                {!unlocked && <div className="world-lock">🔒</div>}
                <div className="world-icon">{w.icon}</div>
                <div className="world-name">{w.name}</div>
                <div className="world-desc">{w.desc}</div>
                {completed && (
                  <div className="world-stars">
                    {[1,2,3].map(s => <span key={s} style={{ opacity: s <= completed.stars ? 1 : 0.2 }}>⭐</span>)}
                    <span className="world-score">{completed.score}/10</span>
                  </div>
                )}
                {unlocked && !completed && <div className="world-play-btn">▶ PRACTICE</div>}
              </div>
            );
          })}
        </div>
        {allDone && (
          <button className="btn btn-green btn-lg" onClick={handleAllComplete} style={{ marginTop: 24, animation: 'bounceIn 0.5s ease' }}>
            🏆 Complete Your Journey!
          </button>
        )}
      </div>
    );
  }

  // ── World Complete ───────────────────────────────────────────────────────────
  if (worldComplete) {
    const w = WORLDS_DATA[currentWorld];
    const result = worldResults[currentWorld] || { score, total: worldQuestions.length, stars: calcStars(score, worldQuestions.length) };
    const isLastWorld = currentWorld === WORLDS_DATA.length - 1;
    const passed = result.stars >= 1;
    return (
      <div className="play-phase">
        {showConfetti && <Confetti />}
        <div className="world-complete-card">
          <div className="world-complete-icon">{w.icon}</div>
          <h2 className="world-complete-title">{w.name} Complete!</h2>
          <div className="world-complete-score">{result.score}/{result.total}</div>
          <div className="world-complete-stars">
            {[1,2,3].map(s => (
              <span key={s} className={`world-star ${s <= result.stars ? 'earned' : ''}`} style={{ animationDelay: `${s * 0.2}s` }}>⭐</span>
            ))}
          </div>
          <div className="world-complete-xp">⭐ {totalXP} total XP</div>
          {!passed && (
            <p style={{ color: 'var(--coral)', fontSize: '0.9rem', marginTop: 8 }}>
              Score ≥ 6/10 to unlock the next world. You got {result.score}/10. Try again!
            </p>
          )}
          <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-outline btn-sm" onClick={() => startWorld(currentWorld)}>🔄 Retry</button>
            <button className="btn btn-outline btn-sm" onClick={backToMap}>← Map</button>
            {isLastWorld ? (
              <button className="btn btn-green" onClick={handleAllComplete}>🏆 Finish!</button>
            ) : passed && (
              <button className="btn btn-primary" onClick={() => {
                setWorldResults(prev => ({ ...prev, [currentWorld]: result }));
                startWorld(currentWorld + 1);
              }}>Next World →</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Question View ────────────────────────────────────────────────────────────
  if (!q) return null;
  const w = WORLDS_DATA[currentWorld];
  const pct = Math.round((qIndex / worldQuestions.length) * 100);

  return (
    <div className="play-phase">
      <div className="play-world-badge" style={{ background: w.color }}>
        {w.icon} {w.name}
      </div>

      {/* HUD */}
      <div className="hud">
        <div className="hud-item">⭐ {totalXP}</div>
        <div className="hearts">
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} style={{ opacity: i < lives ? 1 : 0.2 }}>❤️</span>
          ))}
        </div>
        <div className={`hud-item ${streak >= 5 ? 'streak-fire' : ''}`}>🔥 {streak}x</div>
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: 700, marginBottom: 16 }}>
        <div className="progress-bar-container">
          <div className="progress-bar-label">
            <span>Question {qIndex + 1}/{worldQuestions.length}</span>
            <span>Score: {score}</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="question-card" style={{ animation: 'slideUp 0.3s ease' }}>
        <div className="question-badge">{q.type}</div>
        <div className="question-text">{q.q}</div>
        <div className="options-grid">
          {q.options.map((opt, i) => (
            <button
              key={i}
              className={`option-btn ${answered ? (opt === q.correct ? 'show-correct' : 'disabled') : ''}`}
              onClick={() => handleAnswer(i)}
              disabled={answered}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {xpPopup && <div className="xp-popup">{xpPopup}</div>}

      {feedback && (
        <div className="feedback-overlay">
          <div className={`feedback-content ${feedback.type}`}>
            <div className="feedback-emoji">{feedback.type === 'correct' ? '🎉' : '😮'}</div>
            <div className="feedback-message">{feedback.message}</div>
            <div className="feedback-sub">{feedback.sub}</div>
          </div>
        </div>
      )}
    </div>
  );
}

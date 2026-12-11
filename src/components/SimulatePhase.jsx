import { useState, useCallback, useEffect, useRef } from 'react';
import { playAudio } from '../utils/audioManager';

// ── Utility ───────────────────────────────────────────────────────────────────
function computeMode(arr) {
  if (!arr.length) return { modes: [], freq: 0, type: 'nomode' };
  const freq = {};
  arr.forEach(v => { const k = String(v); freq[k] = (freq[k] || 0) + 1; });
  const maxF = Math.max(...Object.values(freq));
  const modes = Object.entries(freq).filter(([, f]) => f === maxF).map(([k]) => k);
  const allSame = Object.values(freq).every(f => f === maxF);
  if (allSame && Object.keys(freq).length > 1) return { modes: [], freq: maxF, type: 'nomode' };
  const type = modes.length === 1 ? 'unimodal' : modes.length === 2 ? 'bimodal' : 'multimodal';
  return { modes, freq: maxF, type };
}

// ══════════════════════════════════════════════════════════════════════════════
// STATION 1 — VOTE RAIN: Votes fall from sky, land in bins, bar chart grows live
// ══════════════════════════════════════════════════════════════════════════════
const SNACK_POOL = [
  '🍕','🍕','🍕','🍕','🍕','🍕','🍕','🍕','🍕',
  '🍜','🍜','🍜','🍜',
  '🌮','🌮','🌮',
  '🍣','🍣','🍣','🍣',
];
const SNACK_META = {
  '🍕': { name: 'Pizza',   color: '#f59e0b' },
  '🍜': { name: 'Noodles', color: '#6366f1' },
  '🌮': { name: 'Tacos',   color: '#10b981' },
  '🍣': { name: 'Sushi',   color: '#ec4899' },
};

function Station1({ onComplete }) {
  const [counts, setCounts] = useState({ '🍕': 0, '🍜': 0, '🌮': 0, '🍣': 0 });
  const [falling, setFalling] = useState([]); // [{id, emoji, x, landed}]
  const [speed, setSpeed] = useState(800);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [guessed, setGuessed] = useState(null);
  const [done, setDone] = useState(false);
  const poolRef = useRef([...SNACK_POOL].sort(() => Math.random() - 0.5));
  const idxRef = useRef(0);
  const timerRef = useRef(null);

  const totalVotes = Object.values(counts).reduce((a, b) => a + b, 0);
  const maxCount = Math.max(...Object.values(counts));
  const { modes } = computeMode(Object.entries(counts).flatMap(([k, v]) => Array(v).fill(k)));

  const dropNext = useCallback(() => {
    if (idxRef.current >= poolRef.current.length) {
      setRunning(false);
      setFinished(true);
      return;
    }
    const emoji = poolRef.current[idxRef.current++];
    const id = Date.now() + Math.random();
    const x = 10 + Math.random() * 80;
    setFalling(prev => [...prev, { id, emoji, x, landed: false }]);
    // After fall animation, land in bin
    setTimeout(() => {
      setCounts(prev => ({ ...prev, [emoji]: (prev[emoji] || 0) + 1 }));
      setFalling(prev => prev.filter(f => f.id !== id));
    }, 900);
  }, []);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(dropNext, speed);
    return () => clearInterval(timerRef.current);
  }, [running, speed, dropNext]);

  const start = () => {
    poolRef.current = [...SNACK_POOL].sort(() => Math.random() - 0.5);
    idxRef.current = 0;
    setCounts({ '🍕': 0, '🍜': 0, '🌮': 0, '🍣': 0 });
    setFalling([]);
    setGuessed(null); setFinished(false); setDone(false);
    setRunning(true);
  };

  const handleGuess = (emoji) => {
    setGuessed(emoji);
    if (emoji === modes[0]) {
      playAudio('/audio/very_good.mp3');
      setTimeout(() => setDone(true), 1000);
    } else {
      playAudio('/audio/incorrect.mp3');
    }
  };

  return (
    <div>
      <div style={{ textAlign:'center', marginBottom:12 }}>
        <div style={{ fontSize:'0.95rem', color:'var(--text-secondary)', marginBottom:8 }}>
          🗳️ Votes are falling from the sky! Watch the bar chart grow and spot the <strong style={{color:'var(--gold)'}}>MODE</strong>!
        </div>
        {!running && !finished && (
          <button className="btn btn-primary btn-sm" onClick={start}>🚀 Start Vote Rain!</button>
        )}
        {running && (
          <div style={{display:'flex', gap:10, justifyContent:'center', alignItems:'center', flexWrap:'wrap'}}>
            <button className="btn btn-outline btn-sm" onClick={() => setSpeed(s => Math.max(200, s - 300))}>⏩ Faster</button>
            <span style={{color:'var(--text-muted)', fontSize:'0.85rem'}}>{totalVotes}/{SNACK_POOL.length} votes</span>
            <button className="btn btn-outline btn-sm" onClick={() => setSpeed(s => Math.min(1400, s + 300))}>🐢 Slower</button>
          </div>
        )}
      </div>

      {/* Falling votes animation area */}
      <div style={{
        position:'relative', height:80, background:'rgba(255,255,255,0.03)',
        borderRadius:'var(--radius-md)', overflow:'hidden', marginBottom:12,
        border:'1px dashed rgba(255,255,255,0.1)',
      }}>
        {falling.map(f => (
          <div key={f.id} style={{
            position:'absolute', left:`${f.x}%`, top:0, fontSize:'1.6rem',
            animation:'fallDown 0.9s ease forwards', pointerEvents:'none',
          }}>
            {f.emoji}
          </div>
        ))}
        {!running && !finished && (
          <div style={{display:'flex', alignItems:'center', justifyContent:'center', height:'100%', color:'var(--text-muted)', fontSize:'0.9rem'}}>
            Votes will appear here ↑
          </div>
        )}
      </div>

      {/* Live bar chart */}
      <div style={{ background:'rgba(255,255,255,0.03)', borderRadius:'var(--radius-md)', padding:'16px 20px', marginBottom:14 }}>
        {Object.entries(SNACK_META).map(([emoji, meta]) => {
          const count = counts[emoji] || 0;
          const isMode = finished && modes.includes(emoji);
          const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;
          return (
            <div key={emoji} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
              <div style={{ fontSize:'1.3rem', minWidth:28 }}>{emoji}</div>
              <div style={{ minWidth:52, fontSize:'0.85rem', color:'var(--text-muted)', fontWeight:700 }}>{meta.name}</div>
              <div style={{ flex:1, height:32, background:'rgba(255,255,255,0.06)', borderRadius:6, overflow:'hidden', position:'relative' }}>
                <div style={{
                  width:`${pct}%`, height:'100%', background: meta.color,
                  borderRadius:6, transition:'width 0.4s ease',
                  boxShadow: isMode ? `0 0 12px ${meta.color}80` : 'none',
                  border: isMode ? `2px solid ${meta.color}` : 'none',
                  display:'flex', alignItems:'center', justifyContent:'flex-end', paddingRight:6,
                  color:'rgba(0,0,0,0.8)', fontWeight:800, fontSize:'0.85rem',
                }}>{count > 1 ? count : ''}</div>
              </div>
              <div style={{ minWidth:28, fontWeight:700, color: isMode ? 'var(--gold)' : 'rgba(255,255,255,0.7)', fontSize:'1rem' }}>
                {count}{isMode && ' ⭐'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Running total */}
      <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap', marginBottom:12 }}>
        {Object.entries(counts).map(([emoji, count]) => (
          <div key={emoji} style={{
            padding:'6px 14px', background: count === maxCount && maxCount > 0 ? 'rgba(255,193,7,0.15)' : 'rgba(255,255,255,0.06)',
            border: `1px solid ${count === maxCount && maxCount > 0 ? 'rgba(255,193,7,0.4)' : 'rgba(255,255,255,0.1)'}`,
            borderRadius:'var(--radius-full)', fontFamily:'var(--font-display)', fontSize:'1rem', fontWeight:700,
          }}>
            {emoji} {count}
          </div>
        ))}
      </div>

      {finished && !guessed && (
        <div style={{ textAlign:'center' }}>
          <p style={{ fontFamily:'var(--font-display)', fontSize:'1.1rem', color:'var(--gold)', marginBottom:12 }}>
            🔍 All {totalVotes} votes cast! Which snack is the MODE?
          </p>
          <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
            {Object.keys(SNACK_META).map(emoji => (
              <button key={emoji} className="btn btn-outline btn-sm" onClick={() => handleGuess(emoji)} style={{ fontSize:'1.3rem', minWidth:'auto', padding:'10px 16px' }}>
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {guessed && (
        <div style={{
          padding:'14px 18px', borderRadius:'var(--radius-md)', textAlign:'center',
          background: guessed === modes[0] ? 'rgba(76,175,80,0.2)' : 'rgba(239,83,80,0.2)',
          border:`1px solid ${guessed === modes[0] ? 'var(--green)' : 'var(--red)'}`, marginTop:8,
        }}>
          <div style={{ fontSize:'1.5rem', marginBottom:6 }}>{guessed === modes[0] ? '🎉 Spot on!' : '❌ Not quite!'}</div>
          <div style={{ color:'var(--gold)', fontWeight:700 }}>
            MODE = {modes[0]} {SNACK_META[modes[0]]?.name} with {counts[modes[0]]} votes — the most!
          </div>
          {guessed !== modes[0] && (
            <button className="btn btn-sm btn-primary" style={{marginTop:8}} onClick={() => setGuessed(null)}>Try Again</button>
          )}
        </div>
      )}

      {done && (
        <div style={{ textAlign:'center', marginTop:16 }}>
          <div style={{ color:'var(--gold)', fontWeight:700, marginBottom:8 }}>🏅 Badge Earned: <strong>Vote Rain Spotter</strong>!</div>
          <button className="btn btn-green" onClick={onComplete}>Next Station →</button>
        </div>
      )}

      <style>{`@keyframes fallDown { from { top:0; opacity:1; } to { top:70px; opacity:0.3; } }`}</style>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// STATION 2 — DOT PLOT BUILDER: Place dots on a number line, watch mode emerge
// ══════════════════════════════════════════════════════════════════════════════
const DOT_SCENARIOS = [
  {
    title: 'Shoe Sizes at the Sports Stall',
    values: [6, 7, 8, 7, 9, 7, 8, 7, 6, 8, 7, 10],
    desc: 'Tap each number on the number line to place a dot for each shoe size in the list!',
    range: [5, 11],
  },
  {
    title: 'Daily Fruit Servings',
    values: [2, 3, 2, 4, 2, 5, 2, 3, 1, 2, 4, 3],
    desc: 'Each student reported how many fruit servings they eat per day. Place the dots!',
    range: [0, 6],
  },
];

function Station2({ onComplete }) {
  const [scenIdx, setScenIdx] = useState(0);
  const [placed, setPlaced] = useState([]);
  const [done, setDone] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const sc = DOT_SCENARIOS[scenIdx];
  const [min, max] = sc.range;
  const vals = sc.values;

  const freq = {};
  placed.forEach(v => { freq[v] = (freq[v] || 0) + 1; });
  const maxFreq = placed.length > 0 ? Math.max(...Object.values(freq)) : 0;
  const { modes } = computeMode(placed.map(String));
  const allPlaced = placed.length === vals.length;

  const placeDot = (val) => {
    if (placed.length >= vals.length) return;
    setPlaced(prev => [...prev, val]);
  };

  const removeLast = () => setPlaced(prev => prev.slice(0, -1));

  const handleCheck = () => {
    if (!allPlaced) return;
    setDone(true);
    playAudio('/audio/very_good.mp3');
    if (scenIdx === DOT_SCENARIOS.length - 1) setTimeout(() => setAllDone(true), 1200);
  };

  const nextScen = () => {
    setScenIdx(i => i + 1);
    setPlaced([]); setDone(false);
  };

  if (allDone) return (
    <div style={{ textAlign:'center' }}>
      <div style={{ color:'var(--gold)', fontWeight:700, marginBottom:8 }}>📍 Badge Earned: <strong>Dot Plot Pro</strong>!</div>
      <button className="btn btn-green" onClick={onComplete}>Next Station →</button>
    </div>
  );

  return (
    <div>
      <div className="station-badge-row">
        <div className="station-badge">Scenario {scenIdx + 1}/{DOT_SCENARIOS.length}</div>
        <div className="station-badge" style={{ background:'rgba(99,102,241,0.1)', color:'#a5b4fc' }}>
          {placed.length}/{vals.length} placed
        </div>
      </div>
      <div style={{ fontFamily:'var(--font-display)', fontSize:'1.1rem', fontWeight:600, marginBottom:6 }}>📍 {sc.title}</div>
      <div style={{ color:'var(--text-secondary)', fontSize:'0.9rem', marginBottom:14 }}>{sc.desc}</div>

      {/* Data list */}
      <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:'var(--radius-md)', padding:'10px 14px', marginBottom:14 }}>
        <div style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:6 }}>Data to plot:</div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
          {vals.map((v, i) => (
            <span key={i} style={{
              padding:'4px 10px', borderRadius:'var(--radius-full)',
              background: i < placed.length ? 'rgba(76,175,80,0.2)' : 'rgba(255,255,255,0.08)',
              border:`1px solid ${i < placed.length ? 'rgba(76,175,80,0.4)' : 'rgba(255,255,255,0.15)'}`,
              fontSize:'0.9rem', fontWeight:700, color: i < placed.length ? 'var(--green-light)' : 'rgba(255,255,255,0.7)',
              textDecoration: i < placed.length ? 'line-through' : 'none',
            }}>{v}</span>
          ))}
        </div>
      </div>

      {/* Number line with dots */}
      <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:'var(--radius-md)', padding:'16px', marginBottom:14 }}>
        <div style={{ display:'flex', alignItems:'flex-end', gap:4, justifyContent:'center', minHeight:140 }}>
          {Array.from({length: max - min + 1}, (_, i) => min + i).map(val => {
            const count = freq[val] || 0;
            const isMode = done && modes.includes(String(val));
            return (
              <div key={val} style={{ display:'flex', flexDirection:'column-reverse', alignItems:'center', gap:3 }}>
                {Array.from({length: count}, (_, di) => (
                  <div key={di} style={{
                    width:28, height:28, borderRadius:'50%',
                    background: isMode ? 'var(--gold)' : 'var(--blue-bright)',
                    border:`2px solid ${isMode ? '#fff' : 'rgba(255,255,255,0.4)'}`,
                    boxShadow: isMode ? '0 0 10px rgba(255,193,7,0.5)' : 'none',
                    transition:'background 0.3s ease',
                    animation: di === count - 1 ? 'bounceIn 0.3s ease' : 'none',
                  }}/>
                ))}
                {count > 0 && (
                  <div style={{ fontSize:'0.7rem', fontWeight:700, color: isMode ? 'var(--gold)' : 'rgba(255,255,255,0.4)' }}>
                    {count}{isMode ? '★' : ''}
                  </div>
                )}
                {/* Number line marker */}
                <div style={{ width:28, height:3, background:'rgba(255,255,255,0.3)', borderRadius:2 }}/>
                <div style={{
                  fontFamily:'var(--font-display)', fontSize:'1rem', fontWeight:700,
                  color: isMode ? 'var(--gold)' : 'rgba(255,255,255,0.7)',
                }}>{val}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Number buttons */}
      <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap', marginBottom:14 }}>
        {Array.from({length: max - min + 1}, (_, i) => min + i).map(val => (
          <button
            key={val}
            onClick={() => placeDot(val)}
            disabled={placed.length >= vals.length}
            style={{
              padding:'10px 16px', borderRadius:'var(--radius-md)',
              border:`2px solid ${freq[val] > 0 ? 'var(--blue-bright)' : 'rgba(255,255,255,0.15)'}`,
              background: freq[val] > 0 ? 'rgba(63,81,181,0.2)' : 'rgba(255,255,255,0.05)',
              color:'white', fontFamily:'var(--font-display)', fontSize:'1.1rem', fontWeight:700,
              cursor: placed.length >= vals.length ? 'not-allowed' : 'pointer',
              opacity: placed.length >= vals.length ? 0.5 : 1, transition:'0.2s ease',
            }}
          >{val}</button>
        ))}
        <button onClick={removeLast} disabled={placed.length === 0} className="btn btn-outline btn-sm" style={{minWidth:'auto'}}>
          ↩ Undo
        </button>
      </div>

      {!done ? (
        <div style={{ textAlign:'center' }}>
          <button className={`btn btn-sm ${allPlaced ? 'btn-primary' : 'btn-outline'}`} onClick={handleCheck} disabled={!allPlaced}>
            {allPlaced ? '🔍 Reveal the MODE!' : `Place ${vals.length - placed.length} more dots`}
          </button>
        </div>
      ) : (
        <div style={{
          padding:'14px 18px', borderRadius:'var(--radius-md)', textAlign:'center',
          background:'rgba(76,175,80,0.15)', border:'1px solid rgba(76,175,80,0.4)', marginTop:8,
        }}>
          <div style={{ fontSize:'1.3rem', marginBottom:6 }}>🎉 The MODE appears!</div>
          <div style={{ color:'var(--gold)', fontWeight:700, marginBottom:4 }}>
            Mode = <strong>{modes.join(', ')}</strong> — the tallest column(s) on your dot plot!
          </div>
          <div style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>
            It appears {maxFreq} times — more than any other value!
          </div>
          {scenIdx < DOT_SCENARIOS.length - 1 ? (
            <button className="btn btn-primary btn-sm" style={{marginTop:10}} onClick={nextScen}>Next Scenario →</button>
          ) : (
            <button className="btn btn-green btn-sm" style={{marginTop:10}} onClick={handleCheck}>Finish!</button>
          )}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// STATION 3 — BIMODAL SANDBOX: Animated bar builder with live classification
// ══════════════════════════════════════════════════════════════════════════════
const CATEGORIES_S3 = [
  { id:'soccer', label:'⚽ Soccer',     color:'#f59e0b' },
  { id:'basket', label:'🏀 Basketball', color:'#6366f1' },
  { id:'tennis', label:'🎾 Tennis',     color:'#10b981' },
  { id:'swim',   label:'🏊 Swimming',   color:'#ec4899' },
  { id:'volley', label:'🏐 Volleyball', color:'#f97316' },
];

const MISSIONS = [
  { target:'unimodal',   hint:'Make ONE bar clearly taller than all others!',           label:'Unimodal — 1 mode' },
  { target:'bimodal',    hint:'Make EXACTLY TWO bars the same height (and tallest)!',   label:'Bimodal — 2 modes' },
  { target:'nomode',     hint:'Make ALL bars exactly equal height!',                    label:'No Mode — all equal' },
  { target:'multimodal', hint:'Make THREE or more bars tied for the tallest!',          label:'Multimodal — 3+ modes' },
];

const CLASS_INFO = {
  unimodal:   { label:'UNIMODAL',   emoji:'1️⃣', color:'var(--green)',  bg:'rgba(76,175,80,0.15)' },
  bimodal:    { label:'BIMODAL',    emoji:'2️⃣', color:'#a5b4fc',       bg:'rgba(99,102,241,0.15)' },
  multimodal: { label:'MULTIMODAL', emoji:'🔢', color:'var(--gold)',    bg:'rgba(255,193,7,0.15)' },
  nomode:     { label:'NO MODE',    emoji:'❌', color:'#ef9a9a',        bg:'rgba(239,83,80,0.15)' },
};

function Station3({ onComplete }) {
  const [bars, setBars] = useState({ soccer:4, basket:4, tennis:4, swim:4, volley:4 });
  const [mission, setMission] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [allDone, setAllDone] = useState(false);

  const vals = Object.values(bars);
  const { type } = computeMode(vals.map(String));
  const cls = CLASS_INFO[type];
  const target = MISSIONS[mission].target;
  const isMatch = type === target;
  const maxH = Math.max(...vals);

  const adjust = (id, delta) => {
    setBars(prev => ({ ...prev, [id]: Math.max(1, Math.min(10, prev[id] + delta)) }));
  };

  const handleConfirm = () => {
    if (!isMatch) return;
    setCelebrate(true);
    playAudio('/audio/very_good.mp3');
    if (mission === MISSIONS.length - 1) { setTimeout(() => setAllDone(true), 900); return; }
    setTimeout(() => {
      setMission(m => m + 1);
      setBars({ soccer:4, basket:4, tennis:4, swim:4, volley:4 });
      setCelebrate(false);
    }, 900);
  };

  if (allDone) return (
    <div style={{ textAlign:'center' }}>
      <div style={{ color:'var(--gold)', fontWeight:700, marginBottom:8 }}>⚖️ Badge Earned: <strong>Mode Sculptor</strong>!</div>
      <button className="btn btn-green" onClick={onComplete}>Next Station →</button>
    </div>
  );

  return (
    <div>
      <div className="station-badge-row">
        <div className="station-badge">Mission {mission + 1}/{MISSIONS.length}</div>
        <div className="station-badge" style={{ background: cls.bg, color: cls.color }}>
          {cls.emoji} Current: {cls.label}
        </div>
      </div>

      {/* Mission brief */}
      <div style={{
        background:'rgba(255,193,7,0.08)', border:'1px solid rgba(255,193,7,0.25)',
        borderRadius:'var(--radius-md)', padding:'12px 16px', marginBottom:16,
        fontFamily:'var(--font-display)', fontSize:'1.05rem', color:'var(--gold)',
      }}>
        🎯 Mission: Create <strong>{MISSIONS[mission].label}</strong><br/>
        <span style={{ fontSize:'0.85rem', color:'rgba(255,193,7,0.7)' }}>💡 {MISSIONS[mission].hint}</span>
      </div>

      {/* Live Bar Chart — tap +/- to adjust bars */}
      <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:'var(--radius-md)', padding:'20px 16px', marginBottom:14 }}>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'center', gap:12, height:160, marginBottom:8 }}>
          {CATEGORIES_S3.map(cat => {
            const h = bars[cat.id];
            const isTop = h === maxH;
            const pct = (h / 10) * 100;
            return (
              <div key={cat.id} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                <div style={{
                  fontFamily:'var(--font-display)', fontSize:'0.9rem', fontWeight:700,
                  color: isTop ? 'var(--gold)' : 'rgba(255,255,255,0.4)',
                }}>{h}</div>
                <div style={{
                  width:40, height:`${pct}%`, minHeight:4,
                  background: cat.color, borderRadius:'4px 4px 0 0',
                  transition:'height 0.2s ease',
                  boxShadow: isTop ? `0 0 14px ${cat.color}80` : 'none',
                  border: isTop ? `2px solid ${cat.color}` : '2px solid transparent',
                }}/>
                <div style={{ fontSize:'0.75rem', fontFamily:'var(--font-display)', color:'rgba(255,255,255,0.6)', textAlign:'center', maxWidth:50 }}>
                  {cat.label.split(' ')[0]}
                </div>
              </div>
            );
          })}
        </div>
        {/* +/- controls */}
        <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
          {CATEGORIES_S3.map(cat => (
            <div key={cat.id} style={{ display:'flex', alignItems:'center', gap:4 }}>
              <button onClick={() => adjust(cat.id, -1)} style={{
                width:28, height:28, borderRadius:'50%', border:'1px solid rgba(255,255,255,0.2)',
                background:'rgba(255,255,255,0.08)', color:'white', fontSize:'1rem', cursor:'pointer',
              }}>−</button>
              <span style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.5)' }}>{cat.label.split(' ')[0]}</span>
              <button onClick={() => adjust(cat.id, 1)} style={{
                width:28, height:28, borderRadius:'50%', border:'1px solid rgba(255,255,255,0.2)',
                background:'rgba(255,255,255,0.08)', color:'white', fontSize:'1rem', cursor:'pointer',
              }}>+</button>
            </div>
          ))}
        </div>
      </div>

      {/* Classification display */}
      <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap', marginBottom:16 }}>
        {Object.entries(CLASS_INFO).map(([k, v]) => (
          <div key={k} style={{
            padding:'7px 16px', borderRadius:'var(--radius-full)', fontFamily:'var(--font-display)',
            fontSize:'0.9rem', fontWeight:700,
            background: type === k ? v.bg : 'rgba(255,255,255,0.03)',
            color: type === k ? v.color : 'rgba(255,255,255,0.2)',
            border:`2px solid ${type === k ? v.color : 'rgba(255,255,255,0.08)'}`,
            transition:'0.2s ease', transform: type === k ? 'scale(1.08)' : 'scale(1)',
          }}>
            {v.emoji} {v.label}
          </div>
        ))}
      </div>

      <div style={{ textAlign:'center' }}>
        <button
          className={`btn btn-sm ${isMatch ? 'btn-green' : 'btn-primary'}`}
          onClick={handleConfirm}
          disabled={!isMatch}
          style={{ opacity: isMatch ? 1 : 0.5 }}
        >
          {celebrate ? '🎉 Nailed it!' : isMatch ? `✅ Confirm ${CLASS_INFO[target].label}!` : `Keep adjusting — target: ${MISSIONS[mission].label}`}
        </button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// STATION 4 — OUTLIER STORM: Animated scatter, watch mean shift but mode stays
// ══════════════════════════════════════════════════════════════════════════════
function Station4({ onComplete }) {
  const [outlier, setOutlier] = useState(null);
  const [phase, setPhase] = useState(0); // 0=pick, 1=observe, 2=answer
  const [answered, setAnswered] = useState(null);
  const [correct, setCorrect] = useState(false);
  const [done, setDone] = useState(false);

  const BASE = [65, 70, 70, 72, 70, 68, 73, 70, 71, 69];
  const OUTLIER_OPTIONS = [25, 150, 200, 500];
  const data = outlier !== null ? [...BASE, outlier] : BASE;

  const freq = {};
  BASE.forEach(v => { freq[v] = (freq[v] || 0) + 1; });
  const baseMode = 70;
  const baseMean = +(BASE.reduce((a,b)=>a+b,0)/BASE.length).toFixed(1);
  const newMean = outlier !== null ? +(data.reduce((a,b)=>a+b,0)/data.length).toFixed(1) : null;
  const meanShift = outlier !== null ? Math.abs(newMean - baseMean).toFixed(1) : 0;

  const minVal = Math.min(...data, 50);
  const maxVal = Math.max(...data);
  const range = maxVal - minVal || 1;

  const handleAnswer = (avg) => {
    setAnswered(avg);
    setCorrect(avg === 'mode');
    if (avg === 'mode') {
      playAudio('/audio/very_good.mp3');
      setTimeout(() => setDone(true), 1200);
    } else {
      playAudio('/audio/incorrect.mp3');
    }
  };

  return (
    <div>
      <div className="station-badge-row">
        <div className="station-badge">🌪️ Outlier Storm</div>
      </div>
      <div style={{ color:'var(--text-secondary)', fontSize:'0.95rem', marginBottom:14 }}>
        Professor Storm throws extreme outlier values at our data! Watch how the <strong style={{color:'#a5b4fc'}}>mean</strong> gets blown away while the <strong style={{color:'var(--gold)'}}>mode</strong> stays calm!
      </div>

      {/* Base data info */}
      <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:'var(--radius-md)', padding:'12px 16px', marginBottom:14 }}>
        <div style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:6 }}>📋 Class test scores (base data):</div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:10 }}>
          {BASE.map((v, i) => (
            <span key={i} style={{
              padding:'4px 10px', borderRadius:'var(--radius-full)', fontWeight:700,
              background: v === baseMode ? 'rgba(255,193,7,0.2)' : 'rgba(255,255,255,0.08)',
              border:`1px solid ${v === baseMode ? 'rgba(255,193,7,0.4)' : 'rgba(255,255,255,0.1)'}`,
              color: v === baseMode ? 'var(--gold)' : 'rgba(255,255,255,0.75)', fontSize:'0.9rem',
            }}>{v}</span>
          ))}
        </div>

        {/* Dot number line */}
        <div style={{ position:'relative', marginTop:10, marginBottom:4 }}>
          <div style={{ height:3, background:'rgba(255,255,255,0.2)', borderRadius:2, margin:'28px 0 6px' }}/>
          {data.map((v, i) => {
            const posX = ((v - minVal) / range) * 90;
            const isOutlier = i >= BASE.length;
            const samePos = data.slice(0, i).filter(x => x === v).length;
            return (
              <div key={i} style={{
                position:'absolute', left:`${posX}%`, bottom: 10 + samePos * 22,
                width:18, height:18, borderRadius:'50%',
                background: isOutlier ? 'var(--coral)' : v === baseMode ? 'var(--gold)' : 'var(--blue-bright)',
                border:`2px solid ${isOutlier ? 'var(--red)' : v === baseMode ? '#fff' : 'rgba(255,255,255,0.4)'}`,
                transform:'translateX(-50%)',
                boxShadow: isOutlier ? '0 0 10px rgba(255,112,67,0.6)' : v === baseMode ? '0 0 8px rgba(255,193,7,0.4)' : 'none',
                animation: isOutlier ? 'pulse 1s infinite' : 'none',
                transition:'0.3s ease',
              }}/>
            );
          })}
          {/* Mean line */}
          {outlier !== null && (
            <div style={{
              position:'absolute', left:`${((newMean - minVal)/range)*90}%`,
              bottom:0, width:3, height:60, background:'#a5b4fc', borderRadius:2,
              transform:'translateX(-50%)',
            }}>
              <div style={{ position:'absolute', top:-18, left:'50%', transform:'translateX(-50%)', fontSize:'0.65rem', color:'#a5b4fc', fontWeight:700, whiteSpace:'nowrap' }}>
                mean={newMean}
              </div>
            </div>
          )}
        </div>
        {/* Scale */}
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.65rem', color:'var(--text-muted)', marginTop:4 }}>
          <span>{minVal}</span><span style={{color:'var(--gold)'}}>← {baseMode} (Mode)</span><span>{maxVal}</span>
        </div>
      </div>

      {/* Averages comparison */}
      <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap', marginBottom:14 }}>
        <div style={{ padding:'10px 18px', borderRadius:'var(--radius-md)', background:'rgba(255,193,7,0.12)', border:'1px solid rgba(255,193,7,0.3)', textAlign:'center' }}>
          <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', fontWeight:700 }}>📌 MODE</div>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'1.4rem', fontWeight:700, color:'var(--gold)' }}>
            {baseMode} {outlier !== null && <span style={{fontSize:'0.8rem'}}>(unchanged!)</span>}
          </div>
        </div>
        <div style={{ padding:'10px 18px', borderRadius:'var(--radius-md)', background:'rgba(99,102,241,0.12)', border:'1px solid rgba(99,102,241,0.3)', textAlign:'center' }}>
          <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', fontWeight:700 }}>▲ MEAN</div>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'1.4rem', fontWeight:700, color:'#a5b4fc' }}>
            {outlier !== null ? newMean : baseMean}
            {outlier !== null && <span style={{fontSize:'0.75rem', color:'var(--coral)'}}> (+{meanShift}!)</span>}
          </div>
        </div>
      </div>

      {/* Outlier buttons */}
      <p style={{ color:'var(--gold)', fontSize:'0.9rem', textAlign:'center', marginBottom:8, fontWeight:600 }}>
        ⚡ Professor Storm throws an extreme score! Pick one:
      </p>
      <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap', marginBottom:16 }}>
        {OUTLIER_OPTIONS.map(opt => (
          <button key={opt} className={`btn btn-sm ${outlier === opt ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderColor: outlier === opt ? 'var(--coral)' : undefined, background: outlier === opt ? 'rgba(255,112,67,0.2)' : undefined }}
            onClick={() => { setOutlier(opt); setAnswered(null); setCorrect(false); }}>
            ⚡ {opt}
          </button>
        ))}
      </div>

      {outlier !== null && !answered && (
        <div style={{ textAlign:'center' }}>
          <p style={{ fontFamily:'var(--font-display)', fontSize:'1.1rem', color:'var(--gold)', marginBottom:10 }}>
            Which average is LEAST affected by the outlier?
          </p>
          <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
            {['mode', 'mean', 'median'].map(a => (
              <button key={a} className="btn btn-outline btn-sm" onClick={() => handleAnswer(a)}
                style={{ textTransform:'uppercase', fontFamily:'var(--font-display)' }}>
                {a}
              </button>
            ))}
          </div>
        </div>
      )}

      {answered && (
        <div style={{
          padding:'14px 18px', borderRadius:'var(--radius-md)', textAlign:'center',
          background: correct ? 'rgba(76,175,80,0.2)' : 'rgba(239,83,80,0.2)',
          border:`1px solid ${correct ? 'var(--green)' : 'var(--red)'}`, marginTop:8,
        }}>
          <div style={{ fontSize:'1.3rem', marginBottom:6 }}>{correct ? '🎉 Exactly right!' : '❌ Try again!'}</div>
          <div style={{ color:'var(--gold)', fontWeight:700 }}>
            The MODE stays at {baseMode} no matter what! The mean jumped by {meanShift} — that's the outlier effect!
          </div>
          {!correct && (
            <button className="btn btn-sm btn-primary" style={{marginTop:8}}
              onClick={() => { setAnswered(null); setCorrect(false); }}>Try Again</button>
          )}
        </div>
      )}

      {done && (
        <div style={{ textAlign:'center', marginTop:16 }}>
          <div style={{ color:'var(--gold)', fontWeight:700, marginBottom:8 }}>🌪️ Badge Earned: <strong>Storm Chaser</strong>!</div>
          <button className="btn btn-green" onClick={onComplete}>Next Station →</button>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// STATION 5 — MODE DETECTIVE: Animated reveal case files
// ══════════════════════════════════════════════════════════════════════════════
const CASES = [
  {
    story: 'Sarah collects colour votes at the festival. The winner colour appears exactly 5 times.',
    items: ['🔴 Red','🔴 Red','🔵 Blue','🔴 Red','🟡 Yellow','🔴 Red','🟢 Green','🔴 Red','🔵 Blue'],
    clue: 'The MODE is the colour that appears 5 times.',
    answer: '🔴 Red',
    options: ['🔴 Red', '🔵 Blue', '🟡 Yellow', '🟢 Green'],
    explain: '🔴 Red appears 5 times — the most of any colour. That is the MODE!',
  },
  {
    story: 'John records daily snack choices for a week. He wants to know the most common snack.',
    items: ['🍕','🍜','🍕','🌮','🍕','🍜','🌮'],
    clue: 'The MODE is what he ate the MOST days.',
    answer: '🍕 Pizza',
    options: ['🍕 Pizza', '🍜 Noodles', '🌮 Tacos', 'No mode'],
    explain: '🍕 Pizza appears 3 times — more than noodles (2) or tacos (2). MODE = Pizza!',
  },
  {
    story: 'Mike scores 6 penalty shots. His coach wants to find the modal score.',
    items: [3, 5, 3, 7, 5, 3],
    clue: 'Find the number that appears the most.',
    answer: '3',
    options: ['3', '5', '7', 'No mode'],
    explain: '3 appears 3 times, 5 appears 2 times, 7 appears 1 time. MODE = 3!',
  },
];

function Station5({ onComplete, onAllDone }) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [revealed, setRevealed] = useState([]);
  const [guess, setGuess] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const revealTimer = useRef(null);

  const c = CASES[caseIdx];
  const allRevealed = revealed.length === c.items.length;

  const startReveal = () => {
    setRevealed([]);
    revealTimer.current = setInterval(() => {
      setRevealed(prev => {
        if (prev.length >= c.items.length) {
          clearInterval(revealTimer.current);
          return prev;
        }
        return [...prev, c.items[prev.length]];
      });
    }, 400);
  };

  useEffect(() => () => clearInterval(revealTimer.current), []);

  const handleGuess = (opt) => {
    setGuess(opt);
    setSubmitted(true);
    const isOk = opt === c.answer;
    setCorrect(isOk);
    if (isOk) {
      playAudio('/audio/very_good.mp3');
      if (caseIdx === CASES.length - 1) {
        onComplete();
        setTimeout(() => setAllDone(true), 400);
      }
    } else {
      playAudio('/audio/incorrect.mp3');
    }
  };

  const nextCase = () => {
    setCaseIdx(i => i + 1);
    setRevealed([]); setGuess(null); setSubmitted(false); setCorrect(false);
  };

  if (allDone) return (
    <div style={{ textAlign:'center', padding:'8px 0' }}>
      <div style={{ fontSize:'3rem', marginBottom:10 }}>🎉</div>
      <div style={{ fontFamily:'var(--font-display)', fontSize:'1.3rem', fontWeight:700, color:'var(--gold)', marginBottom:6 }}>
        🔍 Badge Earned: <strong>Mode Detective</strong>!
      </div>
      <div style={{ color:'var(--text-secondary)', fontSize:'0.9rem', marginBottom:20 }}>
        All 5 stations complete! You are now a Mode Master.
      </div>
      <button
        className="btn btn-green btn-lg"
        onClick={onAllDone}
        style={{ animation:'bounceIn 0.5s ease', fontSize:'1.15rem' }}
      >
        🎯 Go to Practice Phase!
      </button>
    </div>
  );

  return (
    <div>
      <div className="station-badge-row">
        <div className="station-badge">🕵️ Case {caseIdx + 1} of {CASES.length}</div>
      </div>

      {/* Case file */}
      <div style={{
        background:'rgba(255,245,220,0.07)', border:'2px solid rgba(255,193,7,0.2)',
        borderRadius:'var(--radius-md)', padding:'16px 20px', marginBottom:14,
      }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:'1rem', color:'var(--gold)', fontWeight:700, marginBottom:6 }}>
          📁 Case File #{caseIdx + 1}
        </div>
        <div style={{ color:'var(--text-secondary)', fontSize:'0.95rem', marginBottom:10 }}>{c.story}</div>
        <div style={{
          background:'rgba(0,0,0,0.2)', borderRadius:'var(--radius-sm)', padding:'8px 12px',
          color:'rgba(255,193,7,0.8)', fontSize:'0.85rem', fontWeight:700,
        }}>
          🔑 Clue: {c.clue}
        </div>
      </div>

      {/* Evidence reveal */}
      <div style={{ background:'rgba(255,255,255,0.03)', borderRadius:'var(--radius-md)', padding:'14px', marginBottom:14 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <div style={{ fontSize:'0.85rem', color:'var(--text-muted)', fontWeight:700 }}>🔎 Evidence ({revealed.length}/{c.items.length})</div>
          {!allRevealed && (
            <button className="btn btn-outline btn-sm" onClick={startReveal}>
              {revealed.length === 0 ? '▶ Reveal Evidence' : '↩ Restart'}
            </button>
          )}
        </div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:8, minHeight:40 }}>
          {revealed.map((item, i) => {
            const countSoFar = revealed.slice(0, i + 1).filter(x => String(x) === String(item)).length;
            return (
              <span key={i} style={{
                padding:'6px 14px', borderRadius:'var(--radius-full)',
                background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.15)',
                fontFamily:'var(--font-display)', fontSize:'1.05rem', fontWeight:700,
                animation:'bounceIn 0.3s ease',
              }}>{item}</span>
            );
          })}
          {revealed.length === 0 && (
            <span style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>Tap "Reveal Evidence" to uncover clues one by one...</span>
          )}
        </div>

        {/* Live frequency counter */}
        {revealed.length > 0 && (
          <div style={{ marginTop:10, display:'flex', gap:8, flexWrap:'wrap' }}>
            {Object.entries(
              revealed.reduce((acc, v) => { const k = String(v); acc[k] = (acc[k] || 0) + 1; return acc; }, {})
            ).map(([k, cnt]) => (
              <div key={k} style={{
                padding:'4px 12px', borderRadius:'var(--radius-full)',
                background: cnt === Math.max(...Object.values(
                  revealed.reduce((a, v) => { const kk=String(v); a[kk]=(a[kk]||0)+1; return a; }, {})
                )) ? 'rgba(255,193,7,0.2)' : 'rgba(255,255,255,0.05)',
                border:`1px solid ${cnt === Math.max(...Object.values(
                  revealed.reduce((a, v) => { const kk=String(v); a[kk]=(a[kk]||0)+1; return a; }, {})
                )) ? 'rgba(255,193,7,0.4)' : 'rgba(255,255,255,0.1)'}`,
                fontSize:'0.85rem', fontWeight:700, color:'rgba(255,255,255,0.8)',
              }}>{k}: {cnt}×</div>
            ))}
          </div>
        )}
      </div>

      {/* Guess */}
      {allRevealed && !submitted && (
        <div style={{ textAlign:'center' }}>
          <p style={{ fontFamily:'var(--font-display)', fontSize:'1.1rem', color:'var(--gold)', marginBottom:10 }}>
            What is the MODE?
          </p>
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', justifyContent:'center' }}>
            {c.options.map(opt => (
              <button key={opt} className="btn btn-outline btn-sm" onClick={() => handleGuess(opt)}>
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {submitted && (
        <div style={{
          padding:'14px 18px', borderRadius:'var(--radius-md)', textAlign:'center',
          background: correct ? 'rgba(76,175,80,0.2)' : 'rgba(239,83,80,0.2)',
          border:`1px solid ${correct ? 'var(--green)' : 'var(--red)'}`, marginTop:8,
        }}>
          <div style={{ fontSize:'1.3rem', marginBottom:6 }}>{correct ? '🎉 Case Solved!' : '❌ Not quite!'}</div>
          <div style={{ color:'var(--gold)', fontWeight:700 }}>{c.explain}</div>
          {!correct && (
            <button className="btn btn-sm btn-primary" style={{marginTop:8}}
              onClick={() => { setSubmitted(false); setGuess(null); }}>Try Again</button>
          )}
          {correct && caseIdx < CASES.length - 1 && (
            <button className="btn btn-sm btn-green" style={{marginTop:8}} onClick={nextCase}>Next Case →</button>
          )}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN SimulatePhase
// ══════════════════════════════════════════════════════════════════════════════
const STATIONS = [
  { id:0, icon:'🌧️', name:'Vote Rain',      desc:'Watch votes fall live and spot the MODE emerging in real time!',              badge:'Station 1 of 5', component:Station1 },
  { id:1, icon:'📍', name:'Dot Plot Builder', desc:'Place dots on a number line to build a frequency display and find the MODE!', badge:'Station 2 of 5', component:Station2 },
  { id:2, icon:'⚖️', name:'Mode Sculptor',   desc:'Shape the bar chart to create unimodal, bimodal, multimodal or no-mode data!', badge:'Station 3 of 5', component:Station3 },
  { id:3, icon:'🌪️', name:'Outlier Storm',   desc:'See how outliers devastate the mean but leave the mode untouched!',          badge:'Station 4 of 5', component:Station4 },
  { id:4, icon:'🔍', name:'Mode Detective',  desc:'Reveal evidence one clue at a time and solve the mode mystery!',              badge:'Station 5 of 5', component:Station5 },
];

export default function SimulatePhase({ onComplete }) {
  const [activeStation, setActiveStation] = useState(0);
  const [completed, setCompleted] = useState(new Set());
  const [stationKey, setStationKey] = useState(0);

  const handleStationComplete = useCallback(() => {
    setCompleted(prev => new Set([...prev, activeStation]));
    if (activeStation < STATIONS.length - 1) {
      setActiveStation(s => s + 1);
      setStationKey(k => k + 1);
    }
  }, [activeStation]);

  const switchStation = (i) => {
    setActiveStation(i);
    setStationKey(k => k + 1);
  };

  const allDone = completed.size === STATIONS.length;
  const StationComp = STATIONS[activeStation].component;

  return (
    <div className="simulate-phase">
      <div className="simulate-header">
        <div className="simulate-label">🧪 Simulation Lab</div>
        <div className="simulate-sublabel">
          {completed.size}/{STATIONS.length} stations complete — {allDone ? '🎉 All done!' : 'explore each interactive station!'}
        </div>
      </div>

      {/* Station tabs */}
      <div className="station-tabs">
        {STATIONS.map((s, i) => (
          <button
            key={s.id}
            className={`station-tab ${i === activeStation ? 'active' : ''} ${completed.has(i) ? 'completed' : ''}`}
            onClick={() => switchStation(i)}
          >
            {completed.has(i) ? '✓ ' : ''}{s.icon} {s.name}
          </button>
        ))}
      </div>

      {/* Active station */}
      <div className="station-card">
        <div className="station-badge-row">
          <div className="station-badge">{STATIONS[activeStation].badge}</div>
          {completed.has(activeStation) && (
            <div className="station-badge" style={{ background:'rgba(76,175,80,0.15)', color:'var(--green)' }}>
              ✅ Completed
            </div>
          )}
        </div>
        <div className="station-title">{STATIONS[activeStation].icon} {STATIONS[activeStation].name}</div>
        <div className="station-desc">{STATIONS[activeStation].desc}</div>
        <StationComp
          key={stationKey}
          onComplete={handleStationComplete}
          onAllDone={onComplete}
        />
      </div>

      {/* Finish button — only shows if user navigates away from Station5 before seeing its badge */}
      {allDone && activeStation !== STATIONS.length - 1 && (
        <div style={{ textAlign:'center', marginTop:24 }}>
          <button className="btn btn-green btn-lg" onClick={onComplete} style={{ animation:'bounceIn 0.5s ease' }}>
            🎯 Go to Practice!
          </button>
        </div>
      )}
    </div>
  );
}

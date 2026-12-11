import { useState, useEffect, useCallback } from 'react';
import { playAudio, stopAudio } from '../utils/audioManager';

// ── Story slides — matching generated images ─────────────────────────────────
const STORY_SLIDES = [
  {
    // Matches story_vote_collection.png — Sarah with clipboard, John pointing at chart, festival
    img: '/images/story_vote_collection.png',
    title: "The Festival Vote Crisis 🗳️",
    text: "It was the opening day of the Global Youth Festival. Sarah rushed around with her clipboard collecting snack votes from 20 students — pizza, noodles, pizza, tacos, pizza, sushi... The votes were piling up in a messy jumble! John pointed at the growing stacks. 'We need a smarter way to count this chaos and pick the winner!'",
    highlight: '"When data has a repeated winner — the most frequent value — that\'s exactly what MODE finds!"',
    mascot: "Sarah needs our help sorting votes! 🕵️",
  },
  {
    // Real image: story_tally_chart.png — John at chalkboard with tally chart
    img: '/images/story_tally_chart.png',
    IllustrationComponent: null,
    title: "John's Tally Chart Trick 📋",
    text: "John took Sarah's messy list and carefully drew a tally chart. For every vote, he made a stroke. After every 4 strokes, he crossed them with a 5th to make bundles of 5 — easy to count! When he finished, Pizza had 9 marks — far more than anything else. That was the value appearing the MOST. John circled it with a golden marker!",
    highlight: '"The MODE is the value that appears most frequently — the one with the most tally marks!"',
    mascot: "Tally marks make spotting the mode easy! 📊",
  },
  {
    // Matches story_mode_definition.png — Priya with bar chart, MODE label on pizza bar
    img: '/images/story_mode_definition.png',
    title: "Priya Finds the Mode! ⭐",
    text: "Priya walked in and saw John's bar chart on the board. The pizza bar towered above all others with its golden crown and a star labelled MODE. 'That's it!' she said, pointing at the tallest bar. 'The value that appears MOST often in a dataset is called the MODE. Pizza is the mode — it won 9 votes, more than any other snack!'",
    highlight: '"The MODE = the value with the highest frequency. On a bar chart, it\'s always the TALLEST bar!"',
    mascot: "The tallest bar = the MODE! 🍕⭐",
  },
  {
    // Matches story_bimodal.png — Mike with scoreboard, Soccer & Basketball tied, BIMODAL
    img: '/images/story_bimodal.png',
    title: "Mike's Bimodal Surprise ⚽🏀",
    text: "Meanwhile, Mike ran a sports poll for the festival's sports day — 23 students voted. When he checked the bar chart, he got a shock: Soccer and Basketball were TIED at 7 votes each, both bars exactly the same height! 'Two winners!' Priya explained. 'When exactly two values share the highest frequency, we call the data BIMODAL — there are two modes!'",
    highlight: '"When TWO values share the highest frequency → BIMODAL (two modes). BOTH values are the mode!"',
    mascot: "Two modes = BIMODAL! Both are winners! 🏆🏆",
  },
  {
    // Matches story_no_mode.png — Aisha with language survey, NO MODE label
    img: '/images/story_no_mode.png',
    title: "Aisha's Language Lighthouse 🌍",
    text: "Aisha surveyed 6 friends at the Language Lighthouse booth. Each person spoke a completely different language — English, Spanish, French, Hindi, Arabic, Swahili. Every language appeared exactly once! When she tried to find the mode, she couldn't — no value repeated more than any other. A big red X appeared on her board: NO MODE. And that is a perfectly valid result!",
    highlight: '"When no value repeats more than others (all frequencies equal), the dataset has NO MODE — and that\'s fine!"',
    mascot: "No mode is a valid answer too! ❌🌍",
  },
];

export default function StoryPhase({ onComplete }) {
  const [slide, setSlide] = useState(0);
  const [anim, setAnim] = useState(false);
  const [textVis, setTextVis] = useState(false);
  const [hlVis, setHlVis] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  const s = STORY_SLIDES[slide];
  const isLast = slide === STORY_SLIDES.length - 1;
  const pct = ((slide + 1) / STORY_SLIDES.length) * 100;

  useEffect(() => {
    setTextVis(false);
    setHlVis(false);
    setImgErr(false);
    const t1 = setTimeout(() => setTextVis(true), 200);
    const t2 = setTimeout(() => setHlVis(true), 500);
    // Play matching story audio for this slide
    const t3 = setTimeout(() => playAudio(`/audio/story_${slide + 1}.mp3`), 300);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [slide]);

  const goNext = useCallback(() => {
    if (anim) return;
    stopAudio(); // stop current slide audio immediately
    setAnim(true);
    setTimeout(() => {
      if (isLast) onComplete();
      else setSlide(i => i + 1);
      setAnim(false);
    }, 400);
  }, [anim, isLast, onComplete]);

  const goPrev = useCallback(() => {
    if (anim || slide === 0) return;
    stopAudio(); // stop current slide audio immediately
    setAnim(true);
    setTimeout(() => { setSlide(i => i - 1); setAnim(false); }, 400);
  }, [anim, slide]);

  const IllustComp = s.IllustrationComponent;

  return (
    <div className="story-phase">
      {/* Progress bar */}
      <div className="story-progress">
        <div className="story-progress-bar">
          <div className="story-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="story-progress-label">📖 {slide + 1} / {STORY_SLIDES.length}</span>
      </div>

      {/* Story card — side by side */}
      <div className={`story-card ${anim ? 'flipping' : ''}`}>
        <div className="story-card-flex">

          {/* Left: Image */}
          <div className="story-image-section">
            {s.img && !imgErr ? (
              <img
                src={s.img}
                alt={s.title}
                className="story-image-svg"
                style={{ objectFit: 'cover', width: '100%', height: 'auto', minHeight: 300, maxHeight: 440 }}
                onError={() => setImgErr(true)}
              />
            ) : IllustComp ? (
              <IllustComp />
            ) : (
              <div className="story-image-svg" style={{ display:'flex', alignItems:'center', justifyContent:'center', fontSize:'5rem', background:'rgba(20,20,80,0.4)' }}>
                📊
              </div>
            )}
          </div>

          {/* Right: Text */}
          <div className="story-text-section">
            <h2 className="story-title">{s.title}</h2>
            <p className={`story-text ${textVis ? 'revealed' : ''}`}>{s.text}</p>
            <div className={`story-highlight ${hlVis ? 'visible' : ''}`}>
              <span>✨</span>
              <span className="story-highlight-text">{s.highlight}</span>
              <span>✨</span>
            </div>
            <div className="story-mascot">
              <div className="mascot" style={{ width: 54, height: 54, fontSize: '1.6rem' }}>🕵️</div>
              <div className="speech-bubble" style={{ fontSize: '0.95rem', padding: '10px 14px', maxWidth: 260 }}>
                {s.mascot}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="story-nav">
        <button className="btn btn-outline btn-sm" onClick={goPrev} disabled={slide === 0} style={{ opacity: slide === 0 ? 0.3 : 1 }}>
          ← Back
        </button>
        <div className="story-dots">
          {STORY_SLIDES.map((_, i) => (
            <div key={i} className={`story-dot ${i === slide ? 'active' : i < slide ? 'completed' : ''}`} />
          ))}
        </div>
        <button className={`btn ${isLast ? 'btn-green' : 'btn-primary'} btn-sm`} onClick={goNext}>
          {isLast ? '🧪 Simulate!' : 'Next →'}
        </button>
      </div>
    </div>
  );
}

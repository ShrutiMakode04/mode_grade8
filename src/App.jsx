import { useState, useCallback } from 'react';
import FloatingNumbers from './components/FloatingNumbers';
import IntroScreen from './components/IntroScreen';
import WonderPhase from './components/WonderPhase';
import StoryPhase from './components/StoryPhase';
import SimulatePhase from './components/SimulatePhase';
import PracticePhase from './components/PracticePhase';
import ReflectPhase from './components/ReflectPhase';
import { audioManager } from './utils/audioManager';

const PHASES = ['intro', 'wonder', 'story', 'simulate', 'practice', 'reflect'];
const JOURNEY_ITEMS = [
  { icon: '🔍', label: 'Wonder' },
  { icon: '📖', label: 'Story' },
  { icon: '🧪', label: 'Simulate' },
  { icon: '🎯', label: 'Practice' },
  { icon: '📓', label: 'Reflect' },
];

export default function App() {
  const [phase, setPhase] = useState('intro');
  const [playStats, setPlayStats] = useState(null);
  const [isMuted, setIsMuted] = useState(false);

  const toggleMute = useCallback(() => {
    const nowMuted = audioManager.toggleMute();
    setIsMuted(nowMuted);
  }, []);

  const goHome = useCallback(() => {
    audioManager.stop();
    setPhase('intro');
    setPlayStats(null);
  }, []);

  const restart = useCallback(() => {
    audioManager.stop();
    setPhase('wonder');
    setPlayStats(null);
  }, []);

  const phaseIndex = PHASES.indexOf(phase);
  const showJourney = phase !== 'intro';

  return (
    <>
      <FloatingNumbers />
      <div className="app-container">

        {/* Speaker Button — bottom right, slightly lower */}
        <button
          onClick={toggleMute}
          className="audio-toggle-btn"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          id="audio-toggle-btn"
          title={isMuted ? 'Click to unmute audio' : 'Click to mute audio'}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>

        {/* Home Button */}
        {showJourney && (
          <button className="home-btn" onClick={goHome} id="home-btn">
            🏠 Home
          </button>
        )}

        {/* Journey Progress Bar */}
        {showJourney && (
          <div className="journey-bar">
            {JOURNEY_ITEMS.map((item, i) => {
              const stepPhaseIndex = i + 1;
              const isActive = phaseIndex === stepPhaseIndex;
              const isCompleted = phaseIndex > stepPhaseIndex;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isCompleted ? '✓' : item.icon}</div>
                    <div className="journey-step-label">{item.label}</div>
                  </div>
                  {i < JOURNEY_ITEMS.length - 1 && (
                    <div className={`journey-connector ${phaseIndex > stepPhaseIndex ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Phase Content */}
        {phase === 'intro' && <IntroScreen onStart={() => setPhase('wonder')} />}
        {phase === 'wonder' && <WonderPhase onComplete={() => setPhase('story')} />}
        {phase === 'story' && <StoryPhase onComplete={() => setPhase('simulate')} />}
        {phase === 'simulate' && <SimulatePhase onComplete={() => setPhase('practice')} />}
        {phase === 'practice' && (
          <PracticePhase
            onComplete={(stats) => { setPlayStats(stats); setPhase('reflect'); }}
          />
        )}
        {phase === 'reflect' && (
          <ReflectPhase
            stats={playStats}
            onRestart={restart}
            onGoHome={goHome}
          />
        )}
      </div>
    </>
  );
}

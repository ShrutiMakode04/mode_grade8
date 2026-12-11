// scripts/generate-audio.js
// Run with: node scripts/generate-audio.js
// Generates all audio files for the Mode Grade 8 module using ElevenLabs TTS

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'audio');
const API_KEY = 
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const MODEL_ID = 'eleven_multilingual_v2';

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// ── All audio scripts to generate ──────────────────────────────────────────
const SCRIPTS = [
  // ── Welcome / Intro ─────────────────────────────────────────────────────
  {
    file: 'welcome_intro.mp3',
    text: `Welcome to Mode in Statistics — Grade 8 Maths! I'm Alice, your guide for today. In this module, you'll go on a journey through five exciting phases: Wonder, Story, Simulate, Practice, and Reflect. By the end, you'll be a true Mode Master! Let's begin!`,
  },
  // ── Wonder Phase ────────────────────────────────────────────────────────
  {
    file: 'wonder_intro.mp3',
    text: `Here is a data mystery! Sarah asked twenty students to vote for the festival snack stall. The votes came flying in — pizza, noodles, tacos, pizza, sushi, pizza... Which snack won the most votes? How do we find the most popular value in a dataset? That's exactly what the MODE does! Click Let's Discover Mode to find out!`,
  },
  // ── Story Phase Slides ──────────────────────────────────────────────────
  {
    file: 'story_1.mp3',
    text: `It was the opening day of the Global Youth Festival. Sarah rushed around with her clipboard collecting snack votes from 20 students — pizza, noodles, pizza, tacos, pizza, sushi... The votes were piling up in a messy jumble! John pointed at the growing stacks. We need a smarter way to count this chaos and pick the winner! When data has a repeated winner — the most frequent value — that's exactly what MODE finds!`,
  },
  {
    file: 'story_2.mp3',
    text: `John took Sarah's messy list and carefully drew a tally chart. For every vote, he made a stroke. After every 4 strokes, he crossed them with a 5th to make bundles of 5 — easy to count! When he finished, Pizza had 9 marks — far more than anything else. That was the value appearing the MOST. John circled it with a golden marker! The MODE is the value that appears most frequently — the one with the most tally marks!`,
  },
  {
    file: 'story_3.mp3',
    text: `Priya walked in and saw John's bar chart on the board. The pizza bar towered above all others with its golden crown and a star labelled MODE. That's it! she said, pointing at the tallest bar. The value that appears MOST often in a dataset is called the MODE. Pizza is the mode — it won 9 votes, more than any other snack! The MODE equals the value with the highest frequency. On a bar chart, it's always the TALLEST bar!`,
  },
  {
    file: 'story_4.mp3',
    text: `Meanwhile, Mike ran a sports poll for the festival's sports day — 23 students voted. When he checked the bar chart, he got a shock: Soccer and Basketball were TIED at 7 votes each, both bars exactly the same height! Two winners! Priya explained. When exactly two values share the highest frequency, we call the data BIMODAL — there are two modes! When TWO values share the highest frequency, we call it BIMODAL. Both values are the mode!`,
  },
  {
    file: 'story_5.mp3',
    text: `Aisha surveyed 6 friends at the Language Lighthouse booth. Each person spoke a completely different language — English, Spanish, French, Hindi, Arabic, Swahili. Every language appeared exactly once! When she tried to find the mode, she couldn't — no value repeated more than any other. A big red X appeared on her board: NO MODE. And that is a perfectly valid result! When no value repeats more than others, all frequencies are equal, the dataset has NO MODE — and that's perfectly fine!`,
  },
  // ── Simulate Phase ──────────────────────────────────────────────────────
  {
    file: 'very_good.mp3',
    text: `Very good! Well done!`,
  },
  {
    file: 'incorrect.mp3',
    text: `Incorrect. Try again!`,
  },
  // ── Practice Phase ──────────────────────────────────────────────────────
  {
    file: 'practice_intro.mp3',
    text: `Welcome to the Practice Phase! You have eight exciting worlds to explore, each with ten unique challenges on Mode. Earn stars, build streaks, and unlock new worlds. Good luck, Mode Master!`,
  },
  // ── Reflect Phase ───────────────────────────────────────────────────────
  {
    file: 'reflect_intro.mp3',
    text: `Excellent work! Now let's reflect on what you have learned about Mode. Answer these five questions to earn your Mode Master certificate!`,
  },
  {
    file: 'reflect_1.mp3',
    text: `Question one. What is the MODE of a dataset?`,
  },
  {
    file: 'reflect_2.mp3',
    text: `Question two. Sarah recorded pets: Dog, Cat, Dog, Fish, Dog, Cat, Dog. What is the mode?`,
  },
  {
    file: 'reflect_3.mp3',
    text: `Question three. Which type of data is MODE the ONLY suitable average for?`,
  },
  {
    file: 'reflect_4.mp3',
    text: `Question four. John's data: 5, 8, 5, 3, 5, 8. What is the mode?`,
  },
  {
    file: 'reflect_5.mp3',
    text: `Question five. An outlier score of 100 is added to: 60, 65, 65, 70, 68. Which average is LEAST affected?`,
  },
  // ── Certificate ─────────────────────────────────────────────────────────
  {
    file: 'certificate.mp3',
    text: `Congratulations! You have completed the Mode in Statistics module! You are now officially a Mode Master! Well done on your incredible journey through Wonder, Story, Simulate, Practice, and Reflect!`,
  },
];

async function generateAudio(script) {
  const outPath = path.join(OUTPUT_DIR, script.file);
  if (fs.existsSync(outPath)) {
    console.log(`  ✓ Already exists: ${script.file}`);
    return;
  }

  console.log(`  ⟳ Generating: ${script.file}...`);

  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': API_KEY,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text: script.text,
          model_id: MODEL_ID,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.3,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`API error ${response.status}: ${err}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    fs.writeFileSync(outPath, Buffer.from(arrayBuffer));
    console.log(`  ✅ Saved: ${script.file} (${Math.round(arrayBuffer.byteLength / 1024)} KB)`);

    // Respect rate limit
    await new Promise(r => setTimeout(r, 600));
  } catch (err) {
    console.error(`  ❌ Failed: ${script.file} — ${err.message}`);
  }
}

async function main() {
  console.log('\n🎙️  ElevenLabs Audio Generator — Mode Grade 8\n');
  console.log(`📁 Output: ${OUTPUT_DIR}`);
  console.log(`🔊 Voice: Alice (${VOICE_ID})`);
  console.log(`📋 Scripts: ${SCRIPTS.length} files to generate\n`);

  for (const script of SCRIPTS) {
    await generateAudio(script);
  }

  console.log('\n✅ All audio files generated!\n');
}

main().catch(console.error);

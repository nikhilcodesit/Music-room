// ─── DATA ───────────────────────────────────────────────────────────────────

const MOOD_DATA = {
  happy: {
    color: '#ffd93d',
    tracks: [
      { id: 'ZbZSe6N_BXs', title: 'Happy — Pharrell Williams', channel: 'Pharrell Williams' },
      { id: 'ru0K8uYEZWw', title: "Can't Stop the Feeling! — Justin Timberlake", channel: 'JustinTimberlakeVEVO' },
      { id: 'pRpeEdMmmQ0', title: 'Shake It Off — Taylor Swift', channel: 'Taylor Swift' },
      { id: 'OPf0YbXqDm0', title: 'Uptown Funk — Mark Ronson ft. Bruno Mars', channel: 'Mark Ronson' },
    ]
  },
  sad: {
    color: '#4fc3f7',
    tracks: [
      { id: 'djV11Xbc914', title: 'Someone Like You — Adele', channel: 'Adele' },
      { id: 'hLQl3WQQoQ0', title: 'Someone You Loved — Lewis Capaldi', channel: 'Lewis Capaldi' },
      { id: 'RBumgq5yVrA', title: 'Let Her Go — Passenger', channel: 'Passenger' },
      { id: '450p7goxZqg', title: 'Fix You — Coldplay', channel: 'Coldplay' },
    ]
  },
  angry: {
    color: '#ff4444',
    tracks: [
      { id: 'CDl9ZMfj6aE', title: 'In The End — Linkin Park', channel: 'Linkin Park' },
      { id: 'kXYiU_JCYtU', title: 'Numb — Linkin Park', channel: 'Linkin Park' },
      { id: 'eVTXPUF4Oz4', title: 'Breaking the Habit — Linkin Park', channel: 'Linkin Park' },
      { id: '5anLPw0Efmo', title: 'Believer — Imagine Dragons', channel: 'Imagine Dragons' },
    ]
  },
  surprised: {
    color: '#ce93d8',
    tracks: [
      { id: 'CevxZvSJLk8', title: 'Radioactive — Imagine Dragons', channel: 'Imagine Dragons' },
      { id: 'IcrbM1l_BoI', title: 'Thunder — Imagine Dragons', channel: 'Imagine Dragons' },
      { id: 'gCYcHz2k5x0', title: 'Natural — Imagine Dragons', channel: 'Imagine Dragons' },
      { id: 'KkGVmN68o68', title: 'Enemy — Imagine Dragons', channel: 'Imagine Dragons' },
    ]
  },
  neutral: {
    color: '#80cbc4',
    tracks: [
      { id: 'Y66j_BUCBMY', title: 'Lo-fi Hip Hop Radio', channel: 'Lofi Girl' },
      { id: 'jfKfPfyJRdk', title: 'lofi hip hop radio — beats to relax', channel: 'Lofi Girl' },
      { id: '5qap5aO4i9A', title: 'lofi hip hop radio — beats to study', channel: 'Lofi Girl' },
      { id: 'Na0w3Mz46GA', title: 'Chill Beats Mix', channel: 'ChilledCow' },
    ]
  },
  fearful: {
    color: '#a5d6a7',
    tracks: [
      { id: 'wycjnCCgUes', title: 'Breathe Me — Sia', channel: 'Sia' },
      { id: 'IWNyucNhJYA', title: 'The Sound of Silence — Simon & Garfunkel', channel: 'Simon & Garfunkel' },
      { id: '7PCkvCPvDXk', title: 'Mad World — Gary Jules', channel: 'Gary Jules' },
      { id: 'u9Dg-g7t2l4', title: 'Skinny Love — Bon Iver', channel: 'Bon Iver' },
    ]
  },
  disgusted: {
    color: '#bcaaa4',
    tracks: [
      { id: 'VHrLPs3_1Fs', title: 'Mr. Brightside — The Killers', channel: 'The Killers' },
      { id: 'WnUAi_hGSzQ', title: 'Creep — Radiohead', channel: 'Radiohead' },
      { id: 'xwtdhWltSIg', title: 'Smells Like Teen Spirit — Nirvana', channel: 'Nirvana' },
      { id: 'oHg5SJYRHA0', title: 'Never Gonna Give You Up — Rick Astley', channel: 'RickAstleyVEVO' },
    ]
  }
};

const EMOTIONS = ['happy', 'sad', 'angry', 'surprised', 'neutral', 'fearful', 'disgusted'];

// ─── STATE ───────────────────────────────────────────────────────────────────

let currentMood = null;
let currentTrackId = null;
let cameraActive = false;
let detectionInterval = null;
let vizInterval = null;
let vizBars = [];

// ─── VISUALIZER ──────────────────────────────────────────────────────────────

function initVisualizer() {
  const viz = document.getElementById('visualizer');
  viz.innerHTML = '';
  vizBars = [];
  for (let i = 0; i < 40; i++) {
    const b = document.createElement('div');
    b.className = 'bar';
    viz.appendChild(b);
    vizBars.push(b);
  }
}

function animateViz() {
  if (vizInterval) clearInterval(vizInterval);
  if (!currentMood) return;
  const color = MOOD_DATA[currentMood]?.color || '#ff3c6e';
  vizBars.forEach(b => b.style.background = color);
  vizInterval = setInterval(() => {
    vizBars.forEach(b => {
      const h = currentTrackId
        ? (Math.random() * 36 + 4) + 'px'
        : '3px';
      b.style.height = h;
    });
  }, 150);
}

// ─── MOOD ─────────────────────────────────────────────────────────────────────

function setMood(mood, scores = null) {
  if (mood === currentMood && !scores) return;
  currentMood = mood;
  const data = MOOD_DATA[mood];

  document.getElementById('ambient').className = 'ambient ' + mood;

  document.querySelectorAll('.chip').forEach(c => {
    c.classList.toggle('active', c.textContent.toLowerCase().includes(mood));
    if (c.textContent.toLowerCase().includes(mood)) {
      c.style.background = data.color;
    }
  });

  const lbl = document.getElementById('moodLabel');
  lbl.className = 'mood-label';
  lbl.textContent = mood.toUpperCase();
  lbl.style.color = data.color;

  document.getElementById('moodSub').textContent = getMoodDescription(mood);
  document.getElementById('moodTag').textContent = mood.toUpperCase();
  document.getElementById('moodTag').style.color = data.color;

  document.documentElement.style.setProperty('--mood-color', data.color);

  renderBars(mood, scores);
  renderTracks(mood);
  animateViz();
}

function getMoodDescription(mood) {
  const map = {
    happy:     "Radiating joy! Here's your upbeat playlist 🎉",
    sad:       'Feeling blue… letting the music hold you 💙',
    angry:     'Channeling that energy into rock anthems 🔥',
    surprised: "Whoa! Epic tracks to match your energy ⚡",
    neutral:   'Chilled out vibes for your flow state 🌊',
    fearful:   'Gentle melodies to calm the nerves 🌿',
    disgusted: 'Some classics to shake it off 🎸',
  };
  return map[mood] || '';
}

// ─── EMOTION BARS ─────────────────────────────────────────────────────────────

function renderBars(detectedMood, scores) {
  const container = document.getElementById('emotionBars');
  const color = MOOD_DATA[detectedMood]?.color || '#ff3c6e';

  let vals = {};
  if (scores) {
    vals = scores;
  } else {
    EMOTIONS.forEach(e => { vals[e] = Math.random() * 0.1; });
    vals[detectedMood] = 0.65 + Math.random() * 0.3;
    const sum = Object.values(vals).reduce((a, b) => a + b, 0);
    Object.keys(vals).forEach(k => vals[k] = vals[k] / sum);
  }

  container.innerHTML = EMOTIONS.map(e => {
    const pct = Math.round((vals[e] || 0) * 100);
    const isTop = e === detectedMood;
    return `
      <div class="emotion-bar-row">
        <span class="emotion-bar-label">${e}</span>
        <div class="emotion-bar-track">
          <div class="emotion-bar-fill" style="width:${pct}%;background:${isTop ? color : 'rgba(255,255,255,0.2)'}"></div>
        </div>
        <span class="emotion-bar-val">${pct}%</span>
      </div>
    `;
  }).join('');
}

// ─── TRACKS ──────────────────────────────────────────────────────────────────

function renderTracks(mood) {
  const list = document.getElementById('trackList');
  const tracks = MOOD_DATA[mood]?.tracks || [];
  const color = MOOD_DATA[mood]?.color || '#ff3c6e';

  list.innerHTML = tracks.map(t => `
    <div class="track-card ${currentTrackId === t.id ? 'playing' : ''}"
         style="--mood-color:${color}"
         onclick="playTrack('${t.id}','${t.title}')">
      <img class="track-thumb" src="https://img.youtube.com/vi/${t.id}/mqdefault.jpg" alt="${t.title}" loading="lazy">
      <div class="track-info">
        <div class="track-title">${t.title}</div>
        <div class="track-channel">${t.channel}</div>
      </div>
      <div class="playing-badge">▶ PLAYING</div>
    </div>
  `).join('');
}

function playTrack(id, title) {
  currentTrackId = id;
  const wrap = document.getElementById('ytWrap');
  const frame = document.getElementById('yt-frame');
  frame.src = `https://www.youtube.com/embed/${id}?autoplay=1&controls=1`;
  wrap.classList.add('visible');
  if (currentMood) renderTracks(currentMood);
  animateViz();
}

// ─── CAMERA ──────────────────────────────────────────────────────────────────

function toggleCamera() {
  if (cameraActive) {
    stopCamera();
  } else {
    startCamera();
  }
}

async function startCamera() {
  const btn = document.getElementById('camBtn');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showCameraError();
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
    const video = document.getElementById('webcam');
    video.srcObject = stream;
    video.classList.add('active');
    document.getElementById('webcamOverlay').style.display = 'none';
    document.getElementById('scanLine').style.opacity = '1';
    cameraActive = true;

    btn.textContent = '⏹ STOP CAM';
    btn.classList.add('active');

    document.getElementById('statusDot').classList.add('live');
    document.getElementById('statusText').textContent = 'DETECTING';

    document.getElementById('moodLabel').className = 'mood-label detecting';
    document.getElementById('moodLabel').innerHTML = 'SCANNING<span class="detecting-dot">_</span>';

    startFakeDetection();
  } catch (e) {
    showCameraError(e);
  }
}

function showCameraError(e) {
  const overlay = document.getElementById('webcamOverlay');
  overlay.innerHTML = `
    <div style="text-align:center;padding:20px;">
      <div style="font-size:2rem;margin-bottom:10px;">📷</div>
      <div style="font-family:'Space Mono',monospace;font-size:0.65rem;letter-spacing:2px;color:#ff3c6e;margin-bottom:8px;">CAMERA UNAVAILABLE</div>
      <div style="font-family:'DM Sans',sans-serif;font-size:0.78rem;color:var(--muted);line-height:1.6;max-width:200px;">
        To use the camera:<br>
        1. <strong style="color:var(--text)">Download</strong> this HTML file<br>
        2. Open it directly in your browser<br><br>
        <em>Or use the manual mood selector below ↓</em>
      </div>
    </div>
  `;

  startFakeDetection();
  document.getElementById('statusDot').classList.add('live');
  document.getElementById('statusText').textContent = 'SIMULATING';
  document.getElementById('moodLabel').className = 'mood-label detecting';
  document.getElementById('moodLabel').innerHTML = 'SIMULATING<span class="detecting-dot">_</span>';
}

function stopCamera() {
  const video = document.getElementById('webcam');
  if (video.srcObject) {
    video.srcObject.getTracks().forEach(t => t.stop());
    video.srcObject = null;
  }
  video.classList.remove('active');
  document.getElementById('webcamOverlay').style.display = 'flex';
  document.getElementById('scanLine').style.opacity = '0';
  cameraActive = false;
  clearInterval(detectionInterval);

  const btn = document.getElementById('camBtn');
  btn.textContent = '▶ START CAM';
  btn.classList.remove('active');

  document.getElementById('statusDot').classList.remove('live');
  document.getElementById('statusText').textContent = 'STANDBY';
}

// ─── FAKE DETECTION (simulates face-api.js) ───────────────────────────────────

function startFakeDetection() {
  let tick = 0;
  const sequence = ['neutral', 'happy', 'surprised', 'happy', 'neutral', 'sad', 'neutral', 'happy'];

  detectionInterval = setInterval(() => {
    tick++;
    const baseMood = sequence[tick % sequence.length];
    let detected = baseMood;
    if (Math.random() > 0.85) {
      detected = EMOTIONS[Math.floor(Math.random() * EMOTIONS.length)];
    }

    const scores = {};
    EMOTIONS.forEach(e => { scores[e] = Math.random() * 0.05; });
    scores[detected] = 0.55 + Math.random() * 0.35;
    const sum = Object.values(scores).reduce((a, b) => a + b, 0);
    Object.keys(scores).forEach(k => scores[k] /= sum);

    setMood(detected, scores);
  }, 2000);
}

// ─── INIT ─────────────────────────────────────────────────────────────────────

initVisualizer();
setMood('neutral');

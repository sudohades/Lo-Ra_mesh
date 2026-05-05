/* ============================================================
   diagrams.js — All SVG/Canvas diagrams for MeshLink pitch
   Each diagram is a self-contained function.
   Call order managed at bottom of file.
============================================================ */

// ──────────────────────────────────────────
// HERO CANVAS — animated node mesh
// ──────────────────────────────────────────
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, nodes, animFrame;
  const NODE_COUNT = 38;
  const CONNECTION_DIST = 180;
  const amber  = '#f5a623';
  const green  = '#3ddc84';
  const dimBlue = 'rgba(100,120,200,0.35)';

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function makeNodes() {
    nodes = Array.from({length: NODE_COUNT}, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 2 + 1.5,
      type: i === 0 ? 'leader' : (Math.random() > 0.85 ? 'active' : 'idle'),
      pulse: Math.random() * Math.PI * 2,
    }));
  }

  function drawPacket(src, dst, t) {
    const px = src.x + (dst.x - src.x) * t;
    const py = src.y + (dst.y - src.y) * t;
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fillStyle = green;
    ctx.fill();
    ctx.shadowColor = green;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  let packetT = 0;
  let packetSrc, packetDst;

  function pickNewPacketRoute() {
    if (!nodes) return;
    const connected = nodes.filter(n => {
      return nodes.some(other => other !== n &&
        Math.hypot(other.x - n.x, other.y - n.y) < CONNECTION_DIST);
    });
    if (connected.length < 2) return;
    packetSrc = connected[Math.floor(Math.random() * connected.length)];
    const neighbours = connected.filter(n => n !== packetSrc &&
      Math.hypot(n.x - packetSrc.x, n.y - packetSrc.y) < CONNECTION_DIST);
    if (neighbours.length === 0) return;
    packetDst = neighbours[Math.floor(Math.random() * neighbours.length)];
  }

  pickNewPacketRoute();

  function draw(ts) {
    ctx.clearRect(0, 0, W, H);

    // Update
    nodes.forEach(n => {
      n.x += n.vx; n.y += n.vy;
      n.pulse += 0.02;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });

    // Draw edges
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = Math.hypot(nodes[j].x - nodes[i].x, nodes[j].y - nodes[i].y);
        if (d < CONNECTION_DIST) {
          const alpha = (1 - d / CONNECTION_DIST) * 0.22;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(245,166,35,${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach(n => {
      const isLeader = n.type === 'leader';
      const color = isLeader ? amber : (n.type === 'active' ? green : dimBlue);
      const radius = isLeader ? 6 : n.r;

      if (isLeader) {
        // pulsing ring
        const pulse = (Math.sin(n.pulse) * 0.5 + 0.5);
        ctx.beginPath();
        ctx.arc(n.x, n.y, 14 + pulse * 8, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(245,166,35,${0.2 * pulse})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = isLeader ? 15 : 4;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Packet animation
    if (packetSrc && packetDst) {
      packetT += 0.008;
      if (packetT > 1) {
        packetT = 0;
        pickNewPacketRoute();
      } else {
        drawPacket(packetSrc, packetDst, packetT);
      }
    }

    animFrame = requestAnimationFrame(draw);
  }

  resize();
  makeNodes();
  draw();

  window.addEventListener('resize', () => { resize(); });
}

// ──────────────────────────────────────────
// INTRO NETWORK DIAGRAM — static SVG
// ──────────────────────────────────────────
function drawIntroNetworkDiagram() {
  const el = document.getElementById('intro-network-diagram');
  if (!el) return;

  el.innerHTML = `
<svg viewBox="0 0 340 260" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:340px">
  <defs>
    <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
      <path d="M0,0 L0,6 L8,3 z" fill="#f5a623" opacity="0.6"/>
    </marker>
    <filter id="glow">
      <feGaussianBlur stdDeviation="2" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Edges -->
  <line x1="80"  y1="100" x2="170" y2="60"  stroke="#f5a623" stroke-width="1" stroke-opacity="0.3" stroke-dasharray="4,3"/>
  <line x1="80"  y1="100" x2="170" y2="140" stroke="#f5a623" stroke-width="1" stroke-opacity="0.3" stroke-dasharray="4,3"/>
  <line x1="170" y1="60"  x2="260" y2="100" stroke="#f5a623" stroke-width="1" stroke-opacity="0.3" stroke-dasharray="4,3"/>
  <line x1="170" y1="140" x2="260" y2="100" stroke="#f5a623" stroke-width="1" stroke-opacity="0.3" stroke-dasharray="4,3"/>
  <line x1="170" y1="60"  x2="170" y2="140" stroke="#f5a623" stroke-width="1" stroke-opacity="0.2" stroke-dasharray="4,3"/>
  <line x1="80"  y1="100" x2="130" y2="195" stroke="#f5a623" stroke-width="1" stroke-opacity="0.25" stroke-dasharray="4,3"/>
  <line x1="170" y1="140" x2="130" y2="195" stroke="#f5a623" stroke-width="1" stroke-opacity="0.25" stroke-dasharray="4,3"/>
  <line x1="260" y1="100" x2="210" y2="195" stroke="#f5a623" stroke-width="1" stroke-opacity="0.25" stroke-dasharray="4,3"/>
  <line x1="170" y1="140" x2="210" y2="195" stroke="#f5a623" stroke-width="1" stroke-opacity="0.25" stroke-dasharray="4,3"/>

  <!-- Internet uplink from leader -->
  <line x1="260" y1="100" x2="310" y2="40" stroke="#3ddc84" stroke-width="1.5" stroke-dasharray="5,3" stroke-opacity="0.6" marker-end="url(#arr)"/>
  <text x="285" y="52" fill="#3ddc84" font-size="8" font-family="DM Mono,monospace" opacity="0.8">Internet</text>

  <!-- Regular nodes -->
  <circle cx="80"  cy="100" r="12" fill="none" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.5"/>
  <circle cx="80"  cy="100" r="6"  fill="#f5a623" opacity="0.7" filter="url(#glow)"/>
  <text x="80" y="122" fill="#7a8099" font-size="9" font-family="DM Mono,monospace" text-anchor="middle">Node A</text>

  <circle cx="170" cy="60" r="12" fill="none" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.5"/>
  <circle cx="170" cy="60"  r="6"  fill="#f5a623" opacity="0.7" filter="url(#glow)"/>
  <text x="170" y="42" fill="#7a8099" font-size="9" font-family="DM Mono,monospace" text-anchor="middle">Node B</text>

  <circle cx="170" cy="140" r="12" fill="none" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.5"/>
  <circle cx="170" cy="140" r="6"  fill="#f5a623" opacity="0.7" filter="url(#glow)"/>
  <text x="170" y="162" fill="#7a8099" font-size="9" font-family="DM Mono,monospace" text-anchor="middle">Node C</text>

  <circle cx="130" cy="195" r="12" fill="none" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.5"/>
  <circle cx="130" cy="195" r="6"  fill="#f5a623" opacity="0.7" filter="url(#glow)"/>
  <text x="130" y="217" fill="#7a8099" font-size="9" font-family="DM Mono,monospace" text-anchor="middle">Node D</text>

  <circle cx="210" cy="195" r="12" fill="none" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.5"/>
  <circle cx="210" cy="195" r="6"  fill="#f5a623" opacity="0.7" filter="url(#glow)"/>
  <text x="210" y="217" fill="#7a8099" font-size="9" font-family="DM Mono,monospace" text-anchor="middle">Node E</text>

  <!-- Leader node — highlighted -->
  <circle cx="260" cy="100" r="18" fill="none" stroke="#3ddc84" stroke-width="2" stroke-opacity="0.7"/>
  <circle cx="260" cy="100" r="10" fill="#3ddc84" opacity="0.9" filter="url(#glow)"/>
  <text x="260" y="128" fill="#3ddc84" font-size="9" font-family="DM Mono,monospace" text-anchor="middle" font-weight="600">LEADER</text>

  <!-- Animated packet dot -->
  <circle r="4" fill="#3ddc84" opacity="0.9" filter="url(#glow)">
    <animateMotion dur="3s" repeatCount="indefinite" keyTimes="0;0.3;0.6;1" calcMode="linear"
      path="M80,100 L170,140 L260,100 L80,100"/>
  </circle>
</svg>`;
}

// ──────────────────────────────────────────
// WAVE DIAGRAMS — AM, FM, LoRa Chirp
// ──────────────────────────────────────────
function drawWaves() {
  drawAMWave();
  drawFMWave();
  drawLoRaWave();
}

function drawAMWave() {
  const el = document.getElementById('wave-am');
  if (!el) return;
  el.innerHTML = `
<svg viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
  <path d="M0,30 
    C5,30 8,20 10,15 C12,10 13,8 15,8 C17,8 18,10 20,15 C22,20 23,25 25,30
    C30,30 32,28 35,26 C38,24 40,22 42,26 C44,30 45,34 48,38 C50,42 52,44 55,44 C58,44 60,42 62,38 C64,34 65,30 68,30
    C72,30 74,26 76,22 C78,18 80,16 82,16 C84,16 86,18 88,22 C90,26 91,30 95,30
    C100,30 102,28 105,26 C108,24 110,22 112,20 C114,18 116,16 118,14 C120,12 122,10 124,10 C126,10 128,12 130,14 C132,16 133,18 136,22 C138,26 140,30 143,30
    C147,30 148,32 150,35 C152,38 154,41 156,41 C158,41 160,38 162,35 C164,32 165,30 168,30
    C172,30 174,28 176,26 C178,24 180,22 182,22 C184,22 186,24 188,26 C190,28 192,30 200,30"
    fill="none" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.7"/>
  <line x1="0" y1="30" x2="200" y2="30" stroke="#ffffff" stroke-width="0.5" stroke-opacity="0.08"/>
</svg>`;
}

function drawFMWave() {
  const el = document.getElementById('wave-fm');
  if (!el) return;
  // FM: constant amplitude, varying frequency
  let d = 'M0,30 ';
  let x = 0;
  while (x < 200) {
    const freq = 0.8 + (x / 200) * 2.5;
    const period = 12 / freq;
    d += `C${x+period*0.25},10 ${x+period*0.75},10 ${x+period/2},30 `;
    d += `C${x+period*0.75+period/2*0.5},50 ${x+period+period*0.5*0.5},50 ${x+period},30 `;
    x += period;
  }
  el.innerHTML = `
<svg viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
  <path d="${d}" fill="none" stroke="#8899ff" stroke-width="1.5" stroke-opacity="0.7"/>
  <line x1="0" y1="30" x2="200" y2="30" stroke="#ffffff" stroke-width="0.5" stroke-opacity="0.08"/>
</svg>`;
}

function drawLoRaWave() {
  const el = document.getElementById('wave-lora');
  if (!el) return;
  // LoRa: chirp — frequency sweeps up, amplitude constant
  let points = [];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    const freq = 0.3 + t * 6;
    const y = 30 + 18 * Math.sin(2 * Math.PI * freq * t * 2.5);
    points.push(`${i},${y}`);
  }
  el.innerHTML = `
<svg viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
  <polyline points="${points.join(' ')}" fill="none" stroke="#3ddc84" stroke-width="1.8" stroke-opacity="0.85"/>
  <line x1="0" y1="30" x2="200" y2="30" stroke="#ffffff" stroke-width="0.5" stroke-opacity="0.08"/>
  <text x="4" y="55" fill="#3ddc84" font-size="7" font-family="DM Mono,monospace" opacity="0.7">chirp ↑</text>
</svg>`;
}

// ──────────────────────────────────────────
// CHIRP DIAGRAM — spectrogram-style
// ──────────────────────────────────────────
function drawChirpDiagram() {
  const el = document.getElementById('chirp-diagram');
  if (!el) return;

  el.innerHTML = `
<svg viewBox="0 0 280 200" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:280px">
  <defs>
    <linearGradient id="chirpGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#3ddc84" stop-opacity="0.3"/>
      <stop offset="50%"  stop-color="#f5a623" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#3ddc84" stop-opacity="0.3"/>
    </linearGradient>
  </defs>

  <!-- Axes -->
  <line x1="40" y1="10"  x2="40"  y2="160" stroke="#4a5068" stroke-width="1"/>
  <line x1="40" y1="160" x2="270" y2="160" stroke="#4a5068" stroke-width="1"/>
  <text x="12" y="85"  fill="#7a8099" font-size="8" font-family="DM Mono,monospace" transform="rotate(-90,12,85)">Frequency</text>
  <text x="155" y="178" fill="#7a8099" font-size="8" font-family="DM Mono,monospace" text-anchor="middle">Time →</text>

  <!-- Freq labels -->
  <text x="34" y="155" fill="#4a5068" font-size="7" font-family="DM Mono,monospace" text-anchor="end">f_low</text>
  <text x="34" y="25"  fill="#4a5068" font-size="7" font-family="DM Mono,monospace" text-anchor="end">f_high</text>

  <!-- BW band shading -->
  <rect x="40" y="10" width="230" height="150" fill="url(#chirpGrad)" rx="2"/>

  <!-- Up-chirp 1 -->
  <path d="M50,150 Q80,140 110,100 Q140,60 170,15"
    fill="none" stroke="#f5a623" stroke-width="2.5" stroke-linecap="round"/>
  <text x="52" y="145" fill="#f5a623" font-size="7" font-family="DM Mono,monospace">Symbol 1</text>

  <!-- Up-chirp 2 (starts higher — different offset = different value) -->
  <path d="M110,120 Q140,80 170,40 Q185,22 200,15"
    fill="none" stroke="#f5a623" stroke-width="2" stroke-linecap="round" stroke-opacity="0.6"/>
  <path d="M200,150 Q215,130 220,120"
    fill="none" stroke="#f5a623" stroke-width="2" stroke-linecap="round" stroke-opacity="0.6"/>
  <text x="108" y="135" fill="#f5a623" font-size="7" font-family="DM Mono,monospace" opacity="0.7">Symbol 2</text>

  <!-- Up-chirp 3 -->
  <path d="M170,135 Q200,100 230,60 Q250,35 260,20"
    fill="none" stroke="#3ddc84" stroke-width="2" stroke-linecap="round" stroke-opacity="0.8"/>
  <text x="172" y="148" fill="#3ddc84" font-size="7" font-family="DM Mono,monospace">Symbol 3</text>

  <!-- Start-frequency markers -->
  <line x1="40" y1="150" x2="50"  y2="150" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.5" stroke-dasharray="3,2"/>
  <line x1="40" y1="120" x2="110" y2="120" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.4" stroke-dasharray="3,2"/>
  <line x1="40" y1="135" x2="170" y2="135" stroke="#3ddc84" stroke-width="1.5" stroke-opacity="0.4" stroke-dasharray="3,2"/>

  <circle cx="50"  cy="150" r="3" fill="#f5a623"/>
  <circle cx="110" cy="120" r="3" fill="#f5a623" opacity="0.7"/>
  <circle cx="170" cy="135" r="3" fill="#3ddc84"/>

  <!-- Label: start offset encodes data -->
  <text x="155" y="92" fill="#e8eaf0" font-size="7.5" font-family="DM Mono,monospace" text-anchor="middle" opacity="0.6">Start offset</text>
  <text x="155" y="102" fill="#e8eaf0" font-size="7.5" font-family="DM Mono,monospace" text-anchor="middle" opacity="0.6">= encoded value</text>
</svg>`;
}

// ──────────────────────────────────────────
// TOPOLOGY DIAGRAMS — Star, Tree, Mesh
// ──────────────────────────────────────────
function drawTopologies() {
  drawStarTopo();
  drawTreeTopo();
  drawMeshTopo();
}

function drawStarTopo() {
  const el = document.getElementById('topo-star');
  if (!el) return;
  const spokes = [
    [80, 40], [120, 30], [150, 55], [150, 105], [120, 130], [80, 130], [50, 105], [50, 55]
  ];
  const lines = spokes.map(([x,y]) =>
    `<line x1="100" y1="80" x2="${x}" y2="${y}" stroke="#e05252" stroke-width="1.5" stroke-opacity="0.5"/>`).join('');
  const circles = spokes.map(([x,y]) =>
    `<circle cx="${x}" cy="${y}" r="6" fill="#4a5068"/>`).join('');
  el.innerHTML = `
<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" style="width:100%">
  ${lines}
  <!-- Hub -->
  <circle cx="100" cy="80" r="12" fill="#e05252" opacity="0.8"/>
  <text x="100" y="84" fill="white" font-size="8" font-family="DM Mono,monospace" text-anchor="middle">HUB</text>
  ${circles}
  <!-- Failure mark -->
  <line x1="88" y1="68" x2="112" y2="92" stroke="white" stroke-width="2" stroke-opacity="0.8"/>
  <line x1="112" y1="68" x2="88" y2="92" stroke="white" stroke-width="2" stroke-opacity="0.8"/>
</svg>`;
}

function drawTreeTopo() {
  const el = document.getElementById('topo-tree');
  if (!el) return;
  el.innerHTML = `
<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" style="width:100%">
  <!-- Edges -->
  <line x1="100" y1="18" x2="55"  y2="60" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.4"/>
  <line x1="100" y1="18" x2="145" y2="60" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.4"/>
  <line x1="55"  y1="60" x2="30"  y2="105" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.4"/>
  <line x1="55"  y1="60" x2="75"  y2="105" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.4"/>
  <line x1="145" y1="60" x2="125" y2="105" stroke="#4a5068" stroke-width="1.5" stroke-opacity="0.5" stroke-dasharray="4,3"/>
  <line x1="145" y1="60" x2="165" y2="105" stroke="#4a5068" stroke-width="1.5" stroke-opacity="0.5" stroke-dasharray="4,3"/>
  <!-- Root -->
  <circle cx="100" cy="18" r="9" fill="#f5a623" opacity="0.85"/>
  <!-- Mid -->
  <circle cx="55"  cy="60" r="7" fill="#f5a623" opacity="0.7"/>
  <circle cx="145" cy="60" r="7" fill="#e05252" opacity="0.7"/>
  <!-- Leaves -->
  <circle cx="30"  cy="105" r="5" fill="#4a5068"/>
  <circle cx="75"  cy="105" r="5" fill="#4a5068"/>
  <circle cx="125" cy="105" r="5" fill="#4a5068" opacity="0.35"/>
  <circle cx="165" cy="105" r="5" fill="#4a5068" opacity="0.35"/>
  <!-- Failure mark on right branch -->
  <line x1="136" y1="55" x2="154" y2="70" stroke="#e05252" stroke-width="2"/>
  <line x1="154" y1="55" x2="136" y2="70" stroke="#e05252" stroke-width="2"/>
</svg>`;
}

function drawMeshTopo() {
  const el = document.getElementById('topo-mesh');
  if (!el) return;
  const pts = [
    [100,15], [165,45], [175,115], [130,148], [60,145], [25,100], [35,40]
  ];
  // All edges
  let edges = '';
  for (let i = 0; i < pts.length; i++) {
    for (let j = i+1; j < pts.length; j++) {
      const dx = pts[i][0]-pts[j][0], dy = pts[i][1]-pts[j][1];
      const d = Math.sqrt(dx*dx+dy*dy);
      if (d < 120) {
        edges += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="#3ddc84" stroke-width="1.2" stroke-opacity="0.4"/>`;
      }
    }
  }
  const nodes = pts.map(([x,y],i) =>
    `<circle cx="${x}" cy="${y}" r="${i===0?9:6}" fill="${i===0?'#3ddc84':'#f5a623'}" opacity="${i===0?0.9:0.7}"/>`).join('');

  // Animated path through the mesh
  const pathD = `M${pts[5][0]},${pts[5][1]} L${pts[6][0]},${pts[6][1]} L${pts[0][0]},${pts[0][1]} L${pts[1][0]},${pts[1][1]}`;
  el.innerHTML = `
<svg viewBox="0 0 200 165" xmlns="http://www.w3.org/2000/svg" style="width:100%">
  ${edges}
  ${nodes}
  <text x="${pts[0][0]}" y="${pts[0][1]-14}" fill="#3ddc84" font-size="8" font-family="DM Mono,monospace" text-anchor="middle">LEADER</text>
  <!-- Packet animation -->
  <circle r="4" fill="#3ddc84" opacity="0.95">
    <animateMotion dur="2.5s" repeatCount="indefinite"
      path="${pathD}"/>
  </circle>
</svg>`;
}

// ──────────────────────────────────────────
// DUTY CYCLE VISUAL
// ──────────────────────────────────────────
function drawDutyCycleVisual() {
  const el = document.getElementById('duty-cycle-visual');
  if (!el) return;
  el.innerHTML = `
<svg viewBox="0 0 280 245" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:280px">
  <!-- Clock circle -->
  <circle cx="140" cy="95" r="80" fill="none" stroke="#1c2335" stroke-width="14"/>
  <!-- 99% idle arc (gray) -->
  <circle cx="140" cy="95" r="80" fill="none" stroke="#2a3045" stroke-width="14"
    stroke-dasharray="499 4" stroke-dashoffset="0" stroke-linecap="round"/>
  <!-- 1% TX arc (amber) -->
  <circle cx="140" cy="95" r="80" fill="none" stroke="#f5a623" stroke-width="14"
    stroke-dasharray="5 498" stroke-dashoffset="0" stroke-linecap="round">
    <animateTransform attributeName="transform" type="rotate" from="-90 140 95" to="-90 140 95" dur="1s"/>
  </circle>

  <!-- Center text -->
  <text x="140" y="85"  fill="#f5a623" font-size="32" font-family="Syne,sans-serif" font-weight="800" text-anchor="middle">1%</text>
  <text x="140" y="107" fill="#7a8099" font-size="10"  font-family="DM Mono,monospace" text-anchor="middle">Duty Cycle</text>
  <text x="140" y="120" fill="#4a5068" font-size="8"  font-family="DM Mono,monospace" text-anchor="middle">36s / hour TX</text>

  <!-- Packet count annotation (positioned below circle) -->
  <text x="140" y="195" fill="#3ddc84" font-size="11" font-family="DM Mono,monospace" font-weight="500" text-anchor="middle">≈ 45 packets/hr</text>
  <text x="140" y="210" fill="#4a5068" font-size="8"  font-family="DM Mono,monospace" text-anchor="middle">@ SF10, 125kHz, 200B</text>

  <!-- Legend (below annotation) -->
  <rect x="15"  y="220" width="10" height="7" fill="#f5a623" rx="1"/>
  <text x="30"  y="228" fill="#7a8099" font-size="8" font-family="DM Mono,monospace">Transmitting</text>
  <rect x="160" y="220" width="10" height="7" fill="#2a3045" rx="1"/>
  <text x="175" y="228" fill="#7a8099" font-size="8" font-family="DM Mono,monospace">Listening/Sleep</text>
</svg>`;
}

// ──────────────────────────────────────────
// FIRMWARE DIAGRAM
// ──────────────────────────────────────────
function drawFirmwareDiagram() {
  const el = document.getElementById('firmware-diagram');
  if (!el) return;
  const layers = [
    { label: 'Application Layer',        color: '#f5a623', items: ['Sensor Drivers', 'JSON Serialiser', 'Business Logic'] },
    { label: 'MeshLink Protocol Layer',  color: '#f59f23', items: ['Router', 'Dedup Cache', 'ACK Manager', 'Air-Time Accounting'] },
    { label: 'Radio Abstraction Layer',  color: '#d4891f', items: ['TX/RX Queue', 'IRQ Handler', 'RSSI/SNR', 'Adaptive SF'] },
    { label: 'Hardware Abstraction Layer', color: '#b37318', items: ['SPI/GPIO', 'Sleep/Wake', 'Watchdog', 'NVS Storage'] },
  ];

  const svgLayers = layers.map((l, i) => {
    const y = 10 + i * 52;
    const items = l.items.map((it, j) =>
      `<rect x="${60 + j*58}" y="${y+24}" width="52" height="18" fill="rgba(255,255,255,0.06)" rx="2"/>
       <text x="${86 + j*58}" y="${y+36}" fill="#7a8099" font-size="7.5" font-family="DM Mono,monospace" text-anchor="middle">${it}</text>`
    ).join('');
    return `
<rect x="5" y="${y}" width="690" height="44" fill="${l.color}" fill-opacity="0.1" rx="4" stroke="${l.color}" stroke-width="1" stroke-opacity="0.3"/>
<text x="14" y="${y+16}" fill="${l.color}" font-size="10" font-family="Syne,sans-serif" font-weight="700">${l.label}</text>
${items}`;
  }).join('');

  el.innerHTML = `
<svg viewBox="0 0 700 225" xmlns="http://www.w3.org/2000/svg" style="width:100%;margin:1rem 0">
  ${svgLayers}
  <!-- Vertical arrows -->
  <text x="350" y="222" fill="#4a5068" font-size="8" font-family="DM Mono,monospace" text-anchor="middle">← Data flows down to hardware / responses flow up →</text>
</svg>`;
}

// ──────────────────────────────────────────
// INIT ALL
// ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  drawIntroNetworkDiagram();
  drawWaves();
  drawChirpDiagram();
  drawTopologies();
  drawDutyCycleVisual();
  drawFirmwareDiagram();
});
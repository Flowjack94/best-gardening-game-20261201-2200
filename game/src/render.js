// Bloomfield Acres — everything the player sees, drawn on one canvas.
// One job: turn the state into pixels. No rules change here, only drawing.

import { CROPS, DAYS_PER_SEASON, GRID, SEASONS, TOOLS, VIEW } from './config.js';
import { basketValue, cropById, isMature, seasonDayOf, seasonOf, sellPrice } from './state.js';

// ---- layout rectangles the input layer also uses ----
export function plotRect(col, row) {
  return {
    x: GRID.x + col * (GRID.cell + GRID.gap),
    y: GRID.y + row * (GRID.cell + GRID.gap),
    w: GRID.cell,
    h: GRID.cell,
  };
}

export function plotAt(x, y) {
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      const r = plotRect(col, row);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { col, row };
    }
  }
  return null;
}

export const UI = {
  endDay: { x: 1050, y: 12, w: 100, h: 40 },
  sell: { x: 1160, y: 12, w: 100, h: 40 },
  sidebar: { x: 900, y: 76, w: 340, h: 700 },
  seedRowY: 250,
  seedRowH: 46,
  toolY: 150,
  toolH: 44,
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 700} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---- background: season sky, sun, hills, fence, pond, scarecrow ----
function drawBackground(ctx, state) {
  const season = SEASONS[seasonOf(state.day)];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, season.sky[0]);
  grad.addColorStop(0.55, season.sky[1]);
  grad.addColorStop(0.55, '#8a6b45');
  grad.addColorStop(1, '#6f5636');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // sun
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.arc(1180, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 74, 0.25)';
  ctx.beginPath();
  ctx.arc(1180, 90, 52, 0, Math.PI * 2);
  ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[180, 70, 1], [520, 46, 0.7], [820, 80, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30 * s, cy + 6 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // rolling hills
  ctx.fillStyle = '#69a84f';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(320, 110, 640, 148);
  ctx.quadraticCurveTo(960, 182, 1280, 140);
  ctx.lineTo(1280, 168);
  ctx.lineTo(0, 168);
  ctx.closePath();
  ctx.fill();
  // fence along the top of the garden
  ctx.strokeStyle = '#8b5e34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(40, 152);
  ctx.lineTo(880, 152);
  ctx.moveTo(40, 140);
  ctx.lineTo(880, 140);
  ctx.stroke();
  for (let x = 48; x <= 880; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, 132);
    ctx.lineTo(x, 158);
    ctx.stroke();
  }
  // (The garden's right edge stays open so the beds are the hero.)
}

// ---- one plant, drawn by crop and growth stage ----
function drawPlant(ctx, plot, rect) {
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 14;
  const crop = cropById(plot.crop);
  const stage = plot.growth / Math.max(1, crop.growDays);
  if (plot.growth === 0) {
    // fresh seeds: three dots in the soil
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const h = 14 + stage * 44;
  // stem
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - h);
  ctx.stroke();
  // leaves
  ctx.fillStyle = crop.leaf;
  for (const [dx, dy, s] of [[-12, -h * 0.45, 1], [12, -h * 0.65, 0.9], [-10, -h * 0.8, 0.8]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, base + dy, 11 * s, 5 * s, dx > 0 ? -0.5 : 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage < 0.99) return; // not ripe yet: leaves only
  // ripe fruit, one shape per crop
  ctx.fillStyle = crop.color;
  if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(cx - 9, base - h - 2);
    ctx.lineTo(cx + 9, base - h - 2);
    ctx.lineTo(cx, base - h + 16);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(cx, base - 12, 22, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85a17';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, base - 26);
    ctx.lineTo(cx, base + 2);
    ctx.stroke();
  } else if (crop.id === 'sunflower') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 13, base - h - 12 + Math.sin(a) * 13, 8, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4226';
    ctx.beginPath();
    ctx.arc(cx, base - h - 12, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'lettuce') {
    for (const [dx, dy, r] of [[-8, -6, 9], [8, -6, 9], [0, -12, 10]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // tomato / strawberry: round fruit on the bush
    for (const [dx, dy, r] of [[-11, -h * 0.55, 7], [11, -h * 0.75, 7], [0, -h * 0.9, 8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPlot(ctx, state, plot, rect) {
  // soil: moist dark when watered, dry light otherwise
  ctx.fillStyle = plot.watered ? '#5d3a1e' : '#8a5a32';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.fillStyle = plot.watered ? '#4a2d16' : '#75502c';
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(rect.x + 10, rect.y + 18 + i * 28, rect.w - 20, 5);
  }
  if (plot.crop) drawPlant(ctx, plot, rect);
  if (plot.weed) {
    ctx.strokeStyle = '#1e5c2a';
    ctx.lineWidth = 3;
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.w / 2 + dx, rect.y + rect.h - 8);
      ctx.lineTo(rect.x + rect.w / 2 + dx - 6, rect.y + rect.h - 34);
      ctx.moveTo(rect.x + rect.w / 2 + dx, rect.y + rect.h - 8);
      ctx.lineTo(rect.x + rect.w / 2 + dx + 6, rect.y + rect.h - 30);
      ctx.stroke();
    }
  }
  if (plot.watered && plot.crop) {
    ctx.fillStyle = '#7fd4ff';
    for (const [dx, dy] of [[-20, -58], [18, -70], [0, -84]]) {
      ctx.beginPath();
      ctx.arc(rect.x + rect.w / 2 + dx, rect.y + rect.h + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.fed) {
    ctx.fillStyle = '#ffe66d';
    text(ctx, '✦', rect.x + rect.w - 12, rect.y + 14, 16, '#ffe66d', 'center');
  }
  if (plot.crop && isMature(plot)) {
    ctx.fillStyle = 'rgba(255, 214, 10, 0.9)';
    rr(ctx, rect.x + 4, rect.y + 4, 52, 18, 9);
    ctx.fill();
    text(ctx, 'RIPE!', rect.x + 30, rect.y + 14, 11, '#5b3a00', 'center', 800);
  }
}

// ---- HUD: score, day, season, buttons ----
function drawHUD(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.82)';
  rr(ctx, 12, 8, 1256, 56, 12);
  ctx.fill();
  text(ctx, '🌻 BLOOMFIELD ACRES', 28, 36, 22, '#ffe66d');
  const season = SEASONS[seasonOf(state.day)];
  text(ctx, `Day ${state.day}/16 · ${season.name} ${seasonDayOf(state.day)}/${DAYS_PER_SEASON}`, 330, 36, 18, '#ffffff');
  text(ctx, `🪙 ${state.coins} coins`, 640, 36, 20, '#ffd94a');
  text(ctx, `💧 ${state.water}/${24}`, 800, 36, 18, '#7fd4ff');
  text(ctx, `🌱 ${state.harvests} harvested`, 900, 36, 16, '#b8e986');
  // buttons
  ctx.fillStyle = '#2f9e44';
  rr(ctx, UI.endDay.x, UI.endDay.y, UI.endDay.w, UI.endDay.h, 10);
  ctx.fill();
  text(ctx, 'End Day ⏎', UI.endDay.x + 50, UI.endDay.y + 21, 15, '#ffffff', 'center');
  const basket = basketValue(state);
  ctx.fillStyle = basket > 0 ? '#f4842b' : '#777777';
  rr(ctx, UI.sell.x, UI.sell.y, UI.sell.w, UI.sell.h, 10);
  ctx.fill();
  text(ctx, `Sell (${basket})`, UI.sell.x + 50, UI.sell.y + 21, 15, '#ffffff', 'center');
}

// ---- sidebar: tools, seed shop, basket, season calendar ----
function drawSidebar(ctx, state) {
  const s = UI.sidebar;
  ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
  rr(ctx, s.x, s.y, s.w, s.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  rr(ctx, s.x, s.y, s.w, s.h, 14);
  ctx.stroke();
  text(ctx, 'TOOLS', s.x + 16, s.y + 22, 14, '#6b4a2f');
  const toolNames = { seed: '🌱 Plant', water: '💧 Water', harvest: '🧺 Harvest', shovel: '⛏ Shovel', fertilise: '✨ Feed' };
  TOOLS.forEach((tool, i) => {
    const x = s.x + 14 + i * 64;
    const y = UI.toolY;
    ctx.fillStyle = state.tool === tool ? '#2f9e44' : '#e8dcc0';
    rr(ctx, x, y, 58, UI.toolH, 9);
    ctx.fill();
    text(ctx, toolNames[tool], x + 29, y + 23, 12, state.tool === tool ? '#ffffff' : '#5b3a1e', 'center');
  });
  text(ctx, 'SEEDS — click to pick, then click a bed', s.x + 16, 230, 13, '#6b4a2f');
  CROPS.forEach((crop, i) => {
    const y = UI.seedRowY + i * UI.seedRowH;
    const picked = state.selectedCrop === crop.id;
    ctx.fillStyle = picked ? '#d8f3c0' : '#ffffff';
    rr(ctx, s.x + 12, y, s.w - 24, 42, 9);
    ctx.fill();
    ctx.strokeStyle = picked ? '#2f9e44' : '#d8cbb0';
    ctx.lineWidth = picked ? 3 : 1;
    rr(ctx, s.x + 12, y, s.w - 24, 42, 9);
    ctx.stroke();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(s.x + 36, y + 21, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, s.x + 56, y + 14, 15, '#333333');
    text(ctx, `${crop.growDays}d · sells ${sellPrice(crop, state.day)} · ${crop.bestSeason === seasonOf(state.day) ? '★ in season!' : SEASONS[crop.bestSeason].name}`, s.x + 56, y + 32, 11, '#777777');
    text(ctx, `×${state.seeds[crop.id] || 0}`, s.x + s.w - 52, y + 14, 15, '#333333', 'right');
    text(ctx, `buy ${crop.seedCost}🪙`, s.x + s.w - 52, y + 32, 11, '#2f9e44', 'right');
  });
  const by = UI.seedRowY + CROPS.length * UI.seedRowH + 12;
  text(ctx, 'BASKET — press S or Sell to cash in', s.x + 16, by, 13, '#6b4a2f');
  const entries = Object.entries(state.basket).filter(([, n]) => n > 0);
  if (entries.length === 0) text(ctx, 'Empty — harvest ripe crops!', s.x + 16, by + 24, 13, '#999999');
  entries.forEach(([id, n], i) => {
    const crop = cropById(id);
    text(ctx, `${crop.name} ×${n}`, s.x + 16, by + 24 + i * 20, 13, '#333333');
  });
  text(ctx, `Fertiliser ×${state.fertiliser} (compost: C)`, s.x + 16, by + 24 + Math.max(entries.length, 1) * 20, 13, '#8a5a32');
  // season calendar
  const cy = by + 24 + Math.max(entries.length, 1) * 20 + 28;
  text(ctx, 'SEASON CALENDAR', s.x + 16, cy, 13, '#6b4a2f');
  SEASONS.forEach((season, si) => {
    text(ctx, season.name, s.x + 16, cy + 22 + si * 24, 12, '#5b3a1e');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const dayNum = si * DAYS_PER_SEASON + d + 1;
      const x = s.x + 96 + d * 30;
      const y = cy + 10 + si * 24;
      const isToday = dayNum === state.day;
      const isPast = dayNum < state.day;
      ctx.fillStyle = isToday ? '#2f9e44' : isPast ? '#d8cbb0' : season.color;
      rr(ctx, x, y, 24, 22, 5);
      ctx.fill();
      text(ctx, String(dayNum), x + 12, y + 12, 11, isToday || isPast ? '#ffffff' : '#333333', 'center');
    }
  });
}

// ---- message + hints ----
function drawFooter(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.82)';
  rr(ctx, 48, 592, 824, 44, 10);
  ctx.fill();
  text(ctx, state.message, 64, 615, 15, '#ffffff');
  text(ctx, 'Keys: 1–6 seeds · W water · H harvest · X shovel · F feed · S sell · C compost · Space end day · R restart · M mute', 48, 662, 13, '#ffffff');
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  rr(ctx, 48, 676, 824, 96, 10);
  ctx.fill();
  text(ctx, 'Water every day or crops stall. Plant each crop in its best season for +50% price.', 64, 700, 14, '#ffe66d');
  text(ctx, 'Weeds slow growth — pull them with the shovel. Compost a harvest into fertiliser for a growth sprint.', 64, 726, 14, '#ffffff');
  text(ctx, 'The year ends after Day 16. Most coins wins the judge’s heart.', 64, 752, 14, '#ffffff');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(15, 35, 15, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fffbe8';
  rr(ctx, 290, 180, 700, 400, 18);
  ctx.fill();
  text(ctx, '🌻 BLOOMFIELD ACRES 🌻', 640, 240, 36, '#2f7d32', 'center');
  text(ctx, 'A tiny gardening game', 640, 282, 18, '#6b4a2f', 'center');
  text(ctx, 'Plant seeds. Water them daily. Pull weeds.', 640, 330, 16, '#333333', 'center');
  text(ctx, 'Harvest ripe crops, sell them at the stall,', 640, 358, 16, '#333333', 'center');
  text(ctx, 'and grow the richest garden in 16 days.', 640, 386, 16, '#333333', 'center');
  text(ctx, 'Crops love their season: plant tomatoes in Summer,', 640, 424, 14, '#8a5a32', 'center');
  text(ctx, 'pumpkins in Autumn, and watch the calendar.', 640, 448, 14, '#8a5a32', 'center');
  ctx.fillStyle = '#2f9e44';
  rr(ctx, 520, 486, 240, 52, 12);
  ctx.fill();
  text(ctx, '▶  CLICK TO START', 640, 513, 18, '#ffffff', 'center');
}

function drawOver(ctx, state) {
  ctx.fillStyle = 'rgba(15, 35, 15, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fffbe8';
  rr(ctx, 290, 170, 700, 440, 18);
  ctx.fill();
  text(ctx, '🌻 THE YEAR IS OVER 🌻', 640, 230, 34, '#2f7d32', 'center');
  text(ctx, `Final score: ${state.coins} coins`, 640, 292, 26, '#b8860b', 'center');
  text(ctx, `Harvested ${state.harvests} crops · planted ${state.stats.planted} · watered ${state.stats.watered} times`, 640, 336, 16, '#333333', 'center');
  text(ctx, `Coins earned from sales: ${state.coinsEarned}`, 640, 366, 16, '#333333', 'center');
  const best = Object.entries(state.sold).sort((a, b) => b[1] - a[1])[0];
  text(ctx, best ? `Best seller: ${cropById(best[0]).name} ×${best[1]}` : 'Nothing sold — the soil remembers.', 640, 396, 16, '#333333', 'center');
  text(ctx, state.coins >= 150 ? 'A legendary harvest! The judge will love this garden.' : state.coins >= 80 ? 'A fine harvest — a solid garden.' : 'A humble harvest. Plant in-season next time!', 640, 436, 15, '#8a5a32', 'center');
  ctx.fillStyle = '#2f9e44';
  rr(ctx, 520, 486, 240, 52, 12);
  ctx.fill();
  text(ctx, '↻  PLAY AGAIN (R)', 640, 513, 18, '#ffffff', 'center');
}

// ---- watering can cursor ----
function drawCursor(ctx, state, mouse) {
  if (!mouse) return;
  if (state.tool === 'water') {
    ctx.fillStyle = '#5aa9e6';
    rr(ctx, mouse.x - 4, mouse.y - 26, 34, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#3d7ea6';
    ctx.fillRect(mouse.x + 28, mouse.y - 20, 16, 5);
    ctx.fillStyle = '#7fd4ff';
    for (const [dx, dy] of [[46, -12], [52, -6], [46, 0]]) {
      ctx.beginPath();
      ctx.arc(mouse.x + dx, mouse.y + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = 'rgba(47, 158, 68, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Draw the whole frame. `mouse` is the last pointer position or null. */
export function draw(ctx, state, mouse) {
  drawBackground(ctx, state);
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      drawPlot(ctx, state, state.plots[row * GRID.cols + col], plotRect(col, row));
    }
  }
  drawHUD(ctx, state);
  drawSidebar(ctx, state);
  drawFooter(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'over') drawOver(ctx, state);
  if (state.screen === 'play') drawCursor(ctx, state, mouse);
}

import { formatPts, type CalculatorState, type ScoreBreakdown } from './calculator';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawNbBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  shadow = 6,
  lineWidth = 4
) {
  ctx.fillStyle = '#1E1B18';
  drawRoundedRect(ctx, x + shadow, y + shadow, w, h, r);
  ctx.fill();

  ctx.fillStyle = fill;
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = '#1E1B18';
  ctx.stroke();
}

function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number,
  fill: string
) {
  ctx.beginPath();
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#1E1B18';
  ctx.stroke();
}

export function downloadShareCard(state: CalculatorState, score: ScoreBreakdown) {
  const width = 1080;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Cream background + dot matrix
  ctx.fillStyle = '#FFFBF0';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(30, 27, 24, 0.14)';
  for (let x = 24; x < width; x += 28) {
    for (let y = 24; y < height; y += 28) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Decorative background figures
  drawStarburst(ctx, 995, 92, 10, 56, 36, '#FFE066');
  drawStarburst(ctx, 84, 560, 8, 42, 26, '#FF8DA1');

  // Main outer Soft Neobrutalist card
  drawNbBox(ctx, 52, 48, width - 104, height - 96, 36, '#FFFFFF', 10, 5);

  // Header strip inside card
  drawNbBox(ctx, 88, 86, 260, 46, 23, '#FFE066', 4, 3);
  ctx.fillStyle = '#1E1B18';
  ctx.font = '800 22px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`ARCADE ${state.season} CARD`, 112, 117);

  ctx.fillStyle = '#1E1B18';
  ctx.font = '800 20px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Arcade Points Calculator', 724, 118);

  // Big Tier & Total Score hero box
  drawNbBox(ctx, 88, 162, 420, 286, 28, score.currentTier.softColor, 7, 4);

  // Tier pill
  drawNbBox(ctx, 116, 190, 235, 42, 21, score.currentTier.color, 3, 3);
  ctx.fillStyle = '#1E1B18';
  ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
  ctx.fillText(score.currentTier.name.toUpperCase(), 138, 218);

  // Total number
  ctx.fillStyle = '#1E1B18';
  ctx.font = '800 124px "JetBrains Mono", monospace';
  ctx.fillText(formatPts(score.totalPoints), 114, 355);

  ctx.font = '800 26px "Bricolage Grotesque", sans-serif';
  ctx.fillText('TOTAL ARCADE PTS', 118, 405);

  // Right-side 2x2 stat grid
  const tiles = [
    { label: 'ARCADE GAMES', value: `${state.games}`, sub: `${score.gamePoints} pts`, bg: '#CFEAFF', x: 540, y: 162 },
    { label: 'TRIVIA BADGES', value: `${state.trivia}`, sub: `${score.triviaPoints} pts`, bg: '#FFD6DE', x: 774, y: 162 },
    { label: 'SKILL BADGES', value: `${state.skillBadges}`, sub: `${formatPts(score.skillPoints)} pts`, bg: '#C9FBE4', x: 540, y: 312 },
    {
      label: 'BONUS / FACILITATOR',
      value: `+${score.milestoneBonusPoints + score.gearBonusPoints + score.specialPoints}`,
      sub: score.highestMilestone ? score.highestMilestone.shortName + (score.gearBonusPoints ? ' + GEAR' : '') : 'Standard',
      bg: '#E8E1FF',
      x: 774,
      y: 312,
    },
  ];

  tiles.forEach((t) => {
    drawNbBox(ctx, t.x, t.y, 214, 136, 22, t.bg, 5, 3.5);
    ctx.fillStyle = '#4A443D';
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t.label, t.x + 18, t.y + 32);

    ctx.fillStyle = '#1E1B18';
    ctx.font = '800 52px "JetBrains Mono", monospace';
    ctx.fillText(t.value, t.x + 18, t.y + 92);

    ctx.fillStyle = '#1E1B18';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t.sub, t.x + 18, t.y + 120);
  });

  // Bottom progress bar
  const barX = 88;
  const barY = 486;
  const barW = 900;
  const barH = 38;
  ctx.fillStyle = '#FFF6E0';
  drawRoundedRect(ctx, barX, barY, barW, barH, 19);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1E1B18';
  ctx.stroke();

  const fillW = Math.max(barH, (score.overallProgressPct / 100) * barW);
  ctx.fillStyle = score.currentTier.color;
  drawRoundedRect(ctx, barX, barY, Math.min(barW, fillW), barH, 19);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1E1B18';
  ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
  const footerMsg = score.nextTier
    ? `${formatPts(score.pointsToNextTier)} more points to unlock ${score.nextTier.name} (${score.nextTier.minPoints} pts)!`
    : `MAX ${state.season} TIER REACHED — Ready for the Prize Counter!`;
  ctx.fillText(footerMsg, 92, 558);

  const link = document.createElement('a');
  link.download = `google-arcade-${state.season}-${score.totalPoints}pts.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

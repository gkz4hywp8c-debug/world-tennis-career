import {pointSituation,stanceHomeY} from './engine.js';
import {buildPointSequence,courtSideX,projectCourt,flatProject,courtTrapezoid} from './point-animation.js';
import {ico,btnIcon} from './icons.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

/** Legacy aim helpers kept for save/engine compatibility. */
export const SERVE_AIM_ZONES = [
  {id:'wide', label:'Extérieur', mode:'serve'},
  {id:'body', label:'Corps', mode:'serve'},
  {id:'t', label:'Au T', mode:'serve'}
];
export const RALLY_AIM_ZONES = [
  {id:'cross', label:'Croisé', mode:'rally'},
  {id:'line', label:'Long de ligne', mode:'rally'},
  {id:'drop', label:'Amortie', mode:'rally'},
  {id:'net', label:'Montée au filet', mode:'rally'}
];

export const PLAY_PLANS = [
  {id:'servevolley', label:'Service-Volée', icon:'planNet'},
  {id:'baseline', label:'Fond de court', icon:'planBase'},
  {id:'variation', label:'Variation', icon:'planVar'}
];

export function playPlanToTactics(planId='baseline') {
  if (planId === 'servevolley') {
    // strategy stays balanced so long-match adaptation does not erase the plan matchup.
    // Milder package: matchup (not raw aggression) must carry the counter-plan edge.
    return {
      playPlan:'servevolley', mode:'plan', strategy:'balanced', intent:'balanced',
      target:'net', serveTarget:'t', returnPlan:'block', rallyPlan:'net', risk:'normal'
    };
  }
  if (planId === 'variation') {
    return {
      playPlan:'variation', mode:'plan', strategy:'balanced', intent:'variation',
      target:'forehand', serveTarget:'wide', returnPlan:'angle', rallyPlan:'drop', risk:'normal'
    };
  }
  return {
    playPlan:'baseline', mode:'plan', strategy:'balanced', intent:'balanced',
    target:'center', serveTarget:'body', returnPlan:'deep', rallyPlan:'cross', risk:'normal'
  };
}

export function selectedPlayPlan(match) {
  const id = match?.playPlan || match?.detailed?.playPlan;
  if (id === 'servevolley' || id === 'variation' || id === 'baseline') return id;
  const d = match?.detailed || {};
  if (d.rallyPlan === 'net' || d.target === 'net') return 'servevolley';
  if (d.rallyPlan === 'drop' || d.intent === 'variation') return 'variation';
  return 'baseline';
}

export function aimZoneToTactics(zoneId, server=0, serveAttempt=1) {
  if (server === 0) {
    const serveTarget = zoneId === 'wide' ? 'wide' : zoneId === 't' ? 't' : 'body';
    const second = serveAttempt === 2;
    return {
      mode: 'serve', aimZone: serveTarget, intent: 'balanced', target: 'center',
      serveTarget: second && serveTarget === 'wide' ? 'body' : serveTarget,
      returnPlan: 'deep', rallyPlan: 'cross', risk: second ? 'safe' : (serveTarget === 'wide' ? 'aggressive' : 'normal')
    };
  }
  const map = {
    cross: {intent:'balanced', target:'center', returnPlan:'angle', rallyPlan:'cross', risk:'normal'},
    line: {intent:'aggressive', target:'backhand', returnPlan:'deep', rallyPlan:'line', risk:'aggressive'},
    drop: {intent:'variation', target:'forehand', returnPlan:'angle', rallyPlan:'drop', risk:'aggressive'},
    net: {intent:'aggressive', target:'net', returnPlan:'aggressive', rallyPlan:'net', risk:'aggressive'}
  };
  const picked = map[zoneId] || map.cross;
  return {mode:'rally', aimZone:zoneId in map ? zoneId : 'cross', serveTarget:'body', ...picked};
}

export function currentAimMode(match) {
  return match?.server === 0 ? 'serve' : 'rally';
}

export function selectedAimZone(match) {
  const d = match?.detailed || {};
  if (currentAimMode(match) === 'serve') {
    return d.serveTarget === 'wide' ? 'wide' : d.serveTarget === 't' ? 't' : 'body';
  }
  if (d.rallyPlan === 'net' || d.target === 'net') return 'net';
  if (d.rallyPlan === 'drop') return 'drop';
  if (d.rallyPlan === 'line' || d.target === 'backhand') return 'line';
  return 'cross';
}

/** Le point vient-il de donner le set à l'adversaire, sans finir le match ? */
function setPerdu(match, last) {
  const s = match?.sets?.at(-1);
  return !!s && !match.finished && last.winner === 1 && match.sets.length > 1 && !s.tie && s.games.every(g => !g) && s.points.every(x => !x);
}

export function flashLabelForPoint(last, match = null) {
  if (!last) return '';
  if (setPerdu(match, last)) return 'SET PERDU';
  // Decisive labels always win — including when kind is still double-fault.
  if (last.label === 'BREAK !' || last.label === 'SET !' || last.label === 'MATCH !' || last.label === 'JEU, SET ET MATCH !' || last.label === 'SAUVÉE !') return last.label;
  if (last.kind === 'double-fault') return Number(last.server) === 1 ? 'DOUBLE FAUTE ADVERSE' : 'DOUBLE FAUTE';
  // V10.4: skip routine POINT ! / FAUTE spam — keep aces & winners only.
  if (last.kind === 'point-won' || last.kind === 'unforced-error' || last.kind === 'forced-error' || last.kind === 'serve-fault') return '';
  const map = {
    ace: 'ACE !',
    'ace-against': 'ACE ADVERSE',
    winner: 'COUP GAGNANT !',
    'rally-winner': 'COUP GAGNANT !'
  };
  return map[last.kind] || '';
}

/** Tennis Clash-style crowd / momentum callouts (no stats). */
export function crowdReactionForPoint(match, last) {
  if (!match || !last) return '';
  if (last.label === 'BREAK !') return last.winner === 0 ? 'LA FOULE EXPLOSE !' : 'SILENCE DANS LES TRIBUNES…';
  if (last.label === 'SET !' || last.label === 'MATCH !' || last.label === 'JEU, SET ET MATCH !') return last.winner === 0 ? 'OVATION !' : 'AMBIANCE TENDUE…';
  const streak = match.pointStreak || [0, 0];
  if ((streak[0] || 0) >= 4 && last.winner === 0) return 'EN FEU !';
  if ((streak[1] || 0) >= 4 && last.winner === 1) return 'PRESSION ADVERSE…';
  if ((streak[0] || 0) >= 3 && last.winner === 0) return 'ALLEZ !';
  if (last.kind === 'ace' && last.winner === 0) return 'SERVICE CANON !';
  return '';
}

export function momentumLean(match) {
  const streak = match?.pointStreak || [0, 0];
  const raw = Number(match?.momentum?.[0]) || 0;
  if ((streak[0] || 0) >= 3) return Math.min(1, 0.55 + streak[0] * 0.08);
  if ((streak[1] || 0) >= 3) return Math.max(0, 0.45 - streak[1] * 0.08);
  return Math.max(0, Math.min(1, (raw + 50) / 100));
}



function surfaceClass(surface) {
  if (surface === 'clay') return 'surface-clay';
  if (surface === 'grass') return 'surface-grass';
  if (surface === 'indoor') return 'surface-indoor';
  return 'surface-hard';
}

function playerSilhouette(role, base, logicalX, logicalY, {tired=false}={}) {
  const you = role === 'you';
  const racketAttr = you ? 'data-racket-you="1"' : 'data-racket-opponent="1"';
  const playerAttr = you ? 'data-player-you="1"' : 'data-player-opponent="1"';
  const playerClass = you ? 'court-player court-player-you' : 'court-player court-player-opponent';
  const racketRot = you ? 25 : 155;
  const drawScale = base.s;
  const effort = tired
    ? `<g class="effort-sign" aria-hidden="true">
        <ellipse class="breath" cx="0" cy="-3.4" rx="3.4" ry="5" fill="none" stroke="#d7ecff" stroke-opacity=".55" stroke-width=".4"/>
        <circle class="sweat" cx="3.4" cy="-7.8" r=".6" fill="#9ed7ff" fill-opacity=".8"/>
      </g>`
    : '';
  return `<g class="${playerClass}${tired?' is-tired':''}" ${playerAttr} data-base-x="${base.x}" data-base-y="${base.y}" data-logical-x="${logicalX}" data-logical-y="${logicalY}" data-draw-scale="${drawScale}" transform="translate(${base.x} ${base.y}) scale(${drawScale})">
      <ellipse class="player-shadow" cx="0" cy="5.2" rx="5.4" ry="2.1"/>
      <g class="player-figure">
        <path class="leg-l" data-leg-l="1" d="M-1.2 1.2 L-2.6 5.4"/>
        <path class="leg-r" data-leg-r="1" d="M1.1 1.2 L2.5 5.4"/>
        <ellipse class="player-shorts" cx="0" cy="0.4" rx="2.6" ry="1.7"/>
        <ellipse class="player-body" cx="0" cy="-3.2" rx="2.9" ry="4.4"/>
        <path class="arm-free" data-arm-free="1" d="M-2.4 -4.2 L-5.2 -0.4"/>
        <circle class="player-head" cx="0" cy="-9.1" r="2.35"/>
        <path class="player-cap" d="${you ? 'M-2.4 -10.2 Q0 -12.2 2.4 -10.2 L2.1 -9.1 H-2.1 Z' : 'M-2.5 -9.6 H2.5 M-1.8 -10.8 H1.8'}"/>
        <g ${racketAttr} transform="rotate(${racketRot})">
          <path class="racket-handle" d="M1.2 -0.2 L6.4 -0.2"/>
          <ellipse class="racket-head" cx="8.7" cy="-0.2" rx="2.55" ry="1.85"/>
          <path class="racket-strings" d="M7.1 -1.4 L10.2 1 M7.1 1 L10.2 -1.4 M6.7 -0.2 H10.7"/>
        </g>
        ${effort}
      </g>
    </g>`;
}

function stadiumCourt(match, pointAnimating, settings={}) {
  const sequence = buildPointSequence(match, match.lastPoint);
  const is2d = (match.courtView || settings.courtView) === '2d';
  const proj = is2d ? flatProject : projectCourt;
  const sideX = pointAnimating && Number.isFinite(Number(match.lastPoint?.courtSideX))
    ? Number(match.lastPoint.courtSideX)
    : courtSideX(match);
  const youY = stanceHomeY('allround', 0, match.playerStance || (match.playPlan==='servevolley'?'net':match.playPlan==='baseline'?'baseline':'attack'));
  const oppY = stanceHomeY(match.opponentStyle || 'allround', 1, match.opponentStance || null);
  const youBase = proj(sideX, youY);
  const oppBase = proj(100 - sideX, oppY);
  const trap = is2d
    ? {tl:{x:28,y:18},tr:{x:172,y:18},br:{x:172,y:148},bl:{x:28,y:148}}
    : courtTrapezoid();
  const netL = proj(12, 80);
  const netR = proj(88, 80);
  const netPostL = proj(10, 80);
  const netPostR = proj(90, 80);
  const surface = match.surface || 'hard';
  const brand = surface === 'clay' ? 'TERRE CENTRALE' : surface === 'grass' ? 'COURT PRINCIPAL' : surface === 'indoor' ? 'ARENA INDOOR' : 'COURT DUR';
  const clayMarks = surface === 'clay'
    ? Array.from({length:10},(_,i)=>{
        const x=22+(i%5)*14; const y=95+Math.floor(i/5)*22+(i%3)*3;
        const a=proj(x,y), b=proj(x+8,y+1.5);
        return `<path class="clay-slide" d="M${a.x} ${a.y} Q${(a.x+b.x)/2} ${a.y-1.2} ${b.x} ${b.y}" />`;
      }).join('')
    : '';
  const grassBands = surface === 'grass'
    ? Array.from({length:8},(_,i)=>{
        const y=24+i*16;
        const a=proj(14,y), b=proj(86,y), c=proj(86,y+7), d=proj(14,y+7);
        return `<path class="grass-band ${i%2?'odd':'even'}" d="M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} L${d.x} ${d.y} Z"/>`;
      }).join('')
    : '';
  const tiredYou = (match.fatigue?.[0]??100) < 55;
  const tiredOpp = (match.fatigue?.[1]??100) < 55;
  // Mobile: slice+cover fills tall arenas. Desktop: meet (forced in app.js) keeps both players framed.
  const viewBox = is2d ? '18 4 164 152' : '10 8 180 144';
  return `<div class="point-court stadium-3d ${surfaceClass(surface)} ${is2d?'cam-2d':'cam-3d'}" id="pointCourt" data-cam="${is2d?'2d':'3d'}" role="img" aria-label="Court en perspective">
    <svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-point-sequence="${sequence.map(p=>`${p.x},${p.y}`).join(';')}">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="sky-top"/><stop offset="0.55" class="sky-mid"/><stop offset="1" class="sky-bot"/>
        </linearGradient>
        <linearGradient id="standGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1a5c3a"/><stop offset="1" stop-color="#0d3a24"/>
        </linearGradient>
        <linearGradient id="clayGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#d88a52"/><stop offset="0.5" stop-color="#c46d3a"/><stop offset="1" stop-color="#a85228"/>
        </linearGradient>
        <linearGradient id="hardGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#4a8fe0"/><stop offset="0.45" stop-color="#2f6bb8"/><stop offset="1" stop-color="#1a4a8c"/>
        </linearGradient>
        <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5aad4a"/><stop offset="0.45" stop-color="#3f8f38"/><stop offset="0.55" stop-color="#4ea043"/><stop offset="1" stop-color="#2f7a32"/>
        </linearGradient>
        <linearGradient id="indoorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2a3d62"/><stop offset="1" stop-color="#121a2c"/>
        </linearGradient>
        <radialGradient id="lightBloom" cx="100" cy="26" r="78" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#fff6d0" stop-opacity=".28"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/>
        </radialGradient>
        <pattern id="clayGrain" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.5" r=".35" fill="#8a4020" opacity=".22"/>
          <circle cx="4.2" cy="3.8" r=".28" fill="#f0c8a0" opacity=".18"/>
          <circle cx="2.8" cy="5.1" r=".22" fill="#6e3018" opacity=".16"/>
        </pattern>
        <pattern id="hardSheen" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 10 H20" stroke="#ffffff" stroke-opacity=".05" stroke-width="4"/>
        </pattern>
        <filter id="ballGlow"><feGaussianBlur stdDeviation="1.1"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="neonTrail"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="softBlur"><feGaussianBlur stdDeviation=".55"/></filter>
        <filter id="depthSoft"><feGaussianBlur stdDeviation=".85"/></filter>
      </defs>
      <rect class="stadium-sky" x="0" y="0" width="200" height="160" fill="url(#skyGrad)"/>
      <ellipse class="light-bloom" cx="100" cy="22" rx="48" ry="16" fill="url(#lightBloom)" opacity=".35"/>
      <ellipse class="cloud c1" cx="42" cy="18" rx="18" ry="5" opacity=".32"/><ellipse class="cloud c2" cx="150" cy="14" rx="22" ry="6" opacity=".26"/>
      ${is2d?``:`<g class="stadium-stands broadcast-bowl">
        <path class="stand-bowl" d="M0 48 L55 24 L145 24 L200 48 L200 76 L0 76 Z" fill="url(#standGrad)"/>
        <path class="stand-left" d="M0 48 L0 118 L46 76 L55 24 Z" fill="#0d2a4a"/>
        <path class="stand-right" d="M200 48 L200 118 L154 76 L145 24 Z" fill="#0d2a4a"/>
        <path class="stand-rim" d="M8 50 L55 28 L145 28 L192 50" fill="none" stroke="#f0c14b55" stroke-width=".7"/>
        <g class="crowd" filter="url(#softBlur)" opacity=".7">
          ${Array.from({length:48},(_,i)=>{const x=58+(i%16)*5.3;const y=30+Math.floor(i/16)*5.5+((i%3)*.7);const colors=['#3b82f6','#f0c14b','#e2e8f0','#22c55e','#f97316','#a78bfa'];return `<circle cx="${x}" cy="${y}" r="1.05" fill="${colors[i%colors.length]}"/>`;}).join('')}
        </g>
        <g class="bowl-lights" opacity=".85">
          ${Array.from({length:12},(_,i)=>{const x=62+i*6.5;return `<circle cx="${x}" cy="27.5" r=".55" fill="#fff7c2"/>`;}).join('')}
        </g>
        <text class="stadium-brand" x="100" y="44" text-anchor="middle">${esc(brand)}</text>
        <g class="floodlights">
          <g class="floodlight-mast left">
            <line x1="50" y1="44" x2="50" y2="16" stroke="#c5d0e0" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="46" y1="44" x2="54" y2="44" stroke="#8a96a8" stroke-width="2" stroke-linecap="round"/>
            <rect x="40" y="9" width="20" height="7" rx="1.2" fill="#3a4558" stroke="#e8eef8" stroke-width=".5"/>
            <rect x="41.2" y="10.2" width="3.6" height="4.4" rx=".45" fill="#ffe7a0"/>
            <rect x="45.6" y="10.2" width="3.6" height="4.4" rx=".45" fill="#ffe7a0"/>
            <rect x="50" y="10.2" width="3.6" height="4.4" rx=".45" fill="#ffe7a0"/>
            <rect x="54.4" y="10.2" width="3.6" height="4.4" rx=".45" fill="#ffe7a0"/>
          </g>
          <g class="floodlight-mast right">
            <line x1="150" y1="44" x2="150" y2="16" stroke="#c5d0e0" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="146" y1="44" x2="154" y2="44" stroke="#8a96a8" stroke-width="2" stroke-linecap="round"/>
            <rect x="140" y="9" width="20" height="7" rx="1.2" fill="#3a4558" stroke="#e8eef8" stroke-width=".5"/>
            <rect x="141.2" y="10.2" width="3.6" height="4.4" rx=".45" fill="#ffe7a0"/>
            <rect x="145.6" y="10.2" width="3.6" height="4.4" rx=".45" fill="#ffe7a0"/>
            <rect x="150" y="10.2" width="3.6" height="4.4" rx=".45" fill="#ffe7a0"/>
            <rect x="154.4" y="10.2" width="3.6" height="4.4" rx=".45" fill="#ffe7a0"/>
          </g>
        </g>
      </g>`}
      <path class="court-apron" d="M18 148 L${trap.bl.x} ${trap.bl.y} L${trap.br.x} ${trap.br.y} L182 148 Z"/>
      <path class="court-surface" d="M${trap.tl.x} ${trap.tl.y} L${trap.tr.x} ${trap.tr.y} L${trap.br.x} ${trap.br.y} L${trap.bl.x} ${trap.bl.y} Z"/>
      ${surface==='clay'?`<path class="court-texture" d="M${trap.tl.x} ${trap.tl.y} L${trap.tr.x} ${trap.tr.y} L${trap.br.x} ${trap.br.y} L${trap.bl.x} ${trap.bl.y} Z" fill="url(#clayGrain)"/>`:''}
      ${surface==='hard'||surface==='indoor'?`<path class="court-texture hard-sheen" d="M${trap.tl.x} ${trap.tl.y} L${trap.tr.x} ${trap.tr.y} L${trap.br.x} ${trap.br.y} L${trap.bl.x} ${trap.bl.y} Z" fill="url(#hardSheen)"/>`:''}
      ${grassBands}
      ${clayMarks}
      ${is2d?(()=>{const a=proj(20,20),b=proj(80,140);return `<path class="hors-court" fill-rule="evenodd" d="M${trap.tl.x} ${trap.tl.y}H${trap.br.x}V${trap.br.y}H${trap.tl.x}ZM${a.x} ${a.y}V${b.y}H${b.x}V${a.y}Z"/>`;})():''}
      <g class="court-lines" fill="none">
        <path d="M${trap.tl.x} ${trap.tl.y} L${trap.tr.x} ${trap.tr.y} L${trap.br.x} ${trap.br.y} L${trap.bl.x} ${trap.bl.y} Z"/>
        ${(() => {
          const a = proj(20, 20), b = proj(80, 20);
          const c = proj(20, 140), d = proj(80, 140);
          const e = proj(20, 60), f = proj(80, 60);
          const g = proj(20, 100), h = proj(80, 100);
          const m1 = proj(50, 60), m2 = proj(50, 100);
          return `<path d="M${a.x} ${a.y}L${c.x} ${c.y}"/><path d="M${b.x} ${b.y}L${d.x} ${d.y}"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}"/><path d="M${c.x} ${c.y}L${d.x} ${d.y}"/><path d="M${e.x} ${e.y}L${f.x} ${f.y}"/><path d="M${g.x} ${g.y}L${h.x} ${h.y}"/><path d="M${m1.x} ${m1.y}L${m2.x} ${m2.y}"/>`;
        })()}
      </g>
      <g class="court-net-3d">
        <ellipse class="net-shadow" cx="${(netL.x+netR.x)/2}" cy="${(netL.y+netR.y)/2+2.4}" rx="${Math.abs(netR.x-netL.x)/2}" ry="2.8" opacity=".28"/>
        <line class="net-post" x1="${netPostL.x}" y1="${netPostL.y-7}" x2="${netPostL.x}" y2="${netPostL.y+1.5}"/>
        <line class="net-post" x1="${netPostR.x}" y1="${netPostR.y-7}" x2="${netPostR.x}" y2="${netPostR.y+1.5}"/>
        <path class="court-net-band" d="M${netL.x} ${netL.y-3.2} L${netR.x} ${netR.y-3.2}"/>
        <path class="net-mesh" d="M${netL.x} ${netL.y-2.8} L${netR.x} ${netR.y-2.8} L${netR.x} ${netR.y+.6} L${netL.x} ${netL.y+.6} Z"/>
        ${Array.from({length:9},(_,i)=>{
          const t=(i+1)/10; const x=netL.x+(netR.x-netL.x)*t; const y=netL.y+(netR.y-netL.y)*t;
          return `<line class="net-strand" x1="${x}" y1="${y-2.7}" x2="${x}" y2="${y+.5}"/>`;
        }).join('')}
        <path class="court-net" d="M${netL.x} ${netL.y} L${netR.x} ${netR.y}"/>
      </g>
      ${playerSilhouette('you', youBase, sideX, youY, {tired:tiredYou})}
      ${playerSilhouette('opponent', oppBase, 100-sideX, oppY, {tired:tiredOpp})}
      <ellipse class="ball-shadow" data-shadow="1" rx="2.2" ry="1" visibility="hidden"/>
      <ellipse class="dust" data-dust="1" rx="5" ry="2" visibility="hidden"/>
      <path class="ball-trail neon-trail" data-ball-trail="1" d="" filter="url(#neonTrail)"/>
      <circle class="court-impact" data-point-impact="1" cx="100" cy="80" r="2.5" opacity="0"/>
      <g class="ball-group" data-ball-group="1" opacity="${pointAnimating?1:0}">
        <ellipse class="animated-ball" data-point-ball="1" cx="100" cy="80" rx="2.4" ry="2.4" filter="url(#ballGlow)"/>
        <path class="ball-seam" data-ball-seam="1" d="" fill="none"/>
      </g>
    </svg>
  </div>`;
}

function shortName(name='') {
  const parts = String(name).trim().split(/\s+/);
  return esc((parts.at(-1) || name || '—').toUpperCase());
}

export function renderMatchScreen({match, playerName, playerRanking, opponentName, opponentRanking, tournament, surface, round, pointAnimating=false, scoreMatch=match, preparation=null, settings={}, paused=false, resultFlash=''}) {
  const display = scoreMatch || match;
  const scoreSet = display.sets[display.sets.length-1];
  const situation = pointSituation(match);
  const scorePoint = side => scoreSet.tie ? scoreSet.tiePoints[side] : ['0','15','30','40','AD'][scoreSet.points[side]] ?? '0';
  const last = match.lastPoint;
  // Badge only when the animation reports impact (resultFlash), never from t=0.
  const flash = (!paused && resultFlash) ? String(resultFlash) : '';
  const pressure = situation.highPressure ? situation.label : '';
  const plan = selectedPlayPlan(match);
  const speed = [1,2,3].includes(Number(settings.matchSpeed)) ? Number(settings.matchSpeed) : 1;
  const soundOn = settings.sound !== false;
  const lean = typeof momentumLean==='function'?momentumLean(match):0.5;
  const alert = match.opponentAlert || '';
  const coach = match.coachTalk || null;
  const tiredYou = (match.fatigue?.[0]??100)<55;
  const tiredOpp = (match.fatigue?.[1]??100)<55;
  const view2d = settings.courtView==='2d';
  const highlights = settings.highlightsOnly !== false;
  // During a point animation, pin the serve pip to who actually served this point
  // (not the post-game server already flipped on the frozen scoreboard).
  const liveServer = Number.isFinite(Number(last?.server)) ? Number(last.server) : Number(match.server||0);
  const boardServer = Number.isFinite(Number(display.server)) ? Number(display.server) : liveServer;
  const serverSide = pointAnimating ? liveServer : boardServer;
  const setsWon = side => (display.sets||[]).filter(s => s.winner === side).length;
  const games = scoreSet.games || [0,0];
  const servePip = `<span class="sb-serve-pip" title="Service"></span>`;
  const row = (side, name) => `<div role="row" class="sb-row ${serverSide===side?'serving':''}">
      <span class="sb-serve" aria-hidden="true">${serverSide===side?servePip:''}</span>
      <span role="rowheader" class="sb-name">${shortName(name)}</span>
      <span role="cell" class="sb-sets" title="Sets">${setsWon(side)}</span>
      <span role="cell" class="sb-games" title="Jeux">${games[side]}</span>
      <span role="cell" class="sb-points" title="Points">${scorePoint(side)}</span>
    </div>`;
  const coachPanel = coach ? `<div class="coach-talk" role="dialog" aria-label="Causerie coach">
      <b>Causerie express</b>
      <p class="coach-hint">Un tap pour enchaîner · auto dans quelques secondes</p>
      <div class="coach-plans" role="group" aria-label="Plan de jeu">
        ${PLAY_PLANS.map(p => `<button type="button" class="plan-btn ${plan===p.id?'on':''}" data-coach-plan="${p.id}" aria-pressed="${plan===p.id}"><span class="plan-ico">${ico(p.icon,'plan-svg')}</span><span class="plan-label">${esc(p.label)}</span></button>`).join('')}
      </div>
      <div class="coach-actions">
        <button type="button" class="primary" data-coach="skip">Continuer</button>
      </div>
    </div>` : '';
  return `<div class="match-screen concept3">
    <header class="match-scoreboard" aria-label="Score du match">
      <div class="sb-tools-row">
        <button type="button" class="icon-btn match-back" data-view="tournaments" aria-label="Retour">${ico('back','tool-svg')}<span class="back-label">Retour</span></button>
        <div class="match-float-tools">
          <button type="button" class="icon-btn cam-toggle" id="toggleCam" aria-label="Vue ${settings.courtView==='2d'?'3D':'2D'}" title="Vue ${settings.courtView==='2d'?'3D':'2D'}">${settings.courtView==='2d'?'3D':'2D'}</button>
          <button type="button" class="icon-btn" id="toggleSound" aria-label="${soundOn?'Couper le son':'Activer le son'}" title="Son">${ico(soundOn?'soundOn':'soundOff','tool-svg')}</button>
          <button type="button" class="icon-btn" id="togglePause" aria-label="${paused?'Reprendre':'Pause'}" title="Pause">${ico(paused?'play':'pause','tool-svg')}</button>
        </div>
      </div>
      <div class="sb-grid" role="table" aria-label="Score">
        <div class="sb-head" role="row">
          <span class="sb-serve" aria-hidden="true"></span><span class="sb-name-h" role="columnheader" aria-label="Joueur"></span>
          <span role="columnheader">Sets</span><span role="columnheader">Jeux</span><span role="columnheader">Points</span>
        </div>
        ${row(0, playerName)}
        ${row(1, opponentName)}
      </div>
      <div class="momentum-rail" aria-hidden="true"><span class="momentum-halo" style="--lean:${lean}"></span></div>
    </header>
    <div class="match-banners">${pressure?`<div class="key-moment-banner ${situation.against?'against':''}">${esc(pressure)}</div>`:''}${alert&&!paused?`<div class="opp-alert" role="status">${esc(alert)}</div>`:''}</div>
    <section class="match-court-wrap ${view2d?'view-2d':''} ${tiredYou?'you-tired':''} ${tiredOpp?'opp-tired':''}">${stadiumCourt(match,pointAnimating,settings)}${paused?`<div class="point-flash flash-net flash-pause"><span class="flash-badge">PAUSE</span></div>`:flash?`<div class="point-flash flash-net ${last?.winner===0?'flash-win':'flash-loss'}"><span class="flash-badge">${esc(flash)}</span></div>`:''}${coachPanel}</section>
    <div class="match-action-bar" role="group" aria-label="Contrôles du match">
      <button type="button" class="moments-btn ${highlights?'on':''}" id="toggleHighlights" aria-pressed="${highlights}" aria-label="${highlights?'Moments forts':'Complet'}">${highlights?'Moments forts':'Complet'}</button>
      <button type="button" class="speed-btn" id="cycleSpeed" aria-label="Vitesse ×${speed}">${btnIcon('speed')}<span>×${speed}</span></button>
      <button type="button" class="finish-btn" id="finishMatch" ${match.finished?'disabled':''}>${btnIcon('finish')}<span>Finir</span></button>
    </div>
    <div class="match-meta-line" aria-hidden="true"><span>${esc(tournament||'')}</span><span>${esc(surface||'')}${round?` · ${esc(round)}`:''}</span>${preparation?.label?`<span>${esc(preparation.label)}</span>`:''}</div>
  </div>`;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlayer,makeOpponent,createMatch,migrateSaveData} from '../src/engine.js';
import {renderMatchScreen} from '../src/match-screen.js';
import {buildPointSequence,buildTimeline,frameAt} from '../src/point-animation.js';
import {ico,btnIcon,navIcon} from '../src/icons.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const screen=readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8');
const anim=readFileSync(new URL('../src/point-animation.js',import.meta.url),'utf8');

test('V10.5.7 version, cache network-first et save key historique',()=>{
  assert.match(app,/SAVE_VERSION='10\.5\.7'/);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  assert.match(html,/10\.5\.7/);
  assert.match(sw,/wtc-v1057-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(sw,/clients\.claim/);
  assert.match(sw,/icons\.js/);
  const migrated=migrateSaveData({version:'9.4.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.5.7');
});

test('icônes SVG homogènes pour nav, Match et actions',()=>{
  for (const name of ['home','calendar','match','training','team','more','soundOn','pause','finish','nextMatch','export']) {
    const svg=ico(name);
    assert.match(svg,/<svg[\s\S]*stroke-width="1\.7"/);
    assert.doesNotMatch(svg,/🎾|🏆|⌂|♪/);
  }
  assert.match(btnIcon('nextWeek'),/<span class="btn-ico">/);
  assert.match(navIcon('home'),/<span class="nav-icon">/);
  assert.match(html,/data-ico="home"/);
  assert.match(html,/data-ico="calendar"/);
  assert.match(html,/data-ico="match"/);
  assert.match(app,/from '\.\/icons\.js'/);
  assert.match(app,/btnIcon\('nextWeek'\)|btnIcon\("nextWeek"\)/);
  assert.match(css,/cta-play::before/);
  assert.match(app,/hydrateIcons/);
  assert.doesNotMatch(html,/nav-icon">[⌂▦◎↗♙🏆🏁]/);
});

test('Match : stade réaliste, joueurs articulés, balle couture, zéro stats',()=>{
  const p=makePlayer({firstName:'Alex',lastName:'Martin'}),o=makeOpponent(3);
  const m=createMatch(p,o,'clay',3);
  const out=renderMatchScreen({match:m,playerName:'Alex Martin',playerRanking:12,opponentName:o.name,opponentRanking:20,tournament:'RG',surface:'Terre battue',round:'1',settings:{sound:true,matchSpeed:1}});
  assert.match(out,/stadium-3d/);
  assert.match(out,/clayGrain|court-texture|clay-slide/);
  assert.match(out,/net-shadow/);
  assert.match(out,/net-post/);
  assert.match(out,/data-leg-l/);
  assert.match(out,/racket-handle/);
  assert.match(out,/data-ball-seam/);
  assert.match(out,/data-ball-group/);
  assert.match(out,/tool-svg|soundOn|pause/);
  assert.match(out,/Sets/);
  assert.doesNotMatch(out,/\d+%/);
  assert.doesNotMatch(out,/win rate|probabilit/i);
  assert.match(css,/100dvh/);
  assert.match(css,/safe-area-inset/);
  assert.match(screen,/playerSilhouette|racket-strings/);
});

test('animation expose squash, foulée et conserve contact raquette',()=>{
  assert.match(anim,/squash|stride|prep/);
  const seq=buildPointSequence({server:0,sets:[{points:[0,0],tie:false,tiePoints:[0,0]}]},{shots:5,winner:0,kind:'winner',server:0,choices:{intent:'balanced',rallyPlan:'cross'},courtSideX:34});
  const tl=buildTimeline(seq);
  const mid=frameAt(tl,tl.total*0.4,{surface:'clay'});
  assert.ok(Number.isFinite(mid.ball.squash));
  assert.ok(mid.players.every(p=>Number.isFinite(p.stride)&&Number.isFinite(p.prep)));
  assert.ok(mid.ball.h>=0);
});

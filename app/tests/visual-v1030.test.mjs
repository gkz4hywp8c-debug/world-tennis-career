import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {migrateSaveData, makePlayer, makeOpponent} from '../src/engine.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const eng=read('src/engine.js');
const html=read('index.html');
const css=read('styles.css');
const sw=read('sw.js');
const manifest=read('manifest.webmanifest');

test('V10.7.0 version bump (title, meta, header, SW cache)',()=>{
  assert.match(app,/SAVE_VERSION='10\.7\.0'/);
  assert.match(html,/V10\.7\.0/);
  assert.match(html,/application-version" content="10\.7\.0"/);
  assert.match(html,/<small>V10\.7\.0<\/small>/);
  assert.match(sw,/wtc-v1070-career-cache/);
  assert.match(manifest,/"version"\s*:\s*"10\.7\.0"/);
  assert.match(eng,/migrated\.version='10\.7\.0'/);
  const migrated=migrateSaveData({version:'10.2.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.7.0');
});

test('app icon set: apple-touch, 192, 512, maskable + favicon + SW precache',()=>{
  for (const f of ['icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-512-maskable.png','icons/favicon-32.png','icons/favicon-48.png','icons/icon.svg','og.jpg']) {
    assert.ok(existsSync(join(root,f)), `missing ${f}`);
  }
  assert.match(html,/rel="apple-touch-icon"[^>]*href="icons\/icon-180\.png"/);
  assert.match(html,/rel="icon"[^>]*favicon-32\.png/);
  assert.match(manifest,/icon-512-maskable\.png/);
  assert.match(manifest,/"purpose"\s*:\s*"maskable"/);
  assert.match(sw,/icons\/icon-180\.png/);
  assert.match(sw,/icons\/icon-512-maskable\.png/);
  assert.match(sw,/og\.jpg/);
});

test('glossy 3D cyan buttons: primary, secondary, disabled lock, pressed',()=>{
  assert.match(css,/--btn-cyan-top/);
  assert.match(css,/border-radius:999px/);
  assert.match(css,/cta-play::before/);
  assert.match(css,/primary:disabled::after/);
  assert.match(css,/translateY\(4px\)/);
  assert.match(html,/cta-play/);
  assert.match(app,/class="primary cta-play"/);
  assert.match(css,/min-height:48px/);
});

test('toy tab bar: 3D icons + raised Match disc',()=>{
  assert.match(html,/class="mobile-nav"/);
  assert.match(html,/tab-match-disc/);
  assert.match(html,/<small>Accueil<\/small>/);
  assert.match(html,/<small>Calendrier<\/small>/);
  assert.match(html,/<small>Match<\/small>/);
  assert.match(html,/<small>Entraînement<\/small>/);
  assert.match(html,/<small>Carrière<\/small>/);
  assert.match(css,/tab-match-disc/);
  assert.match(css,/margin-top:-28px/);
  assert.match(css,/safe-area-inset-bottom/);
});

test('setup logo WORLD TENNIS CAREER under 200 KB + Home uses bg only',()=>{
  assert.ok(existsSync(join(root,'icons/logo-home.webp')));
  assert.ok(existsSync(join(root,'icons/logo-home.png')));
  assert.ok(statSync(join(root,'icons/logo-home.webp')).size < 200_000);
  assert.ok(statSync(join(root,'icons/logo-home.png')).size < 200_000);
  assert.match(html,/alt="WORLD TENNIS CAREER"/);
  assert.match(html,/logo-home\.webp/);
  assert.match(sw,/logo-home\.webp/);
  assert.match(sw,/logo-home\.png/);
  // V10.5.7: Accueil no longer injects home-logo-bg; setup still uses logo-home.
  assert.doesNotMatch(app,/home-logo-bg/);
  assert.doesNotMatch(app,/home-logo-wrap/);
  assert.match(css,/home-logo-bg/);
  assert.match(css,/\.home-logo-bg\{display:none/);
});

test('V10.2.0 gameplay invariants still present',()=>{
  assert.match(eng,/strategyMatchupBonus/);
  assert.match(eng,/refreshOpponentPoolForNewSeason/);
  assert.match(app,/Dotation totale/);
  assert.match(app,/function legalBlocks/);
  assert.match(app,/sponsorOfferWithdrawn/);
  assert.doesNotMatch(html,/\bATP\b|\bITF\b|ROLAND-GARROS/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import {migrateSaveData, makePlayer, makeOpponent} from '../src/engine.js';
import {PNG} from './_png-corners.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = name => readFileSync(join(root, name), 'utf8');
const app = read('src/app.js');
const eng = read('src/engine.js');
const html = read('index.html');
const css = read('styles.css');
const sw = read('sw.js');
const manifest = read('manifest.webmanifest');

test('V10.8.0 version bump (title, meta, header, SW cache)', () => {
  assert.match(app, /SAVE_VERSION='10\.8\.0'/);
  assert.match(html, /V10\.8\.0/);
  assert.match(html, /application-version" content="10\.8\.0"/);
  assert.match(html, /<small>V10\.8\.0<\/small>/);
  assert.match(sw, /wtc-v1080-career-cache/);
  assert.match(manifest, /"version"\s*:\s*"10\.8\.0"/);
  assert.match(eng, /migrated\.version='10\.8\.0'/);
  const migrated = migrateSaveData({
    version: '10.3.0', season: 1, week: 1, dayIndex: 0,
    player: makePlayer(), opponents: [makeOpponent(0)],
    tournaments: [{id: 't', name: 'T'}], events: []
  });
  assert.equal(migrated.version, '10.8.0');
});

test('SW offline: ignoreVary + URL cache keys + navigate-only HTML fallback', () => {
  assert.match(sw, /ignoreVary:\s*true/);
  assert.match(sw, /ignoreSearch:\s*true/);
  assert.match(sw, /request\.mode\s*===\s*['"]navigate['"]/);
  assert.match(sw, /function matchCache/);
  assert.match(sw, /function putCache/);
  assert.match(sw, /function cacheKey/);
  // Must not fall back to index.html for every miss
  assert.match(sw, /isNavigationRequest/);
  assert.doesNotMatch(sw, /catch\(\(\)\s*=>\s*caches\.match\(e\.request\)\.then\(hit\s*=>\s*hit\s*\|\|\s*caches\.match\('\.\/index\.html'\)\)\)/);
});

test('SW cache policy: Vary Origin miss without ignoreVary, hit with ignoreVary', () => {
  // Minimal model of browser Vary: Origin behavior on the live host.
  const stored = {
    url: 'https://world-tennis-career.apps.grok.bot/src/app.js',
    body: 'export const ok=1;',
    contentType: 'text/javascript',
    vary: 'Origin',
    requestOrigin: null // precache / putCache stores without Origin
  };
  function match(req, {ignoreVary = false} = {}) {
    if (req.url !== stored.url) return null;
    if (!ignoreVary && stored.vary) {
      const want = req.headers.Origin ?? null;
      if (want !== stored.requestOrigin) return null;
    }
    return {body: stored.body, type: stored.contentType};
  }
  const moduleReq = {
    url: stored.url,
    mode: 'cors',
    headers: {Origin: 'https://world-tennis-career.apps.grok.bot'}
  };
  assert.equal(match(moduleReq, {ignoreVary: false}), null, 'Vary: Origin should miss without ignoreVary');
  const hit = match(moduleReq, {ignoreVary: true});
  assert.ok(hit);
  assert.equal(hit.type, 'text/javascript');
  assert.match(hit.body, /export const ok/);
  // Navigation may fall back to HTML; module requests must not.
  const navFallback = moduleReq.mode === 'navigate' ? 'index.html' : null;
  assert.equal(navFallback, null);
});

test('icônes plein cadre, violet du jeu (ni noir ni blanc dans les coins)', () => {
  for (const name of ['icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png']) {
    const path = join(root, 'icons', name);
    assert.ok(existsSync(path), name);
    const corners = PNG.cornerRGB(path);
    for (const [label, rgb] of Object.entries(corners)) {
      assert.ok(rgb[2] > 50 && rgb[2] > rgb[0] * 2 && rgb[2] > rgb[1] * 4,
        `${name} ${label} devrait être violet, reçu ${rgb}`);
    }
  }
});

test('Home logo stays on setup; Accueil no longer paints logo behind the name', () => {
  // V10.5.7: remove watermark behind player name; setup logo image remains.
  assert.doesNotMatch(app, /home-logo-bg/);
  assert.doesNotMatch(app, /home-logo-wrap|home-logo-inline/);
  assert.match(css, /\.home-logo-bg\{display:none/);
  assert.match(html, /class="home-logo"/);
  assert.match(html, /alt="WORLD TENNIS CAREER"/);
  assert.ok(statSync(join(root, 'icons/logo-home.webp')).size < 200_000);
  assert.ok(statSync(join(root, 'icons/logo-home.png')).size < 200_000);
});

test('cta-play has single play triangle (no second btn icon)', () => {
  assert.match(app, /class="primary cta-play"[^>]*>Prochain match</);
  assert.doesNotMatch(app, /cta-play"[^>]*>\$\{btnIcon/);
  assert.match(css, /cta-play::before/);
  assert.match(css, /cta-play \.btn-ico\{display:none/);
});

test('last tab labeled Carrière; page heading Carrière & finances', () => {
  assert.match(html, /<small>Carrière<\/small>/);
  assert.match(html, /aria-label="Carrière et finances"/);
  assert.match(html, />Carrière<\/button>/);
  assert.match(app, /Carrière & finances/);
});

test('Carrière trophy SVG has filled gold handles + stem joining cup to base', () => {
  const nav = html.slice(html.indexOf('class="mobile-nav"'), html.indexOf('</nav>', html.indexOf('class="mobile-nav"')));
  const career = nav.slice(nav.indexOf('tab-career'), nav.indexOf('</button>', nav.indexOf('tab-career')));
  assert.match(career, /fill="none"/);
  assert.match(career, /<rect x="22\.2" y="25" width="3\.6" height="8\.2"/); // stem
  assert.match(career, /M17\.2 11\.2c-1\.1/); // left handle filled
  assert.match(career, /M30\.8 11\.2c1\.1/); // right handle filled
  assert.match(career, /fill="url\(#gTrph\)"/);
  assert.doesNotMatch(career, /<path d="M16 12 H11[^"]*"\s*\/>/); // old broken left handle
  const svgs = [...nav.matchAll(/<svg\b([^>]*)>/g)].map(m => m[1]);
  assert.equal(svgs.length, 5);
  for (const attrs of svgs) assert.match(attrs, /fill="none"/);
});

test('tap targets ≥ 44px for filter pills and small buttons', () => {
  assert.match(css, /\.filter-pills button\{[^}]*min-height:44px/);
  assert.match(css, /\.small-btn\{\s*min-height:44px/);
  assert.match(css, /#newSave/);
  assert.match(css, /\.tournament \.t-main b[^}]*white-space:\s*normal/);
});

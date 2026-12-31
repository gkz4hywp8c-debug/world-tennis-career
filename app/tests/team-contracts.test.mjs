import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('six métiers sont proposés dans le staff',()=>{for(const role of ['coach','physio','fitness','mental','agent','nutrition'])assert.match(app,new RegExp(`${role}:\\{title:`));});
test('les quatre durées de contrat demandées sont disponibles',()=>{assert.match(app,/CONTRACT_LENGTHS=\[4,8,12,24\]/);});
test('la navigation mobile contient un accès à Carrière',()=>{assert.match(html,/data-view="team" aria-label="Carrière et finances"/);});
test('les contrats sont payés et expirent au fil des semaines',()=>{assert.match(app,/function processStaffContracts\(season=state\.season,week=state\.week\)/);assert.match(app,/c\.remainingWeeks<=0/);assert.match(app,/processStaffContracts\(previousSeason,previousWeek\);rankings=/);});

test('la navigation mobile regroupe les pages sans doublons en cinq catégories',()=>{const mobile=html.slice(html.indexOf('<div id="more"'),html.indexOf('<nav class="mobile-nav"'));for(const category of ['Carrière','Compétition','Médias','Réglages'])assert.match(mobile,new RegExp(`<h3>${category}</h3>`));for(const view of ['news','honors','rivalries','objectives','player','race','ranking','stats','history','legal'])assert.match(mobile,new RegExp(`data-view="${view}"`));const nav=html.slice(html.indexOf('<nav class="mobile-nav"'),html.indexOf('</nav>',html.indexOf('<nav class="mobile-nav"'))+6);for(const view of ['home','tournaments','match','training','team'])assert.match(nav,new RegExp(`data-view="${view}"`));assert.doesNotMatch(mobile,/data-view="(legacy|finance|travel)"/);assert.match(app,/v==='legacy'\)v='honors'/);assert.match(app,/v==='finance'\)v='team'/);assert.match(app,/v==='travel'\)v='training'/);});
test('la signature sponsor ne verse plus de prime immédiate',()=>{assert.match(app,/sponsorContract=\{name:offer\.name,weekly:offer\.weekly,remainingWeeks:26,tier:offer\.tier,nextPaymentDayIndex:state\.dayIndex\+7\}/);assert.doesNotMatch(app,/p\.money\+=weekly|p\.money\+=offer\.weekly/);});
test('les sauvegardes sont validées, migrées et protégées par deux copies locales',()=>{assert.match(app,/function load\(\)/);assert.match(app,/backupKey/);assert.match(app,/previousKey/);assert.match(app,/inspectSave\(data\)/);assert.match(app,/migrateSaveData\(inspected\.data\)/);assert.match(app,/validateSaveData\(migrated\)/);});
test('version V9.0 harmonisée dans l’application, le HTML, le manifeste et le cache',()=>{assert.match(app,/SAVE_VERSION='10\.8\.0'/);assert.match(app,/state\.version=SAVE_VERSION/);assert.match(html,/World Tennis Career V10\.8\.0/);assert.match(readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'),/"version"\s*:\s*"10\.8\.0"/);assert.match(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),/wtc-v1080-career-cache/);});

test('l’inscription ATP Finals vérifie la position Race réelle',()=>{assert.match(app,/t\.category==='finals'\?raceRank>\(t\.maxRank\?\?8\)/);});

test('nouvelle carrière supprime aussi les sauvegardes de secours pour ne pas restaurer l’ancienne carrière',()=>{
  const store=readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8');
  assert.match(store,/function clearAllCareerKeys/);
  assert.match(store,/CAREER_STORAGE_KEYS/);
  assert.match(store,/localStorage\.removeItem\(k\)/);
  assert.match(app,/clearAllCareerKeys\(\)/);
  assert.match(app,/preImportKey/);
  assert.match(app,/preImportStagingKey/);
  assert.match(app,/preImportLegacyKey/);
  assert.match(app,/function requestNewCareer/);
  assert.match(app,/clearAllCareerKeys\(\)/);
  assert.match(app,/reason:'delete-failed'/);
});

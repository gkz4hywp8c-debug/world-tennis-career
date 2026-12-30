/** Outils communs aux tests du lot 2 : carrières préparées, matchs forcés, tableaux contrôlés. */
import './tab-loader.mjs';
import assert from 'node:assert/strict';
import {makeStorage, openTab, career} from './browser.mjs';
import {encodeSave} from '../../src/save-codec.js';
import * as E from '../../src/engine.js';

export const KEY = 'wtc-v60-career';
export const tick = () => new Promise(r => setTimeout(r, 5));
export const constant = (value, fn) => { const r = Math.random; Math.random = () => value; try { return fn(); } finally { Math.random = r; } };
export const at = (s, season, week) => { s.season = season; s.week = week; s.dayIndex = (season - 1) * 364 + (week - 1) * 7; s.dayOfYear = s.dayIndex % 364 + 1; s.lastSimulatedDay = s.dayIndex; s.tournamentStatusSeason = season; for (const t of s.tournaments) t.statusSeason = season; return s; };
export const open = async change => { const s = career('Lot', 'lot2'); change?.(s); const storage = makeStorage({seed: {[KEY]: encodeSave(s)}}); return {...await openTab(storage), storage}; };
export const reopen = async tab => { const storage = makeStorage({seed: {[KEY]: tab.storage.getItem(KEY)}}); return {...await openTab(storage), storage}; };
export const settle = ({api, stop}, win) => { const m = api.match; m.finished = true; m.winner = win ? 0 : 1; m.sets = [0, 1].map(() => ({games: win ? [6, 4] : [4, 6], points: [0, 0], tie: false, tiePoints: [0, 0]})); stop(); api.completeMatch(); stop(); };
export const finish = (tab, win) => { settle(tab, win); tab.document.querySelector('.result-continue').click(); tab.stop(); };
export const next = tab => { const p = tab.api.state.player; p.injury = null; p.energy = 100; const r = tab.api.startNextTournamentMatch(); tab.stop(); return r; };
export const clear = ({api, document}) => { document.querySelectorAll('.notice').forEach(n => n.remove()); api.notices.length = 0; };
export const button = (document, text) => [...document.querySelectorAll('.notice button')].find(b => b.textContent === text);
export const byLevel = level => E.TOURNAMENTS.find(t => t.level === level);
/** Donne au joueur un rang précis (points placés juste au-dessus du suivant). */
export const rankAt = (s, rank) => { if (rank > 500) return; const o = [...s.opponents].sort((a, b) => a.ranking - b.ranking)[rank - 1]; s.player.pointHistory = [{dayIndex: s.dayIndex, points: o.points + 1}]; E.rankPlayers(s.player, s.opponents, s.dayIndex); };
export const skill = (s, level) => { for (const k in s.player.attrs) s.player.attrs[k] = level; };
/** Carrière à la semaine du tournoi, bien classée ou non, argent suffisant. */
export const ready = (level, {rank = 500, lvl = 55} = {}) => s => { at(s, 1, byLevel(level).week); s.player.money = 1e6; skill(s, lvl); rankAt(s, rank); };
export const enter = (tab, level, invitation = false) => {
  const t = tab.api.state.tournaments.find(x => x.id === byLevel(level).id);
  if (invitation) { tab.api.state.invitationAvailable = true; tab.api.state.invitationTournamentId = t.id; }
  tab.api.enterTournament(t.id, invitation ? {invitation} : {}); tab.stop(); assert.ok(tab.api.state.activeTournament, `inscription ${level}`); return t;
};
export const throughQualifying = tab => { while (tab.api.state.activeTournament.qualMatchesLeft > 0) { finish(tab, true); next(tab); } };
export const bracketOk = tab => {
  const a = tab.api.state.activeTournament, b = a.draw.bracket, ids = b.flatMap(m => m.players);
  assert.ok(ids.every(id => typeof id === 'string' && id), `case vide au tour ${a.round}`);
  assert.equal(new Set(ids).size, ids.length, `joueur en double au tour ${a.round}`);
  assert.equal(ids.length + (a.draw.size === a.round ? (a.draw.byes || []).length : 0), a.round, `joueurs présents au tour ${a.round}`);
  assert.ok(b.find(m => m.players.includes(tab.api.state.player.id)).players.includes(tab.api.currentOpponent.id), `adversaire hors tableau au tour ${a.round}`);
};
/** Joue jusqu'au titre ; renvoie les tours disputés. */
export const toTitle = tab => { const rounds = []; for (let i = 0; i < 9 && tab.api.match; i++) { rounds.push(tab.api.state.activeTournament.round); bracketOk(tab); finish(tab, true); if (!tab.api.state.activeTournament) break; assert.equal(next(tab).ok, true); } return rounds; };

export const rest = (tab, days) => { tab.api.state.player.energy = 50; tab.api.navigate('training'); tab.document.querySelector(`[data-rest="${days}"]`).click(); };
export const START = 11, F25 = t => t.level === 'WTT Futures 25';
export const inFutures = async () => { const tab = await open(s => { at(s, 1, START); s.player.money = 1e6; }); const t = tab.api.state.tournaments.find(x => x.week === START && F25(x)); tab.api.enterTournament(t.id); tab.stop(); return {...tab, t}; };

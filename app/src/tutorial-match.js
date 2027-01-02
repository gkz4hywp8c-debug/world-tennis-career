/**
 * Match amical du tutoriel. Il utilise le vrai calcul des points, sur des COPIES :
 * ni la carrière, ni l'enregistrement, ni le règlement d'un match (points, argent, XP, fatigue) ne sont accessibles ici.
 */
import {createMatch, makeOpponent, playPointResolved, isHighlightSituation} from './engine.js';
import {renderMatchScreen, playPlanToTactics, flashLabelForPoint} from './match-screen.js';
import {buildPointSequence, PointAnimationController} from './point-animation.js';
import {wantsCloseUp} from './cartoon-court.js';

const copy = v => JSON.parse(JSON.stringify(v));

export class PracticeMatch {
  constructor({host, player, settings = {}, sounds = {}, onSetEnd = () => {}, onPoint = () => {}}) {
    this.host = host; this.sounds = sounds; this.onSetEnd = onSetEnd; this.onPoint = onPoint;
    this.player = {...copy(player), energy: 100, fatigue: 0, stress: 20};
    this.opponent = {...makeOpponent(470), id: 'tutoriel', firstName: 'Le', lastName: 'Coach'};
    this.settings = {sound: settings.sound, courtView: '3d', matchSpeed: 1, highlightsOnly: false};
    this.match = createMatch(this.player, this.opponent, 'hard', 3);
    this.anim = new PointAnimationController();
    this.auto = false; this.paused = false; this.busy = false; this.closed = false; this.flash = ''; this.frozen = null; this.timer = 0;
  }
  hit(kind) { if (this.settings.sound !== false) this.sounds.hit?.(kind); }
  name(p) { return `${p.firstName} ${p.lastName}`; }
  render() {
    if (this.closed) return;
    const m = this.match; m.courtView = this.settings.courtView;
    document.body.classList.add('view-match', 'tuto-match');
    this.host.innerHTML = renderMatchScreen({match: m, playerName: this.name(this.player), opponentName: this.name(this.opponent), tournament: 'Match amical', surface: 'Dur', round: '', pointAnimating: this.busy, scoreMatch: this.frozen || m, settings: this.settings, paused: this.paused, resultFlash: this.flash});
    const svg = this.svg(); if (!svg) return;
    svg.setAttribute('preserveAspectRatio', this.settings.courtView === '2d' || window.matchMedia('(min-width:821px)').matches ? 'xMidYMid meet' : 'xMidYMid slice');
    if (!this.busy && this.settings.courtView !== '2d') this.anim.rest(svg, buildPointSequence(m, m.lastPoint), {key: 'tuto' + m.sets.flatMap(s => [...s.games, ...s.points]).join('-'), surface: m.surface, hands: this.hands()});
  }
  svg() { return this.host.querySelector('#pointCourt svg'); }
  hands() { return [this.player.hand, this.opponent.hand]; }
  /** Laisse les points s'enchaîner. */
  run() { this.auto = true; this.paused = false; this.next(60); }
  next(wait = 200) { clearTimeout(this.timer); if (this.auto && !this.paused && !this.busy && !this.closed) this.timer = setTimeout(() => this.point(), wait); }
  callbacks() {
    return {
      onHit: () => this.hit('racket'), onBounce: () => this.hit('bounce'),
      onResult: () => { if (this.closed) return; this.flash = flashLabelForPoint(this.match.lastPoint, this.match) || ''; if (!this.flash) return;
        const d = document.createElement('div'); d.className = 'point-flash flash-net ' + (this.match.lastPoint?.winner === 0 ? 'flash-win' : 'flash-loss'); d.innerHTML = '<span class="flash-badge"></span>'; d.firstChild.textContent = this.flash; this.host.querySelector('.match-court-wrap')?.append(d); },
      onFinish: () => { this.anim.cancel(); this.busy = false; clearTimeout(this.timer); this.timer = setTimeout(() => this.settle(), 420); }
    };
  }
  point() {
    if (this.closed || this.busy || this.paused || this.setOver()) return;
    if (this.settings.highlightsOnly) { let n = 0; while (!this.setOver() && !isHighlightSituation(this.match) && n++ < 60) playPointResolved(this.player, this.opponent, this.match, this.tactics()); if (this.setOver()) return this.settle(); }
    this.frozen = copy(this.match); this.busy = true; this.flash = '';
    playPointResolved(this.player, this.opponent, this.match, this.tactics());
    this.render();
    const m = this.match, ok = this.anim.start(this.svg(), buildPointSequence(m, m.lastPoint), {...this.callbacks(), hands: this.hands(), surface: m.surface, speed: this.settings.matchSpeed, perspective: this.settings.courtView !== '2d', fatigue: [100, 100], winner: m.lastPoint?.winner ?? null, closeUp: wantsCloseUp(m.lastPoint, {highlightsOnly: this.settings.highlightsOnly})});
    if (!ok) this.callbacks().onFinish();
  }
  tactics() { return playPlanToTactics(this.match.playPlan || 'baseline'); }
  /** Le tutoriel s'arrête à la fin du premier set. */
  setOver() { return this.match.finished || this.match.sets.length > 1; }
  settle() {
    if (this.closed) return; this.frozen = null; this.flash = '';
    if (this.setOver()) { this.auto = false; const s = this.match.sets[0].games; this.render(); this.onSetEnd({games: [...s], won: s[0] > s[1]}); return; }
    this.render(); this.onPoint(this.match.lastPoint); this.next();
  }
  /** Place le match à 5 jeux à 4 pour finir le set. */
  endgame() {
    clearTimeout(this.timer); this.anim.cancel(); this.busy = false; this.frozen = null; this.flash = '';
    const plan = this.match.playPlan; this.match = createMatch(this.player, this.opponent, 'hard', 3); this.match.sets[0].games = [5, 4];
    if (plan) this.plan(plan); this.paused = false; this.render(); this.run();
  }
  plan(id) { const t = playPlanToTactics(id); this.match.playPlan = id; this.match.detailed = {...(this.match.detailed || {}), ...t}; }
  /** Bouton « Finir » : joue le reste du set sans animation. */
  finish() { clearTimeout(this.timer); this.anim.cancel(); this.busy = false; this.paused = false; let n = 0; while (!this.setOver() && n++ < 400) playPointResolved(this.player, this.opponent, this.match, this.tactics()); this.settle(); }
  /** Les commandes agissent sur le match amical, jamais sur les vrais réglages. */
  press(id) {
    if (id === 'togglePause') { this.paused = !this.paused; clearTimeout(this.timer); if (this.busy) { this.paused ? this.anim.pause() : this.anim.resume(); this.overlayPause(); } else { this.render(); this.next(); } }
    else if (id === 'cycleSpeed') { this.settings.matchSpeed = this.settings.matchSpeed % 3 + 1; const b = this.host.querySelector('#cycleSpeed span:last-child'); if (b) b.textContent = '×' + this.settings.matchSpeed; }
    else if (id === 'toggleCam') { this.settings.courtView = this.settings.courtView === '2d' ? '3d' : '2d'; const s = this.busy ? this.anim.getSnapshot() : null; this.render();
      if (s) this.anim.reattach(this.svg(), {...this.callbacks(), perspective: this.settings.courtView !== '2d', progress: s.t, paused: this.paused || s.paused, speed: s.speed, fatigue: s.fatigue, surface: s.surface}); }
    else if (id === 'toggleHighlights') { this.settings.highlightsOnly = !this.settings.highlightsOnly; const b = this.host.querySelector('#toggleHighlights'); if (b) { b.classList.toggle('on', this.settings.highlightsOnly); b.textContent = this.settings.highlightsOnly ? 'Moments forts' : 'Complet'; b.setAttribute('aria-pressed', String(this.settings.highlightsOnly)); } }
    else if (id === 'toggleSound') { this.settings.sound = this.settings.sound === false; if (!this.busy) this.render(); }
    else if (id === 'finishMatch') this.finish();
  }
  overlayPause() {
    const w = this.host.querySelector('.match-court-wrap'); w?.querySelector('.flash-pause')?.remove();
    if (this.paused && w) { const d = document.createElement('div'); d.className = 'point-flash flash-net flash-pause'; d.innerHTML = '<span class="flash-badge">PAUSE</span>'; w.append(d); }
    const b = this.host.querySelector('#togglePause'); if (b) b.setAttribute('aria-label', this.paused ? 'Reprendre' : 'Pause');
  }
  close() { this.closed = true; clearTimeout(this.timer); this.anim.cancel(); document.body.classList.remove('tuto-match', 'view-match'); }
}

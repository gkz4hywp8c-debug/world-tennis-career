import {renderMatchScreen,aimZoneToTactics,flashLabelForPoint,crowdReactionForPoint,playPlanToTactics,selectedPlayPlan,momentumLean} from './match-screen.js';
import {ico,btnIcon,STAFF_ICON} from './icons.js';
import { visage, humeur } from './visage.js';
import {sousOnglets,ongletDe} from './sous-onglets.js';
import {createTutorial} from './tutorial.js';
import {buildPointSequence,courtSideX,PointAnimationController} from './point-animation.js';
import {wantsCloseUp,habiller} from './cartoon-court.js';
import {pageBoutique,gagnerMatch,gagnerVideo,videosRestantes,acheter,porter,apparence,lire as lireBoutique,piece} from './boutique.js';
import {carteAide,ouvrirAide} from './aide.js';
import {videoPossible,proposerVideo,montrerVideo,demo as demoPub} from './pub.js';
import {ensureCareerMemory,recordCompletedMatch,recordRankingMilestones,addTournamentTrophy,headToHead,preMatchRivalryLine,isTeam as estEquipe} from './career-memory.js';
import {seasonReview,seasonReviewHtml,personalRecords} from './season-review.js';
import {isRetired,canRetire,retiredPage,retirePanel,legendsHtml} from './legacy.js';
import {applyRules,RULES_NOTICE} from './rules.js';
import {condition,buildReport,keepRecentReports,reportHtml} from './match-report.js';
import {storeKey,backupKey,previousKey,preImportKey,preImportStagingKey,preImportLegacyKey,importJournalKey,openSave,commitSave,hasConflict,noteExternalChange,snapshotKeys,rollbackKeys,openJournal,closeJournal,readPreImport,protectCareer,clearAllCareerKeys,estimateCareerStorageBytes} from './save-store.js';
import {decodeSave} from './save-codec.js';
import {inspectSave} from './save-guard.js';
import {showRescue,showConflict} from './rescue.js';
import {imageCourt,drapeau,niveau,dessinQualites,ecranVictoire} from './habillage.js';
import {carteMonde,lieu} from './carte.js'; import {album,dessin} from './illustrations.js';
import {playerStatus,statusAdvice,restBlocked,stressAfterRest,stressChange,PRESS_EFFECTS,signed,pointsToDefend,rankingCurve,bestRank,exportNote,writeExportNote,exportDue} from './career-status.js';
import {needsQualifying,rules,tooStrong,otherMatchChance,makePlayer,makeOpponent,createMatch,playPoint,playPointResolved,simulateGame,applyMatchResult,rankPlayers,TOURNAMENTS,scoreText,clamp,advanceWorldDay,createTournamentDraw,tournamentPoints,racePointsForFinish,grantRacePoints,displayEventPoints,opponentProfile,weeklyTournamentOffers,skillUpgradeCost,spendSkillXP,advanceWorldWeek,seasonRacePoints,raceLeaderboard,createSeasonObjectives,validateSaveData,migrateSaveData,seasonObjectiveValue,settleSeasonObjectives,finishMatchSafely,balancedOpponentPool,winChance,staffBonus,pointSituation,isHighlightSituation,recommendedStrategy,travelDistanceBetween,resetTournamentStatuses,isServeFaultPending,roundLabel as engineRoundLabel,nextRound,settleWorldEvent,recordPlayerRun,wildCardOffer,absoluteWeek,WILD_CARD_WEEKS,maybeOpponentStanceShift,planMatchupBonus,surfaceParams,closeWeek,agentBonus} from './engine.js';
const $=s=>document.querySelector(s);
// Clés, écriture vérifiée, quota, onglets et journal d'import : voir save-store.js.
const SAVE_VERSION='10.8.0';
function tournamentWeekLocked(){return !!state && state.lastTournamentSeason===state.season && state.lastTournamentWeek===state.week;}
let tournamentFilter='all',tournoiVu=null;
const STYLE_LABELS={allround:'Polyvalent',baseline:'Attaquant de fond de court',counter:'Défenseur / contreur',server:'Gros serveur',servevolley:'Serveur-volleyeur',aggressive:'Offensif agressif',tactical:'Tactique et régulier'};
const STRATEGY_LABELS={balanced:'Équilibré',aggressive:'Attaquer tôt',defensive:'Faire jouer',variation:'Varier le jeu',backhand:'Cibler le revers',net:'Monter au filet'};
const pointAnimationController=new PointAnimationController(); let pointAnimating=false; let pointResultSound=null; let pointAnimationToken=0; let pointScoreSnapshot=null; let pointResultFlash=''; let pointFlashHoldTimer=0; let matchAutoTimer=0; let booting=true, bootFailure=null, openedSave=null, saveStatus='none'; let state=load();if(state)applyRules(state); let match=state?.liveMatch||null; let currentOpponent=state?.liveOpponentId?state.opponents?.find(o=>o.id===state.liveOpponentId)||null:null; let currentTournament=state?.liveTournamentId?state.tournaments?.find(t=>t.id===state.liveTournamentId)||null:null; // Causerie / pause must survive reload when coachTalk is on the saved match.
let matchPaused=!!(match?.coachTalk); let rankings=[]; let view='home';
let pendingContinueArmed=false; // prevents double VICTOIRE modal / double Continuer
let coachTalkAutoTimer=0;
function clearCoachTalkAuto(){clearTimeout(coachTalkAutoTimer);coachTalkAutoTimer=0;}
function courtPreserveRatio(){return window.matchMedia('(min-width:821px)').matches?'xMidYMid meet':'xMidYMid slice';}
function settleFinishedMatchIfNeeded(){if(match?.finished&&!match.resultSettled&&currentOpponent&&currentTournament) completeMatch();}
/** True when the open tournament still has a next match the player may start manually. */
function tournamentAwaitingNextMatch(){
  const active=state?.activeTournament;
  if(!active||!currentTournament) return false;
  if(active.qualMatchesLeft>0) return true;
  // Title already claimed (round<=1 after win path finishes tournament).
  if(active.round>1) return true;
  return false;
}
/**
 * Voluntary next-match start only — never called from result Continuer.
 * Returns {ok, reason} for tests / UI.
 */
function startNextTournamentMatch(){
  if(state?.pendingMatchContinue) return {ok:false, reason:'pending-result'};
  if(match&&!match.finished) return {ok:false, reason:'match-in-progress'};
  if(match?.finished&&!match.resultSettled){ settleFinishedMatchIfNeeded(); return {ok:false, reason:'settling'}; }
  const active=state?.activeTournament;
  if(!active||!currentTournament) return {ok:false, reason:'no-tournament'};
  if(active.qualMatchesLeft>0){
    currentOpponent=chooseOpponent((active.draw?.qualifyingPool||[]).filter(o=>o.id!==currentOpponent?.id));
  } else if(active.round>1){
    currentOpponent=tournamentOpponent(active);
  } else {
    return {ok:false, reason:'tournament-complete'};
  }
  if(!currentOpponent) return {ok:false, reason:'no-opponent'};
  state.lastMatchCelebration=null;
  match=prepareNewMatch(createMatch(player(),currentOpponent,currentTournament.surface,currentTournament.bestOf||3,{indoor:/indoor|salle/i.test(currentTournament.name||''),roundsPlayed:roundsPlayed(active)}),currentOpponent);
  if(match){match.opponentStyle=currentOpponent?.style;match.courtView=state.settings?.courtView||'3d';}
  persist();
  navigate('match');
  return {ok:true};
}
/** Bilan de la saison terminée, montré une seule fois. Un rechargement avant « Continuer » le montre de nouveau, sans rien verser. */
function showSeasonReview(){
  if(!Number.isInteger(state.seasonReviewed)) state.seasonReviewed=state.season-1;
  const season=state.season-1;
  if(season<1||state.seasonReviewed>=season||notices.some(n=>n.id==='season-review')||document.querySelector('.notice[data-season-review]')) return;
  const review=seasonReview(state,season);
  if(!review){state.seasonReviewed=season;return;}
  notices.push({id:'season-review',message:`Bilan de la saison ${season}`,report:seasonReviewHtml(review,{esc,money,label}),actionLabel:`Saison ${state.season}`,onContinue:()=>{state.seasonReviewed=season;persist();}});
  showNotice();
}
function resumePendingMatchContinue(){
  const pending=state?.pendingMatchContinue; if(!pending) return;
  if(pendingContinueArmed) return;
  if(notices.some(n=>n.id==='pending-match-continue')) return;
  if(document.querySelector('.notice[data-pending-continue]')) return;
  pendingContinueArmed=true;
  let consumed=false;
  const summary=pending.summary||'Match terminé.\n\nAppuyez sur Continuer pour poursuivre.';
  const win=!!pending.win;
  notices.push({
    id:'pending-match-continue',
    message:summary,
    report:reportHtml(player().history[0]?.report&&player().history[0]),
    mood:pending.mood||(win?'win':'loss'),
    title:!!pending.title,
    opponent:player().history[0]?.opponent,
    onContinue:()=>{
      if(consumed) return;
      consumed=true;
      setTimeout(proposerDoublement,350);
      pendingContinueArmed=false;
      state.pendingMatchContinue=null;
      // Never auto-start the next match — player decides via « Match suivant ».
      const active=state.activeTournament;
      match=null;
      currentOpponent=null;
      if(active){
        // Keep currentTournament so manual resume can recreate the next match.
        if(!tournamentAwaitingNextMatch()){
          state.activeTournament=null;
          currentTournament=null;
          navigate('tournaments');
        } else {
          navigate('home');
        }
      } else {
        currentTournament=null;
        navigate('home');
      }
      persist();
    }
  });
  showNotice();
}
const STAFF_CATALOG={coach:{title:'Entraîneur principal',icon:'coach',focus:'Tactique, plan de jeu et progression technique',effect:'Bonus de niveau sur service, coups droit/revers, retour, tactique et régularité ; la tactique progresse aussi légèrement chaque semaine.',offers:[['Développement','Léo Martin',3,450],['Performance','Hugo Bernard',4,850],['Élite','Marc Laurent',5,1450]]},physio:{title:'Kinésithérapeute',icon:'physio',focus:'Prévention, soins et retour après blessure',effect:'Bonus sur endurance, vitesse, agilité, résistance et récupération ; +3 énergie et 1 jour de blessure récupéré par semaine.',offers:[['Local','Camille Robert',3,350],['Performance','Sarah Moreau',4,700],['Élite','Alexandre Petit',5,1150]]},fitness:{title:'Préparateur physique',icon:'fitness',focus:'Endurance, vitesse et charge d’entraînement',effect:'Bonus sur vitesse, puissance, endurance, agilité et explosivité ; −4 fatigue et +2 énergie par semaine.',offers:[['Développement','Thomas Leroy',3,400],['Performance','Nina Garcia',4,780],['Élite','Maxime Roux',5,1250]]},mental:{title:'Préparateur mental',icon:'mental',focus:'Confiance, concentration et gestion de la pression',effect:'Bonus sur mental, concentration, tactique, confiance et pression ; −4 stress et +1 confiance par semaine.',offers:[['Développement','Julie Fontaine',3,300],['Performance','Antoine Chevalier',4,650],['Élite','Élodie Garnier',5,1050]]},agent:{title:'Agent sportif',icon:'agent',focus:'Négociation, sponsors et opportunités',effect:'Augmente de 18 % le montant des offres sponsor tant que le contrat est actif.',offers:[['Indépendant','Louis Perrin',3,250],['Confirmé','Emma Faure',4,600],['International','Nathan Girard',5,1000]]},nutrition:{title:'Nutritionniste',icon:'nutrition',focus:'Récupération, énergie et habitudes de compétition',effect:'Bonus sur endurance, puissance, vitesse et récupération ; +2 énergie chaque semaine.',offers:[['Suivi','Manon Chevalier',3,220],['Performance','Paul Mercier',4,450],['Élite','Inès Lambert',5,750]]}};
const CONTRACT_LENGTHS=[4,8,12,24];
function hydrateIcons(root=document){root.querySelectorAll('[data-ico]').forEach(el=>{const name=el.getAttribute('data-ico');if(!name)return;el.removeAttribute('data-ico');el.innerHTML=ico(name, el.classList.contains('btn-ico')?'btn-svg':'nav-svg');});}

/**
 * Lecture seule : ne remplace jamais une sauvegarde. Si la copie la plus récente est saine mais
 * que le jeu ne sait pas l'ouvrir, c'est l'écran de secours qui propose un choix, pas un repli
 * silencieux sur une copie plus ancienne.
 */
function load(){
 try{
  openedSave=openSave();
  if(openedSave.status==='empty')return null;
  if(openedSave.status!=='ok'){bootFailure={reason:openedSave.reason};return null;}
  return prepareCareer(openedSave.candidates[0].data);
 }catch(error){console.error('Ouverture de la sauvegarde impossible',error);bootFailure={reason:'startup',error};return null;}
}
/** Contrôle profond, migration, puis mémoire de carrière : lève une erreur si la carrière ne peut pas démarrer. */
function prepareCareer(data){
 const inspected=inspectSave(data);
 if(!inspected.ok)throw Error('Structure invalide : '+inspected.errors.join(', '));
 const migrated=migrateSaveData(inspected.data);
 ensureCareerMemory(migrated);
 if(!validateSaveData(migrated)||!inspectSave(migrated).ok)throw Error('Migration invalide');
 return migrated;
}
const SAVE_MESSAGES={
 primary:'Sauvegardé',
 backup:'Copie de secours seule — exportez votre carrière',
 failed:'Non sauvegardé — exportez votre carrière',
 conflict:'Carrière ouverte dans un autre onglet'
};
/**
 * Sauvegarde la carrière. true = sauvegarde principale écrite, relue et validée.
 * Le détail (primary / backup / failed / conflict) est dans saveStatus et affiché au joueur.
 */
function persist(){if(!state)return false;
 if(booting||bootFailure)return false; // Rien n'est écrit tant que le premier affichage n'a pas réussi.
 state.liveMatch=match;state.liveOpponentId=currentOpponent?.id||null;state.liveTournamentId=currentTournament?.id||null;state.version=SAVE_VERSION;
 for(const opponent of state.opponents||[]){if(Array.isArray(opponent.rankingHistory)&&opponent.rankingHistory.length>2)opponent.rankingHistory=opponent.rankingHistory.slice(-2);}
 const result=commitSave(state);
 reportSave(result);
 return result.status==='primary';
}
function reportSave(result){
 const before=saveStatus;saveStatus=result.status;
 const el=$('#saveStatus');if(el){el.textContent=SAVE_MESSAGES[saveStatus];el.dataset.state=saveStatus;el.hidden=false;}
 if(saveStatus==='primary'||saveStatus===before)return;
 if(saveStatus==='conflict'){showConflict({onExport:exportSave});return;}
 console.error('Échec sauvegarde locale',result.status,result.reason,result.errors||'',result.error||'');
 alert(saveStatus==='backup'
  ?'Sauvegarde principale refusée par le navigateur. Votre progression est bien enregistrée, mais uniquement sur la copie de secours. Exportez votre carrière (onglet Carrière) dès que possible.'
  :'Votre progression récente n’est pas enregistrée : le navigateur refuse l’écriture. Vos anciennes sauvegardes sont intactes. Exportez votre carrière maintenant (onglet Carrière), avant de fermer le jeu.');
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function player(){return state.player}
function playerName(p=player()){return [p.firstName,p.lastName].filter(Boolean).join(' ')}
function readBoundedField(selector,min,max,message){const raw=$(selector)?.value;const value=Number(raw);if(raw===''||!Number.isFinite(value)||value<min||value>max){alert(message);$(selector)?.focus();return null;}return value;}
function bindSaveActions(){
 const exportButtons=['#exportSave','#exportSaveDesktop'];
 const importInputs=['#importFile','#importFileDesktop'];
 const newButtons=['#newSave','#newSaveDesktop'];
 for(const id of exportButtons) if($(id)) $(id).onclick=exportSave;
 for(const id of importInputs) if($(id)) $(id).onchange=importSave;
 for(const id of newButtons) if($(id)) $(id).onclick=()=>requestNewCareer({reload:true});
 // Optional restore control (settings / more sheet)
 const copie=[preImportKey,preImportStagingKey,preImportLegacyKey].some(k=>{try{return localStorage.getItem(k)!==null;}catch{return false;}});
 document.querySelectorAll('[data-restore-preimport]').forEach(btn=>{
   btn.hidden=!copie; // sans import, il n'y a rien à restaurer
   btn.onclick=async()=>{
     if(!await askConfirm('Restaurer la carrière d’avant le dernier import ?'))return;
     restorePreImportCareer({reload:true});
   };
 });
}
function pressHistoryRows(){const rows=(state.pressHistory||player().pressHistory||[]).slice(0,8);return rows.map(x=>`<div class="staff-row"><span>${esc(x.answer||x.text||'Déclaration')}<small>S${esc(x.season??'—')} · S${esc(x.week??'—')}</small></span><b>${Number(x.delta)>0?'+':''}${Number(x.delta)||0} popularité</b></div>`).join('')||'<p class="muted">Aucune interview pour le moment.</p>';}
/** Semaines restantes d'une invitation, semaine en cours comprise ; 0 = aucune ou expirée. */
function invitationWeeksLeft(){return state.invitationAvailable?Math.max(0,(state.invitationUntilWeek??absoluteWeek(state)+WILD_CARD_WEEKS)-absoluteWeek(state)):0;}
function invitationCandidate(){return invitationWeeksLeft()?wildCardOffer(state.tournaments,state.week,player().ranking):null;}
/** Ce qui empêche de s'inscrire à ce tournoi maintenant, avec les mêmes limites que l'inscription. Vide si tout va bien. */
function blocageTournoi(t){const p=player();if(p.energy<20)return 'Énergie trop basse : il faut au moins 20 %.';if(p.injury)return `Vous êtes blessé : encore ${daysLabel(p.injury.days)}.`;const cout=travelCostTo(t);return cout>p.money?`Déplacement trop cher : ${money(cout)}.`:'';}
/** Équipe : trophées gagnés en coupe par équipes, comptés à part des titres individuels. */
const coupesEquipe=p=>(p.trophyHistory||[]).filter(estEquipe).length;
const titresEquipe=p=>{const n=coupesEquipe(p);return n?`<small class="plus-equipe">+ ${n} par équipes</small>`:'';};
function invitationPanel(){const left=invitationWeeksLeft();if(!left)return '';const validity=left===1?'Valable cette semaine : dernière semaine':`Valable encore ${left} semaines`;const offer=invitationCandidate();state.invitationTournamentId=offer?.id||null;if(!offer)return `<section class="wildcard-banner"><div><b>Wild card proposée</b><small>Aucun tournoi compatible cette semaine · ${validity}</small></div><button class="secondary" id="declineInvitation">Décliner</button></section>`;return `<section class="wildcard-banner"><div><b>Wild card proposée</b><small>${esc(offer.name)} · ${label(offer.surface)}</small><small>${validity}</small>${blocageTournoi(offer)?`<small>${esc(blocageTournoi(offer))}</small>`:''}</div><div class="invitation-actions"><button class="primary" id="acceptInvitation" ${blocageTournoi(offer)?'disabled':''}>Accepter</button><button class="secondary" id="declineInvitation">Décliner</button></div></section>`;}
function acceptInvitation(){if(retiredStop())return;const id=invitationCandidate()?.id;if(!id){alert('Aucun tournoi n’est disponible pour cette invitation cette semaine.');return;}enterTournament(id,{invitation:true});}
function declineInvitation(){state.invitationAvailable=false;state.invitationTournamentId=null;state.invitationUntilWeek=null;persist();renderView();}
/** Recrutement : le choix est gardé ici, pas dans la page, pour que les deux listes montrent et signent toujours la même chose. */
const contrats={},recrutOuvert=new Set();let equipeOuverte=false;
const choixContrat=role=>contrats[role]||={offre:0,semaines:8};
const effetStaff=(role,rating)=>{const b=Object.values(staffBonus({staff:{[role]:{rating}}}));return b.length?`+${b[0]} par qualité`:`Paiements sponsor +${rating*10} %`;};
function resumeContrat(role){
 const {offre,semaines}=choixContrat(role),[,nom,,salaire]=STAFF_CATALOG[role].offers[offre],manque=salaire-player().money;
 return `<b>${esc(nom)} · ${semaines} semaines</b><span>${money(salaire)} par semaine, soit ${money(salaire*semaines)} en tout</span>${isRetired(state)?'<span class="blocage">Votre carrière est terminée.</span>':manque>0?`<span class="blocage">Il vous manque ${money(manque)} pour payer la première semaine.</span>`:`<span>À payer maintenant : ${money(salaire)}</span>`}`;
}
const contratImpossible=role=>isRetired(state)||STAFF_CATALOG[role].offers[choixContrat(role).offre][3]>player().money;
function formulaireContrat(role,liste){
 const cfg=STAFF_CATALOG[role],choix=choixContrat(role),qualites=Object.keys(staffBonus({staff:{[role]:{rating:3}}}));
 return `<p class="staff-aide">${qualites.length?`Améliore : ${qualites.map(k=>label(k).toLowerCase()).join(', ')}.`:'Offres de sponsor +18 %, plus un bonus sur chaque paiement de votre sponsor.'}</p>
<fieldset class="pick offres"><legend>1. Choisissez une personne</legend>${cfg.offers.map((o,i)=>`<label><input type="radio" name="offer-${liste}-${role}" data-staff-offer="${role}" value="${i}" ${i===choix.offre?'checked':''}><span><b>${o[1]}</b><small>${o[0]}</small><small>${effetStaff(role,o[2])}</small></span><em>${money(o[3])}<small>/ semaine</small></em></label>`).join('')}</fieldset>
<fieldset class="pick weeks"><legend>2. Choisissez la durée, en semaines</legend>${CONTRACT_LENGTHS.map(n=>`<label><input type="radio" name="weeks-${liste}-${role}" data-staff-duration="${role}" value="${n}" ${n===choix.semaines?'checked':''}><span>${n}</span></label>`).join('')}</fieldset>
<div class="contrat-resume" data-resume="${role}" aria-live="polite">${resumeContrat(role)}</div><button class="primary full" data-sign-contract="${role}" ${contratImpossible(role)?'disabled':''}>Signer le contrat</button>`;
}
document.addEventListener('change',e=>{
 const role=e.target.dataset?.staffOffer||e.target.dataset?.staffDuration;if(!role||!STAFF_CATALOG[role])return;
 const choix=choixContrat(role),valeur=Number(e.target.value),attribut=e.target.dataset.staffOffer?'staff-offer':'staff-duration';
 if(attribut==='staff-offer')choix.offre=valeur;else choix.semaines=valeur;
 document.querySelectorAll(`[data-${attribut}="${role}"]`).forEach(x=>{x.checked=Number(x.value)===valeur;});
 document.querySelectorAll(`[data-resume="${role}"]`).forEach(x=>{x.innerHTML=resumeContrat(role);});
 document.querySelectorAll(`[data-sign-contract="${role}"]`).forEach(x=>{x.disabled=contratImpossible(role);});
});
document.addEventListener('toggle',e=>{if(e.target.closest?.('.team-full'))equipeOuverte=e.target.open;},true);
function sponsorPanel(){const p=player();const contract=p.sponsorContract;const offer=currentSponsorOffer();if(contract?.remainingWeeks>0){return `<div class="sponsor-grid"><section class="panel sponsor-panel"><h3>Sponsor</h3><b>${esc(contract.name)}</b><small>${money(contract.weekly||0)} / sem${agentBonus(p)?` + ${money(agentBonus(p))} grâce à votre agent`:''} · ${esc(contract.remainingWeeks)} sem. restantes</small></section><section class="panel sponsor-panel muted-card"><h3>Offre sponsor</h3><p>Contrat en cours</p></section></div>`;}if(state.sponsorOfferWithdrawn){return `<div class="sponsor-grid"><section class="panel sponsor-panel"><h3>Sponsor</h3><p>Aucun contrat en cours</p></section><section class="panel sponsor-panel muted-card"><h3>Offre sponsor</h3><p>Plus d’offre cette semaine. Une nouvelle proposition arrive la semaine prochaine.</p></section></div>`;}return `<div class="sponsor-grid"><section class="panel sponsor-panel"><h3>Sponsor</h3><p>Aucun contrat en cours</p></section><section class="panel sponsor-panel"><h3>Négociation express</h3><b>${money(offer.weekly)} / semaine</b><small>${esc(offer.name)} · 26 semaines · ${esc(offer.tier)}</small><div class="quick-actions sponsor-actions"><button class="primary" id="sponsorOffer" data-sponsor-action="accept">${btnIcon('sponsor')}Accepter · Signer un sponsor</button><button class="secondary" data-sponsor-action="negotiate">Négocier +15 %</button><button class="secondary" data-sponsor-action="refuse">Refuser</button></div><p class="fine">Si la négociation échoue, le sponsor retire son offre pour cette semaine.</p></section></div>`;}
function applyTournamentTravel(tournament){const p=player();state.travel ||= {lastCountry:p.country||'France',consecutiveWeeksAway:0};state.financeLedger ||= [];const dest=tournament.country||p.country;if(dest!==state.travel.lastCountry){const distance=state.activeTournament?.travelDistance||travelDistanceBetween(state.travel.lastCountry,dest);const cost=travelCostTo({...tournament,country:dest});p.money-=cost;state.financeLedger.unshift({season:state.season,week:state.week,type:'Déplacement',amount:-cost,reason:`Voyage vers ${dest}`});state.travel.lastCountry=dest;}state.travel.consecutiveWeeksAway=dest===p.country?0:(state.travel.consecutiveWeeksAway||0)+1;}
function init(){
 hydrateIcons();
 // Export, import et restauration d'abord : ils doivent fonctionner même si l'affichage échoue ensuite.
 bindSaveActions();
 if(bootFailure){showRescue(bootFailure);return;}
 if(!state){$('#setup').hidden=false;$('#app').hidden=true;}else{$('#setup').hidden=true;$('#app').hidden=false;refresh();
  if(match?.coachTalk) matchPaused=true;
  settleFinishedMatchIfNeeded();
  if(!document.querySelector('.notice'))tutorial.resume();
  // pendingMatchContinue is resumed once from renderView (via refresh) — do not call twice.
 }
 $('#createCareer').onclick=createCareer;
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>navigate(b.dataset.view));
 $('#setupLegal')?.addEventListener('click',()=>{view='legal';$('#setup').hidden=true;$('#app').hidden=false;renderView();});
}
function createCareer(){
 const fullName=$('#playerName').value.trim().replace(/\s+/g,' ');if(fullName.split(' ').filter(Boolean).length<2){alert('Indiquez votre prénom et votre nom dans ce champ.');$('#playerName').focus();return;}
 const parts=fullName.split(' '),first=parts.shift(),last=parts.join(' ');
 const birth=readBoundedField('#birthYear',1990,2010,'Indiquez une année de naissance entre 1990 et 2010.');
 if(birth==null)return;
 const height=readBoundedField('#height',150,215,'Indiquez une taille entre 150 et 215 cm.');
 if(height==null)return;
 const weight=readBoundedField('#weight',45,120,'Indiquez un poids entre 45 et 120 kg.');
 if(weight==null)return;
 const hand=$('#hand')?.value||'Droitier',backhandType=$('#backhand')?.value||'Deux mains';
 const p=makePlayer({firstName:first,lastName:last,country:$('#country').value,birthYear:birth,style:$('#style').value,hand,backhandType,height,weight});
 p.age=Math.max(0,2027-Number(p.birthYear||2005));p.pointHistory=[];p.racePointHistory=[];p.seasonStats={played:0,wins:0,losses:0,titles:0};state={version:SAVE_VERSION,settings:{sound:true,haptics:true,matchPace:'auto',instantPlay:true,matchSpeed:1,highlightsOnly:true,coachTalk:true},preMatchPrep:null,nextMatchStrategy:null,pressHistory:[],staff:{coach:null,agent:null,fitness:null,physio:null,mental:null,nutrition:null},sponsors:[],records:{},racePoints:0,rivalries:{},financeLedger:[],seasonArchive:[],weeklyHistory:[],randomEvents:[],seasonObjectives:null,careerObjectives:null,travel:{lastCountry:$('#country').value,consecutiveWeeksAway:0},season:1,week:1,dayIndex:0,dayOfYear:1,lastSimulatedDay:0,lastPlayerMatchDay:-1,firstMatchGuidanceDismissed:false,tournamentStatusSeason:1,player:p,opponents:Array.from({length:500},(_,i)=>makeOpponent(i)),tournaments:TOURNAMENTS.map(t=>({...t,status:'À venir',worldMatches:0,statusSeason:1})),calendar:[],events:[],worldResults:[],academy:[],archive:[],createdAt:Date.now()};
 applyRules(state,{fresh:true});rankPlayers(p,state.opponents,state.dayIndex);persist();$('#setup').hidden=true;$('#app').hidden=false;refresh();
 // Aucun tournoi imposé : ni inscription, ni voyage payé. Le guide est proposé, puis le joueur choisit.
 navigate('home');tutorial.offer();
}
/** Le guide ne reçoit que des copies : il ne peut pas modifier la carrière. */
const tutorial=createTutorial({navigate,esc,sounds:{hit:kind=>playHitSound(kind)},info:()=>({player:JSON.parse(JSON.stringify(player())),rank:player().ranking,busy:!!(match&&!match.finished)||tournamentAwaitingNextMatch()||tournamentWeekLocked()||isRetired(state),settings:{...(state.settings||{})}})});

function circuitTier(ranking){
 const r=Number(ranking)||9999;
 if(r<=10) return {id:'slam',label:'Majeur',next:null,progress:1};
 if(r<=15) return {id:'masters',label:'WTT 1000',next:'Majeur',progress:(15-r)/5};
 if(r<=30) return {id:'atp500',label:'WTT 500',next:'WTT 1000',progress:(30-r)/15};
 if(r<=60) return {id:'atp250',label:'WTT 250',next:'WTT 500',progress:(60-r)/30};
 if(r<=250) return {id:'challenger',label:'Contender',next:'WTT 250',progress:(250-r)/190};
 return {id:'itf',label:'Futures',next:'Contender',progress:Math.min(1,Math.max(0,(2500-r)/2200))};
}
function daysLabel(n){const d=Math.max(0,Number(n)||0);return d<=1?`${d} jour`:`${d} jours`;}
function travelCostTo(tournament){const p=player();const from=state.travel?.lastCountry||p.country;const dest=tournament.country||p.country;if(dest===from)return 0;const distance=travelDistanceBetween(from,dest);const futures=/Futures/.test(String(tournament?.level||''));/* V10.4: Futures trips stay affordable for newcomers */if(futures)return 35+Math.min(90,Math.round(distance*10));return 180+Math.min(420,Math.round(distance*35));}
function negotiateSponsor(action){if(retiredStop())return;
 const p=player(); const offer=currentSponsorOffer();
 if(action==='accept'){sponsorOffer();return;}
 if(action==='refuse'){state.sponsorOfferWithdrawn=true;state.events.unshift({date:todayLabel(),text:`Offre sponsor ${offer.name} refusée.`});refresh();alert('Offre refusée.');return;}
 if(action==='negotiate'){
  if(state.sponsorOfferWithdrawn){alert('Aucune offre disponible. Revenez plus tard.');return;}
  if(Math.random()<0.55){
   const boosted=Math.round(offer.weekly*1.15);
   p.sponsor=offer.name; p.sponsorContract={name:offer.name,weekly:boosted,remainingWeeks:26,tier:offer.tier,nextPaymentDayIndex:state.dayIndex+7};
   state.sponsorOfferWithdrawn=false;
   state.financeLedger.unshift({season:state.season,week:state.week,type:'Signature sponsor',amount:0,reason:`${offer.name} négocié · ${boosted} €/sem`});
   refresh();alert(`Négociation réussie : ${money(boosted)}/semaine.`);
  } else {
   state.sponsorOfferWithdrawn=true;
   state.events.unshift({date:todayLabel(),text:`Négociation sponsor échouée avec ${offer.name}. Offre retirée.`});
   refresh();alert('Le sponsor a retiré son offre. Une nouvelle arrive la semaine prochaine.');
  }
 }
}

/** Apparence choisie dans la boutique. Dessin seulement. */
function mettreTenue(){habiller(apparence());}
/** Vidéo facultative : récompense versée seulement si elle est vue en entier. */
async function videoRecompense(match){const vue=await montrerVideo();const n=vue?gagnerVideo({match}):0;if(n)showToast(`+${n} pièces`);if(view==='boutique'||n)renderView();}
async function proposerDoublement(){
 if(!videoPossible()||!videosRestantes())return;const d=lireBoutique().dernier;if(!d||d.double||!d.n)return;
 if(await proposerVideo(d.n,piece('grande')))await videoRecompense(true);
}
function navigate(v){
  if(v==='legacy')v='honors';if(v==='finance')v='team';if(v==='travel')v='training';
  if(v!=='match'){
    const needsSettle=!!(match?.finished&&!match.resultSettled);
    stopPointAnimation(); clearAutoPoint();
    if(needsSettle) settleFinishedMatchIfNeeded();
  }
  view=v;longShown.clear();raceAll=false;equipeOuverte=false;recrutOuvert.clear();for(const r in contrats)delete contrats[r];
  // Téléphone : c'est <main> qui défile. Paysage et ordinateur : c'est le document.
  try{document.querySelector('main')?.scrollTo?.(0,0);window.scrollTo?.(0,0);}catch{}
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===v||(b.dataset.view===ongletDe(v)&&!!b.closest('.mobile-nav,.primary-nav'))));
  renderView();
  if(v==='match') settleFinishedMatchIfNeeded();
}
function refresh(){state.version=SAVE_VERSION;const newRules=applyRules(state);if(newRules){state.rulesAnnounced=true;state.events.unshift({date:todayLabel(),text:RULES_NOTICE});notices.push({message:RULES_NOTICE});}ensureCareerMemory(state);state.settings ||= {sound:true,haptics:true};state.settings.sound ??= true;state.settings.haptics ??= true;state.settings.matchPace ??= 'auto';state.settings.instantPlay ??= true;state.settings.matchSpeed = [1,2,3].includes(Number(state.settings.matchSpeed))?Number(state.settings.matchSpeed):1;state.settings.courtView = state.settings.courtView==='2d'?'2d':'3d';state.settings.highlightsOnly = state.settings.highlightsOnly!==false;state.settings.coachTalk = state.settings.coachTalk!==false;state.preMatchPrep ||= null;state.nextMatchStrategy ||= null; state.season=Number(state.season)||1;state.pressHistory ||= []; state.staff ||= {coach:null,agent:null,fitness:null,physio:null,mental:null,nutrition:null}; state.sponsors ||= []; state.records ||= {}; state.racePoints ??= 0;state.rivalries ||= {};state.financeLedger ||= [];state.seasonArchive ||= [];state.weeklyHistory ||= [];state.randomEvents ||= [];state.travel ||= {lastCountry:state.player.country||'France',consecutiveWeeksAway:0};state.seasonObjectives ||= createSeasonObjectives(state.season);state.careerObjectives ||= [{id:'top100',label:'Atteindre le top 100'},{id:'challenger',label:'Remporter un Contender'},{id:'top10',label:'Atteindre le top 10'},{id:'slam',label:'Remporter un Majeur'}];state.player.age=Math.max(0,2027+state.season-1-(Number(state.player.birthYear)||2010));state.player.seasonStats ||= {played:0,wins:0,losses:0,titles:0};state.player.popularity=Math.max(0,Number(state.player.popularity??5));state.player.stress=Math.max(0,Number(state.player.stress??20));state.player.pressReputation=Math.max(0,Number(state.player.pressReputation??50));state.player.staff ||= {};for(const role of Object.keys(STAFF_CATALOG)){const old=state.player.staff[role];if(old===true)state.player.staff[role]={role,name:role==='coach'?(state.player.coach||'Entraîneur historique'):role==='physio'?'Spécialiste historique':role==='agent'?'Agent historique':'Membre historique',level:'Historique',rating:2,weeklyCost:0,totalWeeks:4,remainingWeeks:4,signedSeason:state.season||1,signedWeek:state.week||1};else if(old===false)state.player.staff[role]=null;}state.player.sponsors ||= [];state.raceHistory ||= [];state.pressHistory ||= [];state.player.xp=Math.max(0,Number(state.player.xp||0));state.player.xpEarned=Math.max(0,Number(state.player.xpEarned||0));state.player.xpSpent=Math.max(0,Number(state.player.xpSpent||0));state.player.skillHistory ||= [];state.liveMatch && (state.liveMatch.pointTotals ||= [0,0]);const previousTournaments=state.tournaments||[];if((state.season||1)>=2 && state.tournamentStatusSeason!==state.season){const played=(state.player.seasonStats?.played||0)>0||(state.player.history||[]).some(h=>Number(h.season)===state.season)||(state.player.trophyHistory||[]).some(h=>Number(h.season)===state.season);if(!played)resetTournamentStatuses(state);else state.tournamentStatusSeason=state.season;}state.tournaments=TOURNAMENTS.map(t=>{const prior=previousTournaments.find(x=>x.week===t.week&&x.level===t.level);const keep=prior && (prior.statusSeason==null || prior.statusSeason===state.season) && (state.tournamentStatusSeason==null || state.tournamentStatusSeason===state.season);return {...t,status:keep?(prior.status||'À venir'):'À venir',worldMatches:keep?(prior.worldMatches||0):0,statusSeason:state.season};});state.tournamentStatusSeason=state.season;state.dayIndex ??= Math.max(0,((state.week||1)-1)*7);state.dayOfYear ??= (state.dayIndex%364)+1;state.lastSimulatedDay ??= state.dayIndex;state.lastPlayerMatchDay ??= -1;state.player.pointHistory ||= (state.player.points>0?[{dayIndex:state.dayIndex,points:state.player.points}]:[]);state.player.racePointHistory ||= state.player.pointHistory.filter(x=>x.dayIndex>=(state.season-1)*364);state.opponents ||= [];if(state.opponents.length<500){const old=new Map(state.opponents.map(o=>[o.id,o]));state.opponents=Array.from({length:500},(_,i)=>{const base=makeOpponent(i);const prior=old.get(base.id);return prior?{...base,...prior,ranking:i+1,points:base.points,pointHistory:base.pointHistory}:base;});}if(match){match.detailed ||= {};Object.assign(match.detailed,{serveTarget:match.detailed.serveTarget||'body',returnPlan:match.detailed.returnPlan||'deep',rallyPlan:match.detailed.rallyPlan||'cross',risk:match.detailed.risk||'normal'});match.lastPoint ||= null;}if(state.matchmakingVersion!==4){state.opponents=state.opponents.map((o,i)=>{const balanced=makeOpponent(i);return {...o,name:balanced.name,level:balanced.level,attrs:balanced.attrs};});state.matchmakingVersion=4;}for(const o of state.opponents){o.pointHistory ||= [{dayIndex:state.dayIndex,points:o.points||0}];o.racePointHistory ||= o.pointHistory.filter(x=>x.dayIndex>0);}currentOpponent=currentOpponent?state.opponents.find(o=>o.id===currentOpponent.id)||null:null;currentTournament=currentTournament?state.tournaments.find(t=>t.id===currentTournament.id)||null:null;if(state.player.sponsorContract?.weekly&&!Number.isFinite(state.player.sponsorContract.nextPaymentDayIndex))state.player.sponsorContract.nextPaymentDayIndex=state.dayIndex+7;
 rankings=rankPlayers(player(),state.opponents,state.dayIndex);trackRanks();persist();renderView();$('#seasonLabel').textContent=`SAISON ${state.season} · SEMAINE ${state.week}/52`;showSeasonReview();}
// Mentions légales : à compléter avec le nom et l'adresse de l'éditeur avant toute vente.
const PUBLISHER='le propriétaire du projet World Tennis Career (compte GitHub gkz4hywp8c-debug)',PROJECT_URL='https://github.com/gkz4hywp8c-debug/world-tennis-career';
function legalBlocks(){return `<section class="panel legal-block"><h3>Mentions légales</h3><p>Éditeur : <strong>${PUBLISHER}</strong></p><p>Contact : <a href="${PROJECT_URL}" target="_blank" rel="noopener">page du projet sur GitHub</a></p><p>Hébergement : GitHub Pages — GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p></section><section class="panel legal-block"><h3>Politique de confidentialité</h3><p>Les données de carrière sont stockées uniquement en local dans votre navigateur (localStorage). Aucun compte n’est requis. Aucun outil de suivi publicitaire n’est intégré à cette application. L’hébergeur, GitHub, peut enregistrer l’adresse IP des visiteurs pour la sécurité du service.</p><p>L’exportation de sauvegarde est volontaire et reste sous votre contrôle.</p></section><section class="panel legal-block"><h3>Conditions générales d’utilisation</h3><p>Ce jeu est fourni à titre de divertissement. Vous êtes responsable de vos sauvegardes locales. L’éditeur peut faire évoluer le jeu sans préavis.</p></section><section class="panel legal-block"><h3>Crédits</h3><p>World Tennis Career — simulation de carrière tennistique fictive.</p><p><strong>Toutes les compétitions et tous les joueurs sont fictifs, sans lien avec des organisations réelles.</strong></p></section>`;}
/** « WTT Futures 25 Dubaï » devient « Dubaï » quand la catégorie est déjà écrite à côté. */
function nomCourt(t){const n=String(t.name||''),l=String(t.level||'');return l&&n.startsWith(l+' ')&&n.length>l.length+1?n.slice(l.length+1):n;}
function shell(title,sub,body){const rank=state?.player?.ranking;return `<header class="page-head"><div><h1>${title}</h1>${sub?`<p class="muted">${sub}</p>`:''}</div>${rank!=null?`<div class="head-rank">#${rank}<small>CLASSEMENT</small></div>`:''}</header>${body}`;}
function renderView(){
 if(!state){
  if(view==='legal'){
   $('#content').innerHTML=shell('Mentions légales','Informations légales, confidentialité et conditions.',legalBlocks()+`<p class="setup-legal"><button type="button" id="backToSetup" class="linkish">← Retour à la création</button></p>`);
   $('#backToSetup')?.addEventListener('click',()=>{$('#app').hidden=true;$('#setup').hidden=false;view='home';});
  }
  return;
 }
 const p=player();let html='';
 if(isRetired(state)&&['home','tournaments','training','match'].includes(view)) html=retiredPage(state,{esc,money});
 else if(view==='home') { const raceRank=raceLeaderboard(p,state.opponents,state.season).findIndex(x=>x.player)+1; const nextOffers=weeklyTournamentOffers(state.tournaments,state.week,p.ranking,raceRank); const next=nextOffers[0]; const tier=circuitTier(p.ranking); const ladder=['Futures','Contender','WTT 250','WTT 500','WTT 1000','Majeur']; const ladderIdx=({itf:0,challenger:1,atp250:2,atp500:3,masters:4,slam:5})[tier.id]||0; const weekBusy=tournamentWeekLocked(); const awaitingNext=tournamentAwaitingNextMatch(); const blocage=next&&!weekBusy&&!(match&&!match.finished)&&!awaitingNext?blocageTournoi(next):''; const semaine=p=>`<button class="${p?'primary cta-play cta-sobre':'linkish semaine-lien'}" id="advanceDay">Passer à la semaine suivante</button>`,cher=blocage&&p.energy>=20&&!p.injury; const cta=match&&!match.finished?`<button class="primary cta-play" data-view="match">Reprendre le match</button>`:awaitingNext?`<button class="primary cta-play" id="startNextMatch">Match suivant</button><button class="secondary" data-view="tournaments">Voir le tableau</button>`:blocage?(cher?`<button class="primary cta-play cta-sobre" data-view="tournaments">Voir les tournois</button>${semaine(false)}`:restBlocked(p)?semaine(true):`<button class="primary cta-play cta-sobre" data-view="training">Se reposer</button>${semaine(false)}`):next&&!weekBusy?`<button class="primary cta-play" data-enter="${esc(next.id)}">Jouer</button><button class="linkish semaine-lien" id="advanceDay">Passer à la semaine suivante</button>`:`<button class="primary cta-play" id="advanceDay">Semaine suivante</button>`; const enCours=currentTournament&&((match&&!match.finished)||awaitingNext)?currentTournament:null,affiche=enCours||(weekBusy?null:next); html=`<div class="accueil-haut"><section class="carte-joueur"><div class="carte-haut"><div class="court-mark" aria-hidden="true">${visage(humeur(p),apparence().joueur)}</div><div><span class="season-pill">SAISON ${state.season} · SEMAINE ${state.week}/52</span><h1>${esc(playerName(p))}</h1><p class="hero-stats"><b title="Classement">#${p.ranking}</b><b title="Points">${p.points||0} pts</b><b title="Solde">${money(p.money)}</b></p></div></div></section>
<section class="carte-match">${affiche?`<div class="affiche">${imageCourt(affiche.surface)}<span class="tag">${enCours?(match&&!match.finished?'MATCH EN COURS':'TOURNOI EN COURS'):'PROCHAIN TOURNOI'}</span></div>`:''}<div class="carte-corps">${affiche?`<h2>${esc(affiche.name)}</h2><p class="puces"><span class="puce s-${esc(affiche.surface)}">${label(affiche.surface)}</span><span class="puce" title="Dotation totale">${money(affiche.prize)}</span><span class="puce pts">${displayEventPoints(affiche)} pts</span></p>${blocage?`<p class="blocage">${esc(blocage)}</p>`:''}`:`<h2>${weekBusy?'Semaine terminée':'Aucun tournoi accessible'}</h2><p class="muted">${weekBusy?'Votre tournoi est fini. Passez à la suite quand vous voulez.':'Reposez-vous ou entraînez-vous, puis passez à la semaine suivante.'}</p>`}<div class="hero-cta">${cta}</div></div></section>
${jauges()}</div>${exportReminderPanel()}
<details class="accueil-plus"><summary>Plus d’infos</summary>${statusPanel()}<section class="panel circuit-ladder">
 <div class="section-title"><h3>Montée de circuit</h3><span class="tag gold">${esc(tier.label)}</span></div>
 <div class="ladder-track" aria-label="Progression Futures à Majeur">${ladder.map((name,i)=>`<span class="ladder-step ${i<=ladderIdx?'on':''} ${i===ladderIdx?'current':''}">${name}</span>`).join('<span class="ladder-sep">→</span>')}</div>
 <div class="ladder-bar"><span style="width:${Math.round(tier.progress*100)}%"></span></div>
 <p class="muted">${tier.next?`Prochain palier : ${esc(tier.next)}`:'Sommet du circuit atteint.'}</p>
</section><div class="home-secondary"><section class="panel compact"><div class="section-title"><h3>Derniers résultats</h3></div>${p.history.slice(0,3).map(h=>`<div class="history-line"><b class="${h.win?'win':'loss'}">${h.win?'V':'D'}</b><span>${esc(h.opponent)}<small>${esc(h.tournament)}</small></span></div>`).join('')||'<p class="muted">Aucun match disputé pour le moment</p>'}</section></div><section class="panel tech-progress desktop-only"><h3>Progression technique</h3><div class="tech-bars">${[['serve','Service','cyan'],['forehand','Coup droit','violet'],['backhand','Revers','lime'],['speed','Vitesse','blue'],['mental','Mental','sky']].map(([k,n,c])=>`<div class="tech-bar ${c}"><span>${n}</span><div class="meter"><i style="width:${Math.min(100,p.attrs[k]+(staffBonus(p)[k]||0))}%"></i></div><b>${Math.round(p.attrs[k])}</b></div>`).join('')}</div></section></details>`; }
 else if(view==='tournaments') { const raceRank=raceLeaderboard(p,state.opponents,state.season).findIndex(x=>x.player)+1; const weekBusy=tournamentWeekLocked(); let offers=weeklyTournamentOffers(state.tournaments,state.week,p.ranking,raceRank); if(tournamentFilter==='clay')offers=offers.filter(t=>t.surface==='clay'); else if(tournamentFilter==='hard')offers=offers.filter(t=>t.surface==='hard'); else if(tournamentFilter==='grass')offers=offers.filter(t=>t.surface==='grass'); else if(tournamentFilter==='itf')offers=offers.filter(t=>/Futures/.test(t.level||'')); else if(tournamentFilter==='challenger')offers=offers.filter(t=>/Contender/.test(t.level||'')); else if(tournamentFilter==='atp')offers=offers.filter(t=>/WTT 250|WTT 500|WTT 1000|Majeur|WTT Finals/.test(t.level||'')); const filters=[['all','Tous'],['hard','🟦 Dur'],['clay','🟧 Terre'],['grass','🟩 Gazon']],niveaux=[['itf','Futures'],['challenger','Contender'],['atp','WTT']],pastille=([v,n])=>`<button type="button" data-filter="${v}" class="${tournamentFilter===v?'on':''}" aria-pressed="${tournamentFilter===v}">${n}</button>`; const vuId=(offers.find(t=>t.id===tournoiVu)||offers.find(t=>t.id===state.activeTournament?.id)||offers[0])?.id; const prepKey=`${state.season}-${state.week}`,prepUsed=state.preMatchPrep?.key===prepKey; html=`<header class="page-head lean tournois-tete"><h1>Tournois</h1><div class="week-bar"><b>Semaine ${state.week}</b><button type="button" id="weekNext" aria-label="Semaine suivante">›</button></div></header><div class="filter-pills surfaces">${filters.map(pastille).join('')}</div><details class="plus-filtres" ${niveaux.some(([v])=>v===tournamentFilter)?'open':''}><summary>Filtrer par catégorie</summary><div class="filter-pills">${niveaux.map(pastille).join('')}</div></details>${invitationPanel()}<div class="calendar-layout"><section class="panel tournament-panel">${offers.length?carteMonde(offers.map(t=>({id:t.id,nom:nomCourt(t),points:displayEventPoints(t),pos:lieu(t)})),vuId,esc):''}<div class="tournament-list">${offers.map(t=>`<div class="tournament" data-surface="${esc(t.surface)}" ${t.id===vuId?'':'hidden'}><div class="t-main"><b>${esc(t.name)}</b><p class="puces"><span class="puce s-${esc(t.surface)}">${label(t.surface)}</span><span class="puce pts">${displayEventPoints(t)} pts</span><span class="puce" title="Prix du déplacement">✈️ ${travelCostTo(t)?money(travelCostTo(t)):'Sur place'}</span></p><small><span title="Dotation totale">💰 <strong>${money(t.prize)}</strong> au total</span></small>${needsQualifying(t,p.ranking)?'<small class="quali-note">Passage par les qualifications : 0 point en cas de défaite.</small>':''}</div><button class="primary small-btn" data-enter="${esc(t.id)}" ${weekBusy || p.energy<20 || p.injury || travelCostTo(t)>p.money || t.status!=='À venir' || state.activeTournament?.id===t.id?'disabled':''} ${weekBusy?'title="Déjà un tournoi cette semaine"':''}>${state.activeTournament?.id===t.id?'En cours':t.status==='Champion'?'Champion':/Éliminé|Terminé/.test(t.status||'')?'Terminé':weekBusy?'Déjà un tournoi cette semaine':p.injury?'Blessé':travelCostTo(t)>p.money?'Déplacement trop cher':p.energy<20?'Énergie min. 20 %':`${btnIcon('register')}S'inscrire`}</button></div>`).join('')||'<p class="muted">Aucun tournoi pour ce filtre.</p>'}</div></section>${state.activeTournament?bracketPanel():''}</div>${defendPanel()}<section class="panel compact prep-mini"><div class="section-title"><h3>Préparation</h3><span class="tag ${prepUsed?'':'green'}">${prepUsed?'FAIT':'1×'}</span></div><div class="prep-grid mini"><button class="prep-card" data-prep="rest" ${prepUsed?'disabled':''}><b>Repos</b><span>+16 % énergie · −12 fatigue · ${stressChange(p.stress,stressAfterRest(p,3))}</span></button><button class="prep-card" data-prep="training" ${prepUsed||p.injury?'disabled':''}><b>Entraînement</b><span>${label(prepSkill(p))} +0,35 · −6 % énergie</span>${p.injury&&!prepUsed?'<span class="train-lock">Impossible : vous êtes blessé</span>':''}</button><div class="prep-card prep-strategy"><select id="prepStrategy" aria-label="Stratégie de préparation" ${prepUsed?'disabled':''}><option value="auto">Adapter au profil adverse</option><option value="balanced">Équilibré</option><option value="aggressive">Attaquer tôt</option><option value="defensive">Faire jouer</option><option value="variation">Varier le jeu</option><option value="backhand">Cibler le revers</option></select><button class="small-btn" data-prep="strategy" ${prepUsed?'disabled':''}>Préparer le plan</button></div></div>${prepUsed?`<p class="prep-confirm">${esc(state.preMatchPrep.label)}</p>`:''}</section>`; }
 else if(view==='match') html=match?matchPanel():(tournamentAwaitingNextMatch()?tournamentPanel():`<section class="panel empty compact-empty"><div class="empty-icon">${ico('ball','empty-svg')}</div><h2>Aucun match en cours</h2><p>Inscrivez-vous à un tournoi pour lancer votre prochain match.</p><button class="primary" data-view="tournaments">Voir le calendrier</button></section>`);
 else if(view==='player') html=`<div class="fiche-haut"><section class="carte-or"><div class="or-haut"><div><b>${niveau(p.attrs)}</b><small>NIVEAU</small></div><div class="or-visage" aria-hidden="true">${visage(humeur(p),apparence().joueur)}</div><div><span class="or-drapeau" aria-hidden="true">${drapeau(p.country)}</span><small>${p.age} ans</small></div></div><div class="or-nom"><h1>${esc(playerName(p))}</h1><p>${esc(p.country)} · ${esc(STYLE_LABELS[p.style]||p.style)}</p><p>${esc(p.hand)} · Revers à ${esc(String(p.backhandType||'').toLowerCase())}</p></div><div class="profile-numbers"><b>#${p.ranking}<small>Classement</small></b><b>#${p.bestRanking}<small>Record</small></b><b>${p.stats.titles}<small>Titres</small>${titresEquipe(p)}</b></div></section><section class="panel qualites"><div class="section-title"><h3>Mes qualités</h3><span class="tag green">${p.xp||0} XP</span></div>${dessinQualites([['serve','Service'],['forehand','Coup droit'],['endurance','Endurance'],['mental','Mental'],['tactics','Tactique'],['backhand','Revers']].filter(([k])=>k in p.attrs).map(([k,n])=>[n,p.attrs[k]+(staffBonus(p)[k]||0)]))}<button type="button" class="primary full" data-vers="ameliorer">Améliorer une qualité</button><p class="fine">XP gagnés : ${p.xpEarned||0} · dépensés : ${p.xpSpent||0}</p></section></div><section class="panel" id="ameliorer"><div class="section-title"><h3>Améliorer mes qualités</h3><span class="muted">+1 niveau par achat</span></div><p class="fine">${rules.minor?'Les qualités marquées « petit effet » comptent peu en match. Dépensez plutôt vos XP sur les autres.':'Les qualités marquées « sans effet en match » n’influencent pas encore vos résultats. Dépensez plutôt vos XP sur les autres.'}</p><div class="attributes">${Object.entries(p.attrs).map(([k,v])=>{const cost=skillUpgradeCost(v);return `<div class="attribute upgrade-attribute"><span>${label(k)}${!NO_MATCH_EFFECT.includes(k)?'':rules.minor?'<small class="no-effect">petit effet</small>':'<small class="no-effect">sans effet en match</small>'}</span><div class="meter"><i style="width:${Math.min(100,v+(staffBonus(p)[k]||0))}%"></i></div><b>${Math.round(v)}${staffBonus(p)[k]?` +${staffBonus(p)[k]}`:''}</b><button class="small-btn" data-upgrade="${esc(k)}" ${v>=100||(p.xp||0)<cost?'disabled':''}>+1 · ${cost} XP</button></div>`;}).join('')}</div></section><section class="panel"><h3>Forme et historique WTT</h3><p>Forme ${Math.round(p.form)}/100 · Fatigue accumulée ${Math.round(p.fatigueLoad||0)}/100</p><p class="fine">${FATIGUE_NOTE}</p>${p.injury?`<p class="tag">${esc(p.injury.type)} · ${daysLabel(p.injury.days)} restant${p.injury.days>1?'s':''}</p>`:'<p class="muted">Aucune blessure active.</p>'}<div class="history-line"><b>#${p.ranking}</b><span>Dernière position simulée<small>${p.rankingHistory?.length||0} relevés hebdomadaires enregistrés</small></span></div></section>`;
 else if(view==='training') {
  const attrs=[['serve','Service'],['forehand','Coup droit'],['backhand','Revers'],['speed','Physique'],['tactics','Tactique'],['mental','Mental']];
  const injured=!!p.injury;
  const trainKey=`${state.season}-${state.week}`;
  const alreadyTrained=!!(state.weeklyTrainingKey===trainKey);
  const lockReason=(cost,needEnergy=true)=>{
    if(injured) return `Blessé — ${daysLabel(p.injury.days)} restant${p.injury.days>1?'s':''}`;
    if(alreadyTrained) return 'Déjà entraîné cette semaine';
    if(p.money<cost) return 'Pas assez d’argent';
    if(needEnergy && p.energy<25) return 'Trop fatigué (énergie < 25 %)';
    return '';
  };
  const gainLabel=attr=>`+${String(trainingGain(attr,p.attrs[attr])).replace('.',',')} niveau`;
  const carte=(attrsBtn,nom,image,gain,prix,note,why)=>`<button type="button" class="train-option t-${image}" ${attrsBtn} ${why?'disabled':''} title="${esc(why||nom)}"><span class="train-image">${dessin(image)}</span><span class="train-name">${esc(nom)}</span><span class="train-meta"><span class="train-gain">${esc(gain)}</span><span class="train-sep"> · </span><span class="train-note">${note}</span><span class="train-sep"> · </span><span class="train-cost">${prix?money(prix):'Gratuit'}</span></span>${why?`<span class="train-lock">${esc(why)}</span>`:''}</button>`;
  const seance=(attr,cost,nom,gain,note)=>carte(`data-training="${attr}" data-cost="${cost}"`,nom,attr,gain,cost,note,lockReason(cost,attr!=='recovery')||(attr==='recovery'&&careUsed()?'Déjà fait cette semaine':''));
  const restWhy=restBlocked(p)?'Énergie déjà maximale':'';
  const repos=(jours,nom,gain,fatigue,stress)=>carte(jours,nom,'repos',gain,0,`−${fatigue} fatigue · <span>${stressChange(p.stress,stressAfterRest(p,stress))}</span>`,restWhy);
  html=`<header class="page-head lean"><h1>Entraînement</h1></header>
<section class="panel energie-barre"><div><span>⚡ Énergie</span><b>${Math.round(p.energy)} %</b></div><div class="meter" aria-hidden="true"><i style="width:${Math.round(p.energy)}%"></i></div></section>
<section class="train-actions"><div class="train-row">${seance('forehand',450,'Coup droit',gainLabel('forehand'),'−12% énergie')}${seance('serve',450,'Service',gainLabel('serve'),'−12% énergie')}${seance('speed',500,'Vitesse',gainLabel('speed'),'−14% énergie')}${repos('data-rest="1"','Repos · 1 jour','+16% énergie',12,9)}${seance('recovery',250,'Soins','+28% énergie','sans fatigue')}${repos('data-rest="3"','Repos · 3 jours','+36% énergie',39,27)}</div></section>
<button class="secondary plan-lien" data-view="tournaments">Préparer le plan du match</button>
<details class="accueil-plus"><summary>Mes qualités et ma forme</summary><div class="status-trio"><div class="status-card cyan"><small>Énergie</small><b>${Math.round(p.energy)}%</b></div><div class="status-card magenta"><small>Fatigue</small><b>${Math.round(p.fatigueLoad||0)}%</b></div><div class="status-card gold"><small>XP</small><b>${p.xp||0}</b></div></div>
<section class="panel"><div class="attr-grid">${attrs.map(([k,n])=>`<div class="attr-card"><span>${n}</span><b>${Math.round(p.attrs[k]||0)}</b><div class="meter"><i style="width:${Math.min(100,p.attrs[k]||0)}%"></i></div></div>`).join('')}</div></section>
<section class="panel"><h3>Récupération & déplacements</h3><p>Vous êtes ici : <b>${esc(state.travel?.lastCountry||p.country)}</b>. Semaines à l’étranger : <b>${esc(state.travel?.consecutiveWeeksAway||0)}</b>.</p><p class="rest-note">Chaque jour qui passe rend en plus ${(3.2+(p.attrs.recovery||40)/38).toFixed(1).replace('.',',')} % d’énergie.</p><p class="fatigue-note">${FATIGUE_NOTE}</p></section></details>`;
 }
 else if(view==='ranking') html=`<header class="page-head lean"><h1>Classement</h1></header>${rankingBody()}`;
 else if(view==='finance') { navigate('team'); return; }
 else if(view==='stats') html=shell('Statistiques','Le bilan de vos performances, match après match.',`<section class="grid three">${[['Matchs',p.stats.played],['Victoires',p.stats.wins],['Défaites',p.stats.losses],['% victoires',p.stats.played?Math.round(p.stats.wins/p.stats.played*100)+'%':'—'],['Titres',`${p.stats.titles}${titresEquipe(p)}`],['Série actuelle',p.stats.streak]].map(x=>`<div class="panel metric"><small>${x[0]}</small><b>${x[1]}</b></div>`).join('')}</section><section class="panel"><h3>Résultats par surface</h3>${Object.entries(p.stats.bySurface).map(([k,v])=>`<div class="staff-row"><span>${label(k)}</span><b>${v.w} V · ${v.l} D</b></div>`).join('')}</section><section class="panel"><h3>Historique</h3>${longList('matches',p.history,h=>`<div class="history-line"><b class="${h.win?'win':'loss'}">${h.win?'V':'D'}</b><span>${esc(h.opponent)}<small>${h.season?`S${esc(h.season)} · `:''}${esc(h.tournament)} · ${esc(h.roundLabel||roundLabel(h.round||0))} · <em class="score-entier">${esc(h.score).replace(/[^, ]+/g,'<i>$&</i>')}</em> <em class="entier">· +${esc(h.points)} pts</em> <em class="entier">· ${money(h.prize)}</em></small>${reportHtml(h)&&`<details class="history-report"><summary>Bilan du match</summary>${reportHtml(h)}</details>`}</span></div>`)||'<p class="muted">Aucun match.</p>'}</section>`);
 else if(view==='race') { const ranked=raceLeaderboard(p,state.opponents,state.season); const own=ranked.findIndex(x=>x.player)+1; const qualified=ranked.slice(0,8); html=shell('Race WTT','La course annuelle vers les WTT Finals.',`<section class="grid three"><div class="panel metric"><small>VOTRE RACE</small><b>#${own}</b><small>Saison ${state.season}</small></div><div class="panel metric"><small>POINTS RACE</small><b>${ranked[own-1]?.points||0}</b><small>Points gagnés cette saison</small></div><div class="panel metric"><small>QUALIFICATION</small><b>${own<=8?'Dans le Top 8':'Hors Top 8'}</b><small>Huit places disponibles</small></div></section><section class="panel"><h3>Les 8 qualifiés potentiels</h3>${qualified.map((r,i)=>`<div class="rank-line ${r.player?'you':''}"><b>${i+1}</b><span>${esc(r.name)}${r.player?'<small>VOUS</small>':''}</span><strong>${r.points} pts</strong></div>`).join('')}</section><section class="panel race-full"><h3>Classement complet de la Race · ${ranked.length} joueurs</h3><button type="button" class="secondary full find-me" data-find-me>Me retrouver · #${own}</button>${raceRows(ranked,own)}</section>`); }
 else if(view==='news') { const pressRep=Math.round(p.pressReputation??50); const lastPress=(state.pressHistory||p.pressHistory||[])[0]; const pressTone=pressRep>=75?'Très bonne presse':pressRep>=55?'Presse favorable':pressRep>=40?'Image neutre':'Presse critique'; html=shell('Actualités & médias','La vie du circuit et votre relation avec le public.',`<section class="grid two"><div class="panel metric"><small>POPULARITÉ</small><b>${Math.round(p.popularity||50)}/100</b><div class="meter"><i style="width:${Math.min(100,p.popularity||50)}%"></i></div></div><div class="panel metric"><small>IMAGE PUBLIQUE</small><b>${pressTone} · ${pressRep}/100</b><small>${lastPress?`Dernière déclaration : ${esc(lastPress.answer||lastPress.text||'Interview')}`:'Aucune déclaration récente — vos interviews apparaissent ici.'}</small></div></section><section class="panel"><h3>Interview express · 1 tap</h3><div class="quick-actions press-taps"><button class="primary" data-press-tap="humble" ${pressUsed()?'disabled title="Une seule interview par semaine"':''}><span class="train-name">Humble</span>${pressEffect('humble')}</button><button class="secondary" data-press-tap="ambitious" ${pressUsed()?'disabled title="Une seule interview par semaine"':''}><span class="train-name">Ambitieux</span>${pressEffect('ambitious')}</button><button class="secondary" data-press-tap="rival" ${pressUsed()?'disabled title="Une seule interview par semaine"':''}><span class="train-name">Revanche</span>${pressEffect('rival')}</button></div><p class="muted">La popularité augmente les offres de sponsors. L’image publique est affichée à titre indicatif. Au-dessus de 20, le stress vous fait perdre des points en match.</p></section><section class="panel"><h3>Journal du circuit</h3>${(state.events||[]).filter(e=>!/^Journée de préparation :/.test(e.text)).slice(0,15).map(e=>`<div class="history-line"><b>•</b><span>${esc(e.text)}<small>${esc(e.date)}</small></span></div>`).join('')||'<p class="muted">Les nouvelles du circuit apparaîtront ici au fil de la saison.</p>'}</section><section class="panel"><h3>Vos déclarations précédentes</h3>${pressHistoryRows()}</section>`); }
 else if(view==='honors') { const wins=p.stats.wins||0, played=p.stats.played||0; const records=[['Victoires en carrière',wins],['Titres remportés',`${p.stats.titles||0}${titresEquipe(p)}`],['Meilleur classement',`#${p.bestRanking||p.ranking}`],['Meilleure série',p.stats.bestStreak||0],['Matchs disputés',played],['Finales',p.stats.finals||0]]; const levels=[...new Set(TOURNAMENTS.map(t=>t.level).filter(Boolean))]; const trophies=(p.trophyHistory||[]).filter(Boolean),niveauDe=h=>h.level||TOURNAMENTS.find(t=>t.name===h.tournament)?.level||'Tournoi'; html=shell('Palmarès','',`${album(levels,trophies.map(h=>({...h,niveau:niveauDe(h)})),esc)}${trophies.length?`<section class="panel"><h3>Mes titres</h3>${[...trophies].reverse().map(h=>`<div class="history-line"><span><b>${esc(h.tournament)}</b><small>Saison ${esc(h.season||'—')}${h.surface?` · ${label(h.surface)}`:''}</small>${h.opponent||h.score?`<small>Finale contre ${esc(h.opponent||'—')} · ${esc(h.score||'')}</small>`:''}</span></div>`).join('')}</section>`:''}<section class="grid three">${records.map(x=>`<div class="panel metric"><small>${x[0]}</small><b>${x[1]}</b></div>`).join('')}</section><section class="panel"><h3>Grands joueurs du circuit</h3>${legendsHtml(state,{esc})}</section><section class="panel"><h3>Records personnels</h3>${recordRows()}<div class="staff-row"><span>Pourcentage de victoires</span><b>${played?Math.round(wins/played*100):0}%</b></div><div class="staff-row"><span>Victoires sur dur</span><b>${p.stats.bySurface?.hard?.w||0}</b></div><div class="staff-row"><span>Victoires sur terre battue</span><b>${p.stats.bySurface?.clay?.w||0}</b></div><div class="staff-row"><span>Victoires sur gazon</span><b>${p.stats.bySurface?.grass?.w||0}</b></div><div class="staff-row"><span>Victoires en indoor</span><b>${p.stats.bySurface?.indoor?.w||0}</b></div></section><section class="panel"><h3>Archives de carrière</h3>${(state.seasonArchive||[]).map(a=>`<div class="staff-row"><span>Saison ${esc(a.season)}<small>Rang #${esc(a.ranking)} · ${esc(a.wins)}-${esc(a.losses)}</small></span><b>${esc(a.titles)} titre${a.titles>1?'s':''}</b></div><details class="history-report"><summary>Bilan de la saison ${esc(a.season)}</summary>${seasonReviewHtml(seasonReview(state,a.season),{esc,money,label})}</details>`).join('')||'<p class="muted">Les saisons terminées seront archivées ici.</p>'}</section>`); }
 else if(view==='rivalries') { const list=Object.entries(state.rivalries||{}).map(([id,r])=>({id,r,stats:headToHead(r)})).filter(x=>x.stats?.played).sort((a,b)=>Number(b.stats.official)-Number(a.stats.official)||b.stats.played-a.stats.played||a.r.name.localeCompare(b.r.name)); html=shell('Rivalités','',`<section class="panel rivalry-list">${list.length?longList('rivalries',list,({r,stats})=>`<div class="rivalry-row"><div><b>${esc(r.name)}</b><small>${stats.official?'Rival officiel':'Rencontres'} · ${stats.played} match${stats.played>1?'s':''}</small><small>Dernier match : ${esc(stats.last?.score||'—')} · ${label(stats.last?.surface||'')}</small><small>Série : ${esc(stats.streak)}</small></div><strong>${stats.wins} – ${stats.losses}</strong></div>`):'<p class="muted">Aucune rivalité pour le moment.</p>'}</section>`); }
 else if(view==='team') { const staff=p.staff||{}; const payroll=Object.values(staff).reduce((n,c)=>n+(c?.weeklyCost||0),0); const income=p.sponsorContract?.remainingWeeks>0?(p.sponsorContract.weekly||0)+agentBonus(p):0; const focusRoles=[['coach','Entraîneur'],['fitness','Préparateur physique'],['agent','Agent sportif']]; html=`<header class="page-head lean"><h1>Carrière & finances</h1></header><div class="finance-strip"><div><small>Solde</small><b>${money(p.money)}</b></div><div><small>Revenus / sem</small><b>${money(income)}</b></div><div><small>Dépenses / sem</small><b>${money(payroll)}</b></div></div>${sponsorPanel()}<section class="staff-compact">${focusRoles.map(([role,title])=>{const c=staff[role]&&typeof staff[role]==='object'?staff[role]:null;const cfg=STAFF_CATALOG[role];return `<article class="panel staff-mini"><h3>${title}</h3>${c?`<p><b>${esc(c.name)}</b> · ${esc(c.level)}<br>${c.suspended?'Suspendu, salaire impayé':'Sous contrat'} · encore ${esc(c.remainingWeeks)} sem. · ${money(c.weeklyCost)} / sem</p><button class="secondary" data-end-contract="${role}">Terminer</button>`:`<p>Poste à pourvoir</p><button class="${recrutOuvert.has(role)?'secondary':'primary'}" data-hire-toggle="${role}" aria-expanded="${recrutOuvert.has(role)}">${recrutOuvert.has(role)?'Fermer':'Recruter'}</button><div class="hire-inline" ${recrutOuvert.has(role)?'':'hidden'} data-hire="${role}">${formulaireContrat(role,'offer')}</div>`}</article>`;}).join('')}</section><section class="panel team-full"><details ${equipeOuverte?'open':''}><summary>Voir toute l’équipe (${Object.keys(STAFF_CATALOG).length} postes)</summary><div class="team-grid">${Object.entries(STAFF_CATALOG).map(([role,cfg])=>{const c=staff[role]&&typeof staff[role]==='object'?staff[role]:null;return `<article class="panel staff-card ${c?'staff-active':''}"><div class="staff-card-top"><span class="staff-icon">${ico(STAFF_ICON[role]||cfg.icon||'staff')}</span><span class="tag ${c?'green':''}">${c?(c.suspended?'SUSPENDU':'SOUS CONTRAT'):'POSTE À POURVOIR'}</span></div><h3>${cfg.title}</h3>${c?`<div class="staff-person"><div><b>${esc(c.name)}</b><small>${esc(c.level)} · ${esc(c.remainingWeeks)} sem.</small></div><b class="staff-salary">${money(c.weeklyCost)}<small>/ semaine</small></b></div><p class="staff-effect"><strong>${role==='agent'?'Offres sponsor +18 %':Object.entries(staffBonus({staff:{[role]:c}})).map(([k,v])=>`${label(k)} +${v}`).join(' · ')}</strong></p><button class="secondary" data-end-contract="${role}">Terminer le contrat</button>`:`${formulaireContrat(role,'full')}`}</article>`;}).join('')}</div></details></section><section class="panel"><h3>Journal financier</h3>${(state.financeLedger||[]).slice(0,8).map(x=>`<div class="staff-row"><span>${esc(x.type)} · ${esc(x.reason)}<small>S${esc(x.season)} · S${esc(x.week)}</small></span><b>${money(x.amount)}</b></div>`).join('')||'<p class="muted">Les opérations apparaîtront ici.</p>'}</section>${retirePanel(state)}${careerActionsPanel()}`; }
 else if(view==='legacy') { navigate('honors'); return; }
 else if(view==='travel') { navigate('training'); return; }
 else if(view==='objectives') { const goals=state.seasonObjectives?.goals||[]; const career=state.careerObjectives||[]; const trophies=p.trophyHistory||[]; html=shell('Objectifs','Des ambitions adaptées à votre progression.',`<section class="panel"><h3>Objectifs de saison ${state.season}</h3>${goals.map(g=>{const val=seasonObjectiveValue(p,g.id);const done=val>=g.target;return `<div class="staff-row"><span>${esc(g.label)}<small>Récompense : ${money(g.reward||0)}</small></span><b>${g.claimed?'✓ Récompensé':done?'Atteint':val+' / '+esc(g.target)}</b></div>`}).join('')}</section><section class="panel"><h3>Objectifs de carrière</h3>${career.map(g=>{const done=g.id==='top100'?bestRank(p)<=100:g.id==='top10'?bestRank(p)<=10:g.id==='challenger'?trophies.some(h=>/Contender|Challenger/i.test(h.level||h.tournament||'')):g.id==='slam'?trophies.some(h=>/Majeur|Grand Chelem/i.test(h.level||h.tournament||'')):false;return `<div class="staff-row"><span>${esc(g.label)}</span><b>${done?'✓ Accompli':'À accomplir'}</b></div>`}).join('')}</section>`); }
 else if(view==='boutique') html=pageBoutique({videos:videoPossible()?videosRestantes():0,demo:demoPub()});
 else if(view==='settings') { const s=state.settings||{}; html=shell('Options','Réglages de match et d’accessibilité.',`${carteAide()}<section class="panel legal-block"><h3>Préférences de match</h3><div class="feedback-settings"><button type="button" data-feedback-setting="sound" aria-pressed="${s.sound!==false}">Son ${s.sound===false?'coupé':'activé'}</button><button type="button" data-feedback-setting="haptics" aria-pressed="${s.haptics!==false}">Vibrations ${s.haptics===false?'coupées':'activées'}</button><button type="button" data-feedback-setting="coachTalk" aria-pressed="${s.coachTalk!==false}">Causerie ${s.coachTalk===false?'coupée':'activée'}</button><button type="button" data-feedback-setting="highlightsOnly" aria-pressed="${s.highlightsOnly!==false}">Moments forts ${s.highlightsOnly===false?'coupés':'activés'}</button></div><p class="muted">Sans la causerie, le match enchaîne automatiquement entre les sets. Moments forts accélère les points ordinaires.</p></section>${careerActionsPanel()}${savePanel()}<p class="setup-legal"><button type="button" class="linkish" data-view="legal">Mentions légales et confidentialité</button></p><p class="version-jeu">World Tennis Career · V${SAVE_VERSION}</p>`); }
 else if(view==='legal') { html=shell('Mentions légales','Informations légales, confidentialité et conditions.',legalBlocks()); }
 else html=shell('Historique','Archives de votre carrière.',`<section class="panel"><h3>Moments marquants</h3>${(state.careerMoments||[]).length?longList('moments',state.careerMoments,m=>`<div class="history-line career-moment"><span><b>${esc(m.title)}</b><small>${esc(m.context||'')}</small></span></div>`):'<p class="muted">Vos moments marquants apparaîtront ici.</p>'}</section><section class="panel"><h3>Historique des saisons</h3>${(state.seasonArchive||[]).map(a=>`<div class="staff-row"><span>Saison ${esc(a.season)}<small>Classement #${esc(a.ranking)} · ${esc(a.wins)}-${esc(a.losses)} · ${esc(a.titles)} titres</small></span><b>${money(a.money)}</b></div>`).join('')||'<p class="muted">Les saisons terminées seront archivées ici.</p>'}${(state.weeklyHistory||[]).length?`<h3>Historique hebdomadaire récent</h3>${(state.weeklyHistory||[]).slice(0,10).map(w=>`<div class="staff-row"><span>S${esc(w.season)} · S${esc(w.week)}<small>Rang #${esc(w.ranking)} · ${esc(w.points)} pts${w.event?' · Imprévu : '+esc(w.event):''}</small></span><b>${money(w.money)}</b></div>`).join('')}`:'<p class="muted">Pas encore d’historique hebdomadaire.</p>'}</section><section class="panel"><h3>Journal de carrière</h3><p class="muted">Saison ${state.season} · Semaine ${state.week}</p>${longList('events',state.events,e=>`<div class="history-line"><b>•</b><span>${esc(e.text)}<small>${esc(e.date)}</small></span></div>`)||'<p class="muted">Votre histoire reste à écrire.</p>'}</section>`);
 if(state.lastMatchCelebration&&view==='home'){const v=state.lastMatchCelebration;html=`<section class="match-celebration victory-toast" role="status">${ico(v.title===true?'trophy':'ball','celebrate-svg')}<div><b>${v.title===true?'TOURNOI GAGNÉ':'MATCH GAGNÉ'} · ${esc(v.tournament||'Match')}</b><p>${v.title===true?'Finale remportée contre':'Vous avez battu'} ${esc(v.opponent||'votre adversaire')} · <span class="score-entier">${esc(v.score||'')}</span></p></div><button id="dismissVictory" aria-label="Fermer la célébration">${ico('close','tool-svg')}</button></section>`+html;}
 if(match?.coachTalk) matchPaused=true;
 clearCoachTalkAuto();
 if(view==='match' && match?.coachTalk && state.settings?.coachTalk!==false){ // ailleurs, la causerie attend le retour au match
  coachTalkAutoTimer=setTimeout(()=>{if(match?.coachTalk) applyCoachTalk('skip');},3200);
 }
 document.body.classList.toggle('view-match',view==='match'&&!!match);mettreTenue();$('#content').innerHTML=sousOnglets(view)+html;hydrateIcons($('#content'));const courtSvg=$('#pointCourt svg');if(courtSvg)courtSvg.setAttribute('preserveAspectRatio',state.settings?.courtView==='2d'?'xMidYMid meet':courtPreserveRatio());if(courtSvg&&match&&state.settings?.courtView!=='2d')pointAnimationController.rest(courtSvg,buildPointSequence(match,match.lastPoint),{key:[currentOpponent?.id,match.surface,match.bestOf].join('|'),surface:match.surface,hands:[player().hand,currentOpponent?.hand]});
 document.body.classList.toggle('court-desktop',window.matchMedia('(min-width:821px)').matches);
 $('#dismissVictory')?.addEventListener('click',()=>{state.lastMatchCelebration=null;persist();renderView();});
 $('#content').querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>navigate(b.dataset.view));
 $('#content').querySelectorAll('[data-enter]').forEach(b=>b.onclick=()=>enterTournament(b.dataset.enter));$('#content').querySelectorAll('[data-prep]').forEach(b=>b.onclick=()=>applyPreMatchPrep(b.dataset.prep));
 $('#content').querySelectorAll('[data-training]').forEach(b=>b.onclick=()=>train(b.dataset.training,Number(b.dataset.cost)));
 $('#content').querySelectorAll('[data-sponsor-action]').forEach(b=>b.onclick=()=>negotiateSponsor(b.dataset.sponsorAction));
 $('#content').querySelectorAll('[data-press-tap]').forEach(b=>b.onclick=()=>pressAction(b.dataset.pressTap));
 $('#content').querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>upgradeSkill(b.dataset.upgrade));
 $('#quickTrain')?.addEventListener('click',()=>train('recovery',250));$('#advanceDay')?.addEventListener('click',advanceWeek);
 $('#startNextMatch')?.addEventListener('click',()=>{const r=startNextTournamentMatch();if(!r.ok&&r.reason==='no-tournament')navigate('tournaments');});
 $('#finishMatch')?.addEventListener('click',finishMatch);
 $('#strategy')?.addEventListener('change',e=>{if(match){match.strategy=e.target.value;persist();}});$('#content').querySelectorAll('[data-point-choice]').forEach(el=>el.addEventListener('change',()=>{if(match){match.detailed ||= {};match.detailed[el.dataset.pointChoice]=el.value;persist();}}));$('#content').querySelectorAll('[data-feedback-setting]').forEach(b=>b.onclick=()=>{state.settings ||= {sound:true,haptics:true};const k=b.dataset.feedbackSetting;state.settings[k]=!state.settings[k];persist();renderView();});
 $('#acceptInvitation')?.addEventListener('click',acceptInvitation);$('#declineInvitation')?.addEventListener('click',declineInvitation);
 $('#weekNext')?.addEventListener('click',advanceWeek);$('#content').querySelector('[data-retire]')?.addEventListener('click',retire);$('#content').querySelector('[data-unretire]')?.addEventListener('click',unretire);
 bindSaveActions();if(view==='settings')showStorageProtection();
 $('#content').querySelectorAll('[data-rest]').forEach(b=>b.onclick=()=>restDays(Number(b.dataset.rest))); $('#pressPositive')?.addEventListener('click',()=>pressAction('humble')); $('#pressConfident')?.addEventListener('click',()=>pressAction('ambitious'));$('#content').querySelectorAll('[data-sign-contract]').forEach(b=>b.onclick=()=>signStaffContract(b.dataset.signContract));$('#content').querySelectorAll('[data-end-contract]').forEach(b=>b.onclick=()=>endStaffContract(b.dataset.endContract));
 if(view==='match'&&match&&!match.finished&&!pointAnimating&&!matchPaused&&!match.coachTalk) scheduleAutoPoint(220);
 else if(view!=='match') clearAutoPoint();
 if(state?.pendingMatchContinue && !document.querySelector('.notice')) resumePendingMatchContinue();
}
document.addEventListener('click',e=>{if(e.target.id==='goTeam')navigate('team');const v=e.target.closest('[data-vers]');if(v)document.getElementById(v.dataset.vers)?.scrollIntoView?.({block:'start',behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});});
document.addEventListener('click',e=>{
 if(e.target.closest('#toggleSound')){state.settings||={};state.settings.sound=state.settings.sound===false;persist();const btn=$('#toggleSound');if(btn){const on=state.settings.sound!==false;btn.innerHTML=ico(on?'soundOn':'soundOff','tool-svg');btn.setAttribute('aria-label',on?'Couper le son':'Activer le son');}return;}
 if(e.target.closest('#toggleCam')){
  state.settings||={};state.settings.courtView=state.settings.courtView==='2d'?'3d':'2d';
  if(match)match.courtView=state.settings.courtView;
  const snap=pointAnimating?pointAnimationController.getSnapshot():null;
  const keepPaused=matchPaused;
  const keepFlash=pointResultFlash;
  const token=pointAnimationToken;
  persist();renderView();
  if(snap&&match?.lastPoint){
   const svg=$('#pointCourt svg');
   const perspective=state.settings.courtView!=='2d';
   const complete=()=>finishPointAnimation(token);
   pointAnimating=true;
   pointAnimationController.reattach(svg,{
    onFinish:complete,
    onHit:()=>playHitSound('racket'),
    onBounce:()=>playHitSound('bounce'),
    onResult:()=>{if(token!==pointAnimationToken||matchPaused)return;pointResultSound?.();pointResultFlash=flashLabelForPoint(match.lastPoint,match)||crowdReactionForPoint(match,match.lastPoint)||'';const wrap=$('.match-court-wrap');if(!wrap||!pointResultFlash)return;wrap.querySelectorAll('.point-flash:not(.flash-pause)').forEach(el=>el.remove());const div=document.createElement('div');div.className='point-flash flash-net '+(match.lastPoint?.winner===0?'flash-win':'flash-loss');div.innerHTML='<span class="flash-badge">'+esc(pointResultFlash)+'</span>';wrap.appendChild(div);},
    perspective,progress:snap.t,paused:keepPaused||snap.paused,speed:snap.speed,fatigue:snap.fatigue,surface:snap.surface
   });
   if(keepFlash){pointResultFlash=keepFlash;const wrap=$('.match-court-wrap');if(wrap&&!wrap.querySelector('.point-flash:not(.flash-pause)')){const div=document.createElement('div');div.className='point-flash flash-net '+(match.lastPoint?.winner===0?'flash-win':'flash-loss');div.innerHTML='<span class="flash-badge">'+esc(pointResultFlash)+'</span>';wrap.appendChild(div);}}
  }
  return;
 }
 const article=e.target.closest('[data-acheter],[data-porter],[data-video],[data-pack-exemple]');
 if(article){const a=article.dataset;
  if(a.video){videoRecompense(false);return;}
  if('packExemple' in a){alert('Exemple seulement : aucun paiement n’est branché.');return;}
  if(a.porter)porter(a.porter);
  else{const r=acheter(a.acheter);if(r==='pieces'){alert(`Il vous manque ${article.textContent.replace(/\D/g,'')-lireBoutique().pieces} pièces. Gagnez des matchs !`);return;}if(r==='stockage'){alert('Achat impossible : le navigateur refuse l’enregistrement. Aucune pièce n’est perdue.');return;}if(r==='ok')showToast('C’est à vous !');}
  const y=document.querySelector('main')?.scrollTop||0;renderView();const m=document.querySelector('main');if(m)m.scrollTop=y;return;}
 if(e.target.closest('#openAide')){ouvrirAide({guide:()=>tutorial.menu()});return;}
 if(e.target.closest('#toggleHighlights')){state.settings||={};state.settings.highlightsOnly=!state.settings.highlightsOnly;persist();const b=$('#toggleHighlights');if(b){const on=!!state.settings.highlightsOnly;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Moments forts':'Complet');b.textContent=on?'Moments forts':'Complet';}else renderView();return;}
 if(e.target.closest('[data-coach-plan]')&&match){
  e.stopPropagation();
  const plan=e.target.closest('[data-coach-plan]').dataset.coachPlan;
  const tactics=playPlanToTactics(plan);
  match.playPlan=plan; match.detailed=Object.assign(match.detailed||{},tactics); match.strategy=tactics.strategy||match.strategy;
  // V10.4: one tap chooses the plan and continues immediately.
  applyCoachTalk('skip');
  return;
 }
 if(e.target.closest('[data-coach]')){const choice=e.target.closest('[data-coach]').dataset.coach;applyCoachTalk(choice);return;}
 if(e.target.closest('#togglePause')){
  if(match?.coachTalk){matchPaused=true;clearAutoPoint();persist();return;}
  matchPaused=!matchPaused;const wrap=$('.match-court-wrap');if(matchPaused){clearAutoPoint();pointAnimationController.pause();if(wrap&&!wrap.querySelector('.flash-pause')){const div=document.createElement('div');div.className='point-flash flash-pause';div.innerHTML='<span class="flash-badge">PAUSE</span>';wrap.appendChild(div);}}else{wrap?.querySelectorAll('.flash-pause').forEach(el=>el.remove());if(pointAnimating)pointAnimationController.resume();else scheduleAutoPoint(80);}const btn=$('#togglePause');if(btn){btn.innerHTML=ico(matchPaused?'play':'pause','tool-svg');btn.setAttribute('aria-label',matchPaused?'Reprendre':'Pause');}persist();return;
 }
 if(e.target.closest('#cycleSpeed')){state.settings||={};const cur=[1,2,3].includes(Number(state.settings.matchSpeed))?Number(state.settings.matchSpeed):1;state.settings.matchSpeed=cur===1?2:cur===2?3:1;persist();const b=$('#cycleSpeed');if(b){b.innerHTML=btnIcon('speed')+'<span>×'+state.settings.matchSpeed+'</span>';b.setAttribute('aria-label','Vitesse ×'+state.settings.matchSpeed);}return;}
 const filt=e.target.closest('[data-filter]');
 const ep=e.target.closest('[data-epingle]'); if(ep){tournoiVu=ep.dataset.epingle;document.querySelectorAll('#content .tournament').forEach(r=>{r.hidden=r.querySelector('[data-enter]').dataset.enter!==tournoiVu;});const on=[...document.querySelectorAll('#content [data-epingle]')];on.forEach((b,i)=>{const o=b===ep;b.classList.toggle('on',o);b.setAttribute('aria-pressed',String(o));document.querySelectorAll('.carte-monde .fil')[i]?.classList.toggle('on',o);document.querySelectorAll('.carte-monde .point')[i]?.classList.toggle('on',o);});document.querySelector('#content .tournament:not([hidden])')?.scrollIntoView?.({block:'nearest',behavior:'smooth'});return;}
 if(filt){tournamentFilter=filt.dataset.filter;renderView();return;}
 const hire=e.target.closest('[data-hire-toggle]');
 if(hire){const box=document.querySelector(`[data-hire="${hire.dataset.hireToggle}"]`);if(box){const r=hire.dataset.hireToggle,ouvrir=box.hidden;box.hidden=!ouvrir;if(ouvrir)recrutOuvert.add(r);else recrutOuvert.delete(r);hire.textContent=ouvrir?'Fermer':'Recruter';hire.className=ouvrir?'secondary':'primary';hire.setAttribute('aria-expanded',String(ouvrir));}return;}
});
// Messages du jeu à la place des fenêtres système, affichés l'un après l'autre.
const notices=[];
/** Un imprévu de la semaine s'affiche juste après le message de semaine : les deux ensemble cacheraient le titre de la page. */
function showToast(message,ms=2600){const imprevu=/^Nouvelle semaine !/i.test(String(message))?/^IMPRÉVU : .*$/m.exec(message)?.[0]:'';if(imprevu)message=String(message).replace(imprevu+'\n','').replace('\n'+imprevu,'');document.querySelectorAll('.game-toast').forEach(el=>el.remove());const t=document.createElement('div');t.className='game-toast'+(/^(Nouvelle semaine !|IMPRÉVU)/i.test(String(message))?' semaine':'');t.setAttribute('role','status');t.textContent=String(message);document.body.append(t);setTimeout(()=>t.classList.add('on'),20);setTimeout(()=>{t.classList.remove('on');setTimeout(()=>{const libre=t.isConnected&&t.ownerDocument===document;t.remove();if(imprevu&&libre)showToast(imprevu,4200);},320);},ms);}
function showNotice(){if(document.querySelector('.notice')||!notices.length)return;const item=notices.shift();if(item.toast){showToast(item.message,item.toastMs||2600);item.onContinue?.();showNotice();return;}const d=document.createElement('div');d.className='notice'+(item.mood==='win'?' notice-win':item.mood==='loss'?' notice-loss':'');d.setAttribute('role','alertdialog');if(item.id==='pending-match-continue')d.setAttribute('data-pending-continue','1');if(item.id==='season-review')d.setAttribute('data-season-review','1');const box=document.createElement('div');if(item.mood==='win'){d.className+=' fete'+(item.title?' notice-title':'');box.className='result-card result-win';box.innerHTML=ecranVictoire(item,{esc,visage:visage('content',apparence().joueur)});item.report='';}else if(item.mood==='loss'){box.className='result-card '+(item.mood==='win'?'result-win':'result-loss');const badge=document.createElement('div');badge.className='result-badge';badge.textContent=item.title?'TOURNOI GAGNÉ':item.mood==='win'?'MATCH GAGNÉ':'MATCH PERDU';if(item.title)d.className+=' notice-title';box.append(badge);const p=document.createElement('p');p.className='result-body';p.textContent=item.message.replace(/^VICTOIRE !\n|^DÉFAITE\n/,'');box.append(p);}else{const p=document.createElement('p');p.textContent=item.message;box.append(p);}if(item.report)box.insertAdjacentHTML('beforeend',item.report);if(item.confirm){const actions=document.createElement('div');actions.className='notice-actions';const cancel=document.createElement('button'),ok=document.createElement('button');cancel.className='secondary';cancel.textContent='Annuler';ok.className='primary';ok.textContent='Confirmer';cancel.onclick=()=>{d.remove();item.resolve?.(false);showNotice();};ok.onclick=()=>{d.remove();item.resolve?.(true);item.onContinue?.();showNotice();};actions.append(cancel,ok);box.append(actions);d.append(box);document.body.append(d);ok.focus();}else{const ok=document.createElement('button');ok.className='primary full result-continue cyan-3d';ok.textContent=item.actionLabel||'Continuer';ok.onclick=()=>{d.remove();item.onContinue?.();showNotice();};box.append(ok);d.append(box);document.body.append(d);ok.focus({preventScroll:true});box.scrollTop=0;}}
function askConfirm(message){return new Promise(resolve=>{notices.push({message:String(message),confirm:true,resolve});showNotice();});}
function noticeWithContinue(message,onContinue){notices.push({message:String(message),onContinue});showNotice();}
window.alert=m=>{const text=String(m);/* Le bilan de saison reste lisible : le message de la semaine attend sa fermeture. */if(/^Nouvelle semaine !/i.test(text)&&document.querySelector('.notice[data-season-review]')){notices.push({toast:true,message:text});return;}/* Routine week/status lines become fading toasts — one fewer Continuer tap. */if(/^Nouvelle semaine !/i.test(text)||/^Semaine suivante/i.test(text)||text.length<90){showToast(text);return;}notices.push({message:text});showNotice();};
/** Tournoi en cours, entre deux matchs : où j'en suis, contre qui, et ce qui est en jeu. */
function tournamentPanel(){
 const at=state.activeTournament,t=currentTournament,p=player(),quali=at.qualMatchesLeft>0;
 // Lecture du tableau uniquement : aucun tirage au sort ici.
 const duel=quali?null:at.draw?.bracket?.find(m=>m.players.includes(p.id));
 const opp=duel&&state.opponents.find(o=>o.id===duel.players.find(id=>id!==p.id));
 const h2h=opp&&headToHead(state.rivalries?.[opp.id]);
 const lost=racePointsForFinish(t,{won:false,roundReached:quali?0:securedRound(at)}),title=displayEventPoints(t);
 const fact=(name,value)=>`<div><small>${name}</small><b>${value}</b></div>`;
 return `<header class="page-head lean"><h1>Tournoi en cours</h1></header>
<section class="panel tour-now"><div class="section-title"><h3>${esc(t.name)}</h3><span class="tag green">${quali?'Qualifications':roundName(at.round,at.drawSize||at.draw?.size)}</span></div>
<p class="muted">${esc(t.level||'')} · ${label(t.surface)}</p>
<div class="tour-opp"><small>PROCHAIN ADVERSAIRE</small>${opp?`<b>${esc(opp.name)} <span>#${esc(opp.ranking)}</span></b><small>${esc(STYLE_LABELS[opp.style]||opp.style||'')} · ${h2h?.played?`Face-à-face ${h2h.wins} – ${h2h.losses}`:'Première rencontre'}</small>`:'<b>Tiré au sort au début du match</b>'}</div>
<div class="tour-facts">${fact('Énergie',Math.round(p.energy)+'%')}${fact('Points assurés',lost)}${fact('Points du titre',title)}</div>
<p class="muted">Les points de classement sont ajoutés à la fin de votre tournoi.</p>
<div class="tour-actions"><button class="primary" id="startNextMatch">Match suivant</button><button class="secondary" data-view="home">Retour à l’accueil</button></div></section>${bracketPanel()}`;
}
/** Même nom de tour partout (tableau, match, historique, statuts), avec une majuscule en début d'étiquette. */
const roundName=(n,size)=>{const name=engineRoundLabel(n,size);return name[0].toUpperCase()+name.slice(1);};
function bracketPanel(){
 const at=state.activeTournament, list=at?.draw?.bracket;
 if(!list?.length)return '';
 const size=at.drawSize||at.draw.size, left=at.round||size, quali=at.qualMatchesLeft>0;
 const steps=[];for(let n=size;n>=2;n=Math.floor(nextRound(n)))steps.push(n);
 const name=state.tournaments.find(t=>t.id===at.id)?.name||'Tableau';
 const rank=id=>{const o=id===player().id?player():state.opponents.find(x=>x.id===id);return o?.ranking?`#${o.ranking}`:'';};
 const side=(m,k)=>`<p class="${m.winner?(m.winner===m.players[k]?'won':'out'):''}"><span>${esc(state.opponents.find(x=>x.id===m.players[k])?.name||m.names[k])}</span><small>${rank(m.players[k])}</small></p>`;
 let mine=list.find(m=>m.players.includes(player().id));
 if(!mine&&currentOpponent)mine={players:[player().id,currentOpponent.id],names:[`${player().firstName} ${player().lastName}`,currentOpponent.name],playerMatch:true};
 const path=steps.map(n=>{
  const label=roundName(n,size);
  const stateCls=quali?'':(n===left?'now':n>left?'done':'todo');
  const highlight=(!quali&&n===left)?' next-opp':'';
  return `<li class="path-step ${stateCls}${highlight}"><b>${label}</b>${(!quali&&n===left&&mine)?`<span>${esc(mine.names?.find((_,i)=>mine.players[i]!==player().id)||currentOpponent?.name||'Adversaire')}</span>`:at.bye&&n===size?'<span>Exempté</span>':''}</li>`;
 }).join('<li class="path-sep" aria-hidden="true">→</li>');
 return `<section class="panel bracket bracket-path"><header><b>${esc(name)}</b><span class="tag green">${quali?'Qualifications':roundName(left,size)}</span></header>
 <ol class="bracket-path-list" aria-label="Parcours jusqu'à la finale">${path}</ol>
 ${mine?`<div class="my-duel next-highlight"><span class="duel-tag">Prochain match</span>${side(mine,0)}<em>VS</em>${side(mine,1)}</div>`:''}
</section>`;
}
// Mémorise le classement de la semaine précédente pour afficher les mouvements.
function trackRanks(){const key=`${state.season}-${state.week}`,ranks=Object.fromEntries(rankings.map((r,i)=>[r.id,i+1]));if(state.rankNow&&state.rankNow.key!==key)state.rankPrev=state.rankNow.ranks;state.rankNow={key,ranks};}
/** Records relus dans l'historique ; une ligne absente veut dire que rien n'est encore enregistré. */
function recordRows(){
 const r=personalRecords(state),row=(name,value)=>`<div class="staff-row"><span>${name}</span><b>${value}</b></div>`;
 return [r.bestWin&&row(`Plus belle victoire<small>${esc(r.bestWin.tournament)}${r.bestWin.season?` · saison ${esc(r.bestWin.season)}`:''}</small>`,`${esc(r.bestWin.opponent)} #${esc(r.bestWin.opponentRanking)}`),
  row('Victoires contre le Top 10',r.topTen),r.wins&&row(`Plus de victoires en une saison<small>Saison ${esc(r.wins.season)}</small>`,r.wins.wins),r.titles&&row(`Plus de titres en une saison<small>Saison ${esc(r.titles.season)}</small>`,r.titles.titles),
  r.seasonEnd&&row(`Meilleure fin de saison<small>Saison ${esc(r.seasonEnd.season)}</small>`,`#${esc(r.seasonEnd.ranking)}`),r.prize&&row(`Plus gros gain en un match<small>${esc(r.prize.tournament)}</small>`,money(r.prize.prize))].filter(Boolean).join('');
}
const FATIGUE_NOTE='La fatigue accumulée ne change pas le résultat d’un match. Au-dessus de 78, elle peut provoquer une blessure.';
/** Carte « État du joueur » : les quatre données qui comptent en match, et un conseil. */
/** Les quatre jauges de l'accueil, en anneaux. */
function jauges(){return `<section class="status-gauges" aria-label="État du joueur">${playerStatus(player()).map(g=>`<div class="status-gauge ${g.tone}" data-gauge="${g.id}"><div class="anneau" style="--v:${g.value}"><b>${g.value}<i>${g.id==='energy'?'%':'/100'}</i></b></div><small>${g.name}</small><strong>${g.word}</strong></div>`).join('')}</section>`;}
function statusPanel(){
 const p=player();
 return `<section class="panel player-status"><div class="section-title"><h3>État du joueur</h3><button type="button" class="linkish" data-view="training">Se reposer</button></div>
<p class="status-advice">${statusAdvice(p)}</p>
<details><summary>Effet en match et évolution</summary><ul class="effets">${playerStatus(p).map(g=>`<li><b>${g.name}</b> : ${g.effect}</li>`).join('')}</ul><ul>
<li><b>Énergie</b> : baisse à chaque match, remonte avec le repos et les jours qui passent.</li>
<li><b>Stress</b> : +5 après une défaite, −3 après une victoire, +4 après un match de plus de 180 points, −9 par jour de repos. ${rules.mental?'Il revient aussi peu à peu vers 20 avec les jours qui passent.':'Il ne baisse pas tout seul. S’il est à 0, il repart de 20 au match ou au repos suivant.'}</li>
<li><b>Confiance</b> : monte avec les victoires, baisse avec les défaites${rules.mental?' et revient peu à peu vers 50':''}.</li>
<li><b>Forme</b> : varie avec vos résultats, vos séances et au fil des jours.</li>
<li><b>Fatigue accumulée</b> : ${Math.round(p.fatigueLoad||0)}/100. ${FATIGUE_NOTE}</li></ul></details></section>`;
}
/** Points gagnés il y a un an, qui vont disparaître au cours des quatre prochaines semaines. */
function defendPanel(){
 const p=player(),{list,total}=pointsToDefend(p,state.dayIndex);
 return `<section class="panel compact defend"><div class="section-title"><h3>Points à défendre</h3><span class="tag ${total?'gold':''}">${total} pts</span></div>
<div class="defend-weeks">${list.map((w,i)=>`<div class="${w.points?'due':''}"><small>${i?`${i*7+1}–${i*7+7} j`:'D’ici 7 j'}</small><b>${w.points}</b></div>`).join('')}</div>
<p class="muted">${total?`Gagnés il y a un an. Sans nouveau résultat, vous passeriez de ${p.points||0} à ${Math.max(0,(p.points||0)-total)} pts en quatre semaines.`:'Aucun point ne disparaît dans les quatre prochaines semaines.'}</p></section>`;
}
function exportReminderPanel(){
 if(!exportDue(player().id,absoluteWeek(state)))return '';
 return `<section class="panel compact export-reminder"><h3>Mettez votre carrière à l’abri</h3><p>Vos sauvegardes sont uniquement dans ce navigateur. S’il efface ses données, seul un fichier exporté permet de retrouver la carrière.</p><div class="export-actions"><button type="button" class="primary" data-export-now>Exporter</button><button type="button" class="secondary" data-export-later>Plus tard</button></div></section>`;
}
function lastExportText(){const w=exportNote(player().id,absoluteWeek(state)).exported;return w===null?'Aucun export connu sur cet appareil.':`Dernier export demandé : saison ${Math.floor(w/52)+1}, semaine ${w%52+1}.`;}
/** Export, import, nouvelle carrière et restauration : dans Carrière et dans Options. */
function careerActionsPanel(){return `<section class="panel save-career"><h3>Sauvegarde & Carrière</h3><div class="save-actions side-save"><button type="button" id="exportSaveDesktop">${btnIcon('export')}Exporter</button><label class="side-import">${btnIcon('import')}Importer<input type="file" id="importFileDesktop" accept="application/json,.json" hidden></label><button type="button" id="newSaveDesktop">${btnIcon('newCareer')}Nouvelle carrière</button><button type="button" data-restore-preimport title="Restaurer la carrière d’avant le dernier import">Restaurer avant-import</button></div></section>`;}
function savePanel(){return `<section class="panel legal-block"><h3>Protection de la carrière</h3><p id="lastExport">${lastExportText()}</p><button type="button" class="primary" data-export-now>Exporter la carrière</button><p id="storageState" role="status">Vérification du stockage…</p><button type="button" class="secondary" data-protect-storage hidden>Demander la protection</button><p class="muted">La protection demande au navigateur de ne pas effacer vos données de lui-même. Elle ne remplace pas un export.</p></section>`;}
/** Le navigateur n'est sollicité que si le joueur touche le bouton : aucune demande automatique. */
async function showStorageProtection(ask=false){
 const api=globalThis.navigator?.storage;let text='Ce navigateur ne propose pas de protection du stockage. Exportez régulièrement.',offer=false;
 try{
  if(api?.persisted&&api.persist){
   const on=await api.persisted()||(ask&&await api.persist());offer=!on;
   text=on?'Stockage protégé : le navigateur ne l’effacera pas de lui-même.':ask?'Le navigateur a refusé la protection. Exportez régulièrement.':'Stockage non protégé : le navigateur peut effacer la carrière s’il manque de place.';
  }
 }catch{offer=false;}
 const el=$('#storageState'),b=$('[data-protect-storage]');if(el)el.textContent=text;if(b)b.hidden=!offer;
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-export-now]'))exportSave();
 else if(e.target.closest('[data-export-later]')){writeExportNote(player().id,{later:absoluteWeek(state)});e.target.closest('.export-reminder')?.remove();}
 else if(e.target.closest('[data-protect-storage]'))showStorageProtection(true);
});
const pressEffect=kind=>{const e=PRESS_EFFECTS[kind];return `<span class="train-meta">${signed(e.popularity)} popularité · ${signed(e.image)} image · ${signed(e.stress)} stress</span>`;};
// Longues listes : les 20 premières lignes, puis la suite à la demande.
const LIST_STEP=20,longShown=new Map(),longLists=new Map();
const moreButton=(key,left)=>left>0?`<button type="button" class="secondary full show-more" data-more="${key}">Afficher la suite · ${left}</button>`:'';
function longList(key,items,row){
 if(!items?.length)return '';
 const shown=longShown.get(key)||LIST_STEP;longLists.set(key,{items,row});
 return `<div class="long-list" data-long="${key}" tabindex="-1">${items.slice(0,shown).map(row).join('')}${moreButton(key,items.length-shown)}</div>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-more]');if(!b)return;
 const key=b.dataset.more,{items,row}=longLists.get(key),from=longShown.get(key)||LIST_STEP,to=from+LIST_STEP*2,box=b.closest('.long-list');
 longShown.set(key,to);b.remove();
 box.insertAdjacentHTML('beforeend',items.slice(from,to).map((x,i)=>row(x,from+i)).join('')+moreButton(key,items.length-to));
 (box.querySelector('[data-more]')||box).focus?.({preventScroll:true});
});
// Race : la tête, puis les joueurs autour de vous ; le reste à la demande.
let raceAll=false;
function raceRows(ranked,own){
 const near=i=>raceAll||i<20||Math.abs(i+1-own)<=5;let gap=false;
 const rows=ranked.map((r,i)=>{if(!near(i)){const first=!gap;gap=true;return first?'<p class="list-gap" aria-hidden="true">···</p>':'';}gap=false;
  return `<div class="rank-line ${r.player?'you':''}"><b>${i+1}</b><span>${esc(r.name)}${r.player?'<small>VOUS</small>':''}${i<8?'<small>QUALIFIÉ POTENTIEL</small>':''}</span><strong>${r.points} pts</strong></div>`;}).join('');
 return `<div id="raceList">${rows}</div><button type="button" class="secondary full" data-race-all>${raceAll?'Réduire la liste':`Voir les ${ranked.length} joueurs`}</button>`;
}
document.addEventListener('click',e=>{if(!e.target.closest('[data-race-all]'))return;raceAll=!raceAll;renderView();});
let rankFilter='me',rankSearch='';
/** Ramène à la ligne du joueur : classement (filtre et recherche remis à zéro) ou Race. */
function findMe(){
 if(view==='ranking'){rankFilter='me';rankSearch='';$('#rankSearch').value='';document.querySelectorAll('[data-rank]').forEach(x=>x.classList.toggle('on',x.dataset.rank==='me'));majClassement();}
 const row=$('#rankList .rk.you:not(.sur-podium)')||$('.podium-monde:not([hidden]) .moi')||$('.race-full .rank-line.you');if(!row)return;
 row.scrollIntoView?.({block:'center',behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 row.classList.remove('found');void row.offsetWidth;row.classList.add('found');
}
const moveOf=(id,rank)=>{const d=(state.rankPrev?.[id]??rank)-rank;return `<i class="${d>0?'up':d<0?'down':''}">${d>0?'▲'+d:d<0?'▼'+-d:'–'}</i>`;};
const RANK_FILTERS=[['top','Top 10'],['hundred','Top 100'],['me','Autour de moi'],['movers','En hausse'],['rivals','Mes adversaires'],['young','Espoirs ≤ 21 ans']];
/** Podium affiché seulement avec les listes qui partent du classement mondial, jamais pendant une recherche. */
const podiumVisible=()=>!rankSearch.trim()&&['top','hundred','me'].includes(rankFilter);
function majClassement(){$('#rankList').innerHTML=rankRows();const d=$('.podium-monde');if(d)d.hidden=!podiumVisible();}
function rankRows(){
 const all=rankings.map((r,i)=>({...r,rank:i+1})),mine=all.findIndex(r=>r.player),q=rankSearch.trim().toLowerCase();
 let list=q?all.filter(r=>r.name.toLowerCase().includes(q)).slice(0,30)
  :rankFilter==='top'?all.slice(0,10):rankFilter==='hundred'?all.slice(0,100)
  :rankFilter==='movers'?all.filter(r=>r.player||(state.rankPrev?.[r.id]??r.rank)>r.rank).sort((a,b)=>((state.rankPrev?.[b.id]??b.rank)-b.rank)-((state.rankPrev?.[a.id]??a.rank)-a.rank)).slice(0,20)
  :rankFilter==='rivals'?all.filter(r=>r.player||state.rivalries?.[r.id]?.meetings?.length)
  :rankFilter==='young'?(()=>{const ages=new Map(state.opponents.map(o=>[o.id,Number(o.age)]));return all.filter(r=>(r.player?player().age:ages.get(r.id))<=21).slice(0,100);})()
  :all.slice(Math.max(0,mine-6),mine+7);
 const max=Math.max(1,...list.map(r=>r.points));
 const row=(r,i)=>`<div class="rk ${r.player?'you':''} ${r.rank<=3?'podium p'+r.rank+(podiumVisible()?' sur-podium':''):''}" style="animation-delay:${Math.min(i,12)*25}ms"><b>${r.rank}</b>${moveOf(r.id,r.rank)}<span>${esc(r.name)}<u style="width:${r.points/max*100}%"></u></span><strong>${esc(r.points)}<small>pts</small></strong></div>`;
 return (rankFilter==='rivals'&&!q?longList('rivals',list,row):list.map(row).join(''))||'<p class="muted">Aucun joueur trouvé.</p>';
}
/** Les trois premiers, toujours visibles. La liste « Top » ne les répète pas à l'écran (voir la feuille de style). */
const TENUES_PODIUM=[{sh:'#ff5a7a',hd:'#ffd93b'},{sh:'#35d0ff',hd:'#fff'},{sh:'#ff9d3b',hd:'#c8f13a'}];
function podium(){
 const carte=i=>{const r=rankings[i];return r?`<div class="marche m${i+1} ${r.player?'moi':''}"><div aria-hidden="true">${visage('content',r.player?apparence().joueur:TENUES_PODIUM[i])}</div><p><b>${i+1}</b><span>${esc(r.name)}</span><small>${esc(r.points)} pts</small></p></div>`:'';};
 return `<section class="podium-monde" ${podiumVisible()?'':'hidden'} aria-label="Les trois premiers mondiaux">${[1,0,2].map(carte).join('')}</section>`;
}
function rankingBody(){
 const p=player(),i=rankings.findIndex(r=>r.player),above=rankings[i-1];
 const hist=rankingCurve(p);
 const lo=Math.min(...hist),span=Math.max(1,Math.max(...hist)-lo);
 const line=new Set(hist).size>1?`<svg viewBox="0 0 100 34" preserveAspectRatio="none" role="img" aria-label="Évolution de votre classement : de #${hist[0]} à #${hist.at(-1)}"><polyline points="${hist.map((r,k)=>`${k/(hist.length-1)*100},${2+(r-lo)/span*30}`).join(' ')}"/></svg><p class="curve-note"><span>Il y a ${hist.length-1} sem. · #${hist[0]}</span><span>Dernier relevé · #${hist.at(-1)}</span></p>`:'';
 const but=above?Math.max(0,Math.min(100,(p.points||0)/(above.points+1)*100)):100,onglet=([v,n])=>`<button data-rank="${v}" class="${rankFilter===v?'on':''}">${n}</button>`;
 return `<section class="rk-hero"><div class="rk-visage" aria-hidden="true">${visage(humeur(p),apparence().joueur)}</div><div class="rk-moi"><div><b>#${i+1}</b>${moveOf(p.id,i+1)}</div><p>${p.points||0} pts · record #${p.bestRanking||i+1}</p>${above?`<p class="rk-goal">Encore ${Math.max(1,above.points-(p.points||0)+1)} pts pour dépasser ${esc(above.name)}</p>`:'<p class="rk-goal">👑 Numéro 1 mondial</p>'}<div class="rk-barre" aria-hidden="true"><span style="width:${but}%"></span></div></div>${line}</section>
 <div class="rk-tabs">${RANK_FILTERS.slice(0,3).map(onglet).join('')}</div>
 <details class="plus-filtres" ${rankSearch||RANK_FILTERS.slice(3).some(([v])=>v===rankFilter)?'open':''}><summary>Chercher un joueur et autres filtres</summary><div class="rk-tabs">${RANK_FILTERS.slice(3).map(onglet).join('')}</div><input id="rankSearch" type="search" placeholder="Chercher un joueur" aria-label="Chercher un joueur" value="${esc(rankSearch)}"></details>
 ${podium()}<div id="rankList">${rankRows()}</div><button type="button" class="secondary full find-me" data-find-me>Me retrouver · #${i+1}</button>${defendPanel()}`;
}
document.addEventListener('click',e=>{if(e.target.closest('[data-find-me]'))findMe();});
document.addEventListener('click',e=>{const b=e.target.closest('[data-rank]');if(!b)return;rankFilter=b.dataset.rank;rankSearch='';$('#rankSearch').value='';document.querySelectorAll('[data-rank]').forEach(x=>x.classList.toggle('on',x===b));majClassement();});
document.addEventListener('input',e=>{if(e.target.id==='rankSearch'){rankSearch=e.target.value;majClassement();}});
function matchPanel(){const rivalryLine=preMatchRivalryLine(state.rivalries?.[currentOpponent?.id],match.pointNo);const intro=rivalryLine?`<div class="pre-match-rivalry">${esc(rivalryLine)}</div>`:'';const preparation=match.preparation||(match.strategy&&match.strategy!=='balanced'?{label:STRATEGY_LABELS[match.strategy]||match.strategy}:null);if(match&&!match.playPlan){match.playPlan=selectedPlayPlan(match);Object.assign(match.detailed||={},playPlanToTactics(match.playPlan));}return intro+renderMatchScreen({match,playerName:match.playerName,playerRanking:player().ranking,opponentName:match.opponentName,opponentRanking:currentOpponent.ranking,tournament:currentTournament?.name||'Match de préparation',surface:label(match.surface),round:roundLabel(state.activeTournament?.qualMatchesLeft>0?state.activeTournament.drawSize:state.activeTournament?.round||state.activeTournament?.drawSize||1),pointAnimating,scoreMatch:pointScoreSnapshot||match,preparation,settings:state.settings||{},paused:matchPaused,resultFlash:pointResultFlash});} 
/** Qualité travaillée par la préparation « Entraînement », selon le style. */
const prepSkill=p=>p.style==='server'?'serve':p.style==='counter'?'speed':p.style==='tactical'?'tactics':'forehand';
function applyPreMatchPrep(kind){
 const key=`${state.season}-${state.week}`;if(state.preMatchPrep?.key===key){alert('Vous avez déjà utilisé votre préparation cette semaine.');return;}
 const p=player();let labelText='';if(kind==='training'&&p.injury){alert(`Vous êtes blessé (${p.injury.type}). Reposez-vous encore ${daysLabel(p.injury.days)}.`);return;}
 if(kind==='rest'){state.nextMatchStrategy=null;p.energy=clamp(p.energy+16,0,100);p.fatigueLoad=clamp((p.fatigueLoad||0)-12,0,100);const before=p.stress;p.stress=clamp((p.stress||20)-3,0,100);labelText=`Repos : +16 énergie, −12 fatigue, ${stressChange(before,p.stress)}`;}
 else if(kind==='training'){state.nextMatchStrategy=null;const attr=prepSkill(p);p.attrs[attr]=clamp(p.attrs[attr]+.35,1,100);p.energy=clamp(p.energy-6,0,100);labelText=`Entraînement ciblé : ${label(attr)} +0,35`;}
 else if(kind==='strategy'){state.nextMatchStrategy=$('#prepStrategy')?.value||'auto';const stratLabels={balanced:'Équilibré',aggressive:'Attaquer tôt',defensive:'Faire jouer',variation:'Varier le jeu',backhand:'Cibler le revers',net:'Monter au filet'};if(state.nextMatchStrategy==='auto'){const previewOpp=currentOpponent||state.opponents?.[Math.min(20,(player().ranking||500)-1)]||null;const resolved=recommendedStrategy(previewOpp,currentTournament?.surface||'hard');labelText=`Adapter → ${stratLabels[resolved]||resolved}`;}else labelText=`Plan : ${stratLabels[state.nextMatchStrategy]||'Équilibré'}`;}
 else return;
 state.preMatchPrep={key,kind,label:labelText,strategy:kind==='strategy'?state.nextMatchStrategy:null};if(match&&!match.finished&&(match.pointNo||0)===0&&currentOpponent)prepareNewMatch(match,currentOpponent);state.events.unshift({date:todayLabel(),text:`Préparation : ${labelText}.`});persist();renderView();
}
function readPointTactics(){const plan=selectedPlayPlan(match);const fromPlan=playPlanToTactics(plan);const d=Object.assign({},fromPlan,match?.detailed||{},{playPlan:plan});// Prefer prepared match strategy over play-plan default 'balanced'.
const strategy=match?.strategy||match?.preparation?.strategy||d.strategy||'balanced';const rallyPlan=d.rallyPlan||(d.target==='net'?'net':d.target==='backhand'?'line':d.target==='forehand'?'drop':'cross');return {intent:d.intent||'balanced',target:d.target||'center',strategy,serveTarget:d.serveTarget||'body',returnPlan:d.returnPlan||'deep',rallyPlan,risk:d.risk||(d.intent==='defensive'?'safe':d.intent==='aggressive'?'aggressive':'normal'),playPlan:plan};}
let sharedAudioCtx=null;
function ensureAudio(){
 if(sharedAudioCtx) return sharedAudioCtx;
 try{
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
  sharedAudioCtx=new AC();
 }catch{return null;}
 return sharedAudioCtx;
}
function playTone(freq=340, dur=.14, type='sine', gainPeak=.04){
 const settings=state?.settings||{}; if(settings.sound===false) return;
 try{
  const ctx=ensureAudio(); if(!ctx) return;
  if(ctx.state==='suspended') ctx.resume?.();
  const o=ctx.createOscillator(), g=ctx.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(Math.max(60,freq*.7),ctx.currentTime+dur);
  g.gain.setValueAtTime(.0001,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(gainPeak,ctx.currentTime+.01);
  g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+dur);
  o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime+dur+.02);
 }catch(error){console.debug('Audio indisponible',error);}
}
function playFeedback(kind='point'){
 const settings=state?.settings||{sound:true,haptics:true};
 if(settings.sound){const freq=kind==='win'?740:kind==='loss'?190:kind==='ace'?880:kind==='unforced-error'?230:520;playTone(freq,.18,'sine',.045);}
 if(settings.haptics&&navigator.vibrate){try{navigator.vibrate(kind==='win'?[35,45,75]:kind==='loss'?45:kind==='ace'?30:18);}catch{}}
}
/** Numéro de match lisible, 0 sinon : une valeur abîmée ne bloque jamais la carrière. */
const matchNumber=v=>Number.isSafeInteger(v)&&v>0&&v<1e9?v:0;
/**
 * Un match déjà payé ne l'est jamais deux fois, même ancien, même si son drapeau a été perdu ou remis à zéro.
 * Les matchs sont numérotés dans l'ordre de la carrière : tout numéro jusqu'au dernier payé est clos.
 * Match sans numéro (version antérieure) : son identifiant, puis sa date de création, en tiennent lieu.
 */
function matchAlreadySettled(m){
 if(m.id&&state.settledMatchId===m.id)return true;
 if(matchNumber(m.no))return matchNumber(m.no)<=matchNumber(state.settledMatchNo);
 return Number(m.startedAt)>0&&Number(m.startedAt)<(Number(state.settledMatchStart)||0);
}
function markMatchSettled(m){
 m.resultSettled=true;state.settledMatchId=m.id||null;
 state.settledMatchNo=Math.max(matchNumber(state.settledMatchNo),matchNumber(m.no));
 state.settledMatchStart=Math.max(Number(state.settledMatchStart)||0,Number(m.startedAt)||0);
}
function prepareNewMatch(newMatch,opponent){
 newMatch.no=state.matchNo=Math.max(matchNumber(state.matchNo),matchNumber(state.settledMatchNo))+1;
 const key=`${state.season}-${state.week}`,prep=state.preMatchPrep;
 if(prep?.key!==key)return newMatch;
 if(prep.kind==='strategy'){
  const selected=prep.strategy==='auto'?recommendedStrategy(opponent,currentTournament?.surface||match?.surface||'hard'):(prep.strategy||'balanced');
  newMatch.strategy=selected;
  newMatch.preparation={strategy:selected,label:prep.strategy==='auto'?`Adapter → ${STRATEGY_LABELS[selected]||selected}`:`${STRATEGY_LABELS[selected]||selected} · ce tournoi`};
 } else newMatch.preparation={label:prep.label};
 return newMatch;
}
function enterTournament(id, options={}){if(retiredStop())return;
 state.lastMatchCelebration=null;
 if(state.pendingMatchContinue){ resumePendingMatchContinue(); return; }
 if(match?.finished&&!match.resultSettled){ settleFinishedMatchIfNeeded(); return; }
 if(match&&!match.finished){alert('Terminez le match en cours avant de vous inscrire.');return;}
 if(state.activeTournament?.id===id){alert('Ce tournoi est déjà en cours — poursuivez via Continuer après le résultat.');return;}
 if(tournamentWeekLocked()){alert('Vous avez déjà joué un tournoi cette semaine. Passez à la semaine suivante pour vous réinscrire.');return;}
 const t=state.tournaments.find(x=>x.id===id);if(!t)return;
 const raceBoard=raceLeaderboard(player(),state.opponents,state.season);
 const raceRank=raceBoard.findIndex(x=>x.player)+1;
 if(state.week!==t.week){alert('Ce tournoi n’est pas accessible cette semaine.');return;}
 if(options.invitation&&invitationCandidate()?.id!==id){alert('Cette invitation n’est pas valable pour ce tournoi.');return;}
 if(!options.invitation && (t.category==='finals'?raceRank>(t.maxRank??8):player().ranking>(t.maxRank??9999))){alert(t.category==='finals'?'Les WTT Finals sont réservés aux huit premiers de la Race WTT.':'Ce tournoi n’est pas accessible avec votre classement ou cette semaine.');return;}
 if(!options.invitation&&tooStrong(t,player().ranking)){alert(`Ce tournoi est fermé aux ${rules.entry[t.level]-1} premiers joueurs mondiaux.`);return;}
 if(t.status && t.status!=='À venir'){alert('Ce tournoi est déjà terminé pour vous cette saison.');return;}
 if(player().energy<20){alert('Votre énergie est trop basse. Récupérez avant de jouer.');return;}
 if(player().injury){alert(`Vous êtes blessé (${player().injury.type}). Reposez-vous encore ${daysLabel(player().injury.days)}.`);return;}
 const tripCost=travelCostTo(t); if(player().money<tripCost){alert(`Fonds insuffisants pour le déplacement (${money(tripCost)} requis).`);return;}
 if(state.activeTournament){confirmLeave('S’inscrire à un autre tournoi',()=>enterTournament(id,options));return;}
 const drawOpts=t.category==='finals'?{raceField:raceBoard.slice(0,8)}:{};
 const draw=createTournamentDraw(t,player(),state.opponents,t.category==='finals'?raceRank:(options.invitation?1:player().ranking),drawOpts);
 const fromCountry=state.travel?.lastCountry||player().country;
 const quals=t.category==='finals'?0:(options.invitation?0:(draw.entry==='Qualifications'?(/Futures/.test(t.level||'')?1:2):0));
 state.activeTournament={id:t.id,entry:options.invitation?'Wild card':draw.entry,drawSize:draw.size,round:draw.size,qualMatchesLeft:quals,...(rules.opponentFatigue?{qualsTotal:quals}:{}),roundsWon:0,roundReached:draw.size,draw,country:t.country||player().country,travelDistance:travelDistanceBetween(fromCountry,t.country||player().country)};
 // Tête de série d'un tableau de 48 ou 96 : le 1er tour se joue sans le joueur, qui entre au 2e.
 if(quals===0&&draw.byes?.includes(player().id)){const at=state.activeTournament;advanceBracket(at,true);at.bye=true;at.round=at.roundReached=nextRound(at.round);state.events.unshift({date:todayLabel(),text:`${t.name} : tête de série, vous êtes exempté de 1er tour.`});}
 state.lastTournamentWeek=state.week; state.lastTournamentSeason=state.season;
 applyTournamentTravel(t);
 if(options.invitation){state.invitationAvailable=false;state.invitationTournamentId=null;state.invitationUntilWeek=null;}
 currentTournament=t;
 const pool=draw.entry==='Qualifications'?draw.qualifyingPool:state.opponents;
 currentOpponent=draw.entry==='Qualifications'?chooseOpponent(pool):tournamentOpponent(state.activeTournament);
 match=prepareNewMatch(createMatch(player(),currentOpponent,t.surface,t.bestOf||3,{indoor:/indoor|salle/i.test(t.name||'')}),currentOpponent);if(match){match.opponentStyle=currentOpponent?.style;match.courtView=state.settings?.courtView||'3d';}state.nextMatchStrategy=null;
 persist();navigate('match');
}
/** Matchs déjà joués dans ce tournoi, qualifications comprises. */
function roundsPlayed(active){return active?(active.roundsWon||0)+Math.max(0,(active.qualsTotal||0)-(active.qualMatchesLeft||0)):0;}
function chooseOpponent(pool){if(rules.draw&&pool?.length)return pool[Math.floor(Math.random()*pool.length)];const candidates=(pool||[]).filter(o=>o.id!==player().id);const source=candidates.length?candidates:state.opponents;const ordered=balancedOpponentPool(player(),source,12);return ordered[Math.floor(Math.random()*ordered.length)]||state.opponents[state.opponents.length-1];}

function dismissFirstMatchGuide(){if(state&&!state.firstMatchGuidanceDismissed){state.firstMatchGuidanceDismissed=true;persist();}}
function playHitSound(kind='hit'){
 if(kind==='racket'){playTone(620,.07,'triangle',.07);playTone(190,.1,'sine',.06);return;}
 const freq=kind==='bounce'?220:kind==='cheer'?520:kind==='fault'?160:340;
 playTone(freq, kind==='cheer'?.4:.12, kind==='cheer'?'triangle':'sine', kind==='cheer'?.03:.04);
}
function clearAutoPoint(){if(matchAutoTimer){clearTimeout(matchAutoTimer);matchAutoTimer=0;}}
function scheduleAutoPoint(delay){
 clearAutoPoint();
 if(!match||match.finished||matchPaused||match.coachTalk||view!=='match'||pointAnimating) return;
 const speed=[1,2,3].includes(Number(state.settings?.matchSpeed))?Number(state.settings.matchSpeed):1;
 const wait=delay ?? Math.max(60,180/speed);
 matchAutoTimer=setTimeout(()=>{matchAutoTimer=0;nextPoint();},wait);
}
function afterPointSettled(){
 if(!match) return;
 if(match.finished){match.resultSettled=false;persist();completeMatch();return;}
 if(match.pendingSetAdjust){
  match.pendingSetAdjust=false;
  if(!match.finished && match.sets.length>1){
   if(state.settings?.coachTalk===false){
    persist(); renderView(); scheduleAutoPoint(100); return;
   }
   match.coachTalk={set:match.sets.length-1};
   matchPaused=true; clearAutoPoint(); persist(); renderView(); return;
  }
 }
 // Opponent stance shifts between points
 if(currentOpponent){ const tip=maybeOpponentStanceShift(match,currentOpponent); if(tip){ persist(); } }
 match.opponentStyle=currentOpponent?.style||match.opponentStyle;
 persist();
 renderView();
 scheduleAutoPoint();
}
function applyCoachTalk(choice){
 if(!match) return;
 clearCoachTalkAuto();
 match.coachTalk=null;
 if(choice==='calm'){match.setAttitude='solid';const m=Math.min(50,(match.momentum?.[0]||0)+8);match.momentum=[m,-m];}
 else if(choice==='press'){match.setAttitude='offensive';match.playPlan='servevolley';Object.assign(match.detailed||={},playPlanToTactics('servevolley'));match.momentum=[Math.min(50,(match.momentum?.[0]||0)+14),0];}
 else if(choice==='rally'){match.setAttitude='defense';match.playPlan='baseline';Object.assign(match.detailed||={},playPlanToTactics('baseline'));}
 matchPaused=false; persist(); renderView(); scheduleAutoPoint(120);
}
/** Fast-forward ordinary points in Moments forts mode until a highlight or set/match end. */
function skipOrdinaryPoints(){
 if(state.settings?.highlightsOnly===false||!match||match.finished) return false;
 const tactics=readPointTactics();
 let skipped=0;
 // V10.4: jump further between key points for livelier Moments forts.
 while(!match.finished && !match.pendingSetAdjust && !isHighlightSituation(match) && skipped<220){
  playPointResolved(player(),currentOpponent,match,tactics);
  skipped++;
 }
 return skipped>0;
}
function nextPoint(){
 if(!match||match.finished||pointAnimating||matchPaused||view!=='match')return;
 if(match.pendingSetAdjust) match.pendingSetAdjust=false;
 pointAnimationController.cancel();dismissFirstMatchGuide();
 // Moments forts: simulate ordinary points instantly, then animate only decisive ones.
 const skipped=skipOrdinaryPoints();
 if(match.finished){
  pointScoreSnapshot=null; pointResultFlash=''; pointAnimating=false;
  persist(); renderView(); afterPointSettled(); return;
 }
 if(match.pendingSetAdjust){
  pointScoreSnapshot=null; pointResultFlash=''; pointAnimating=false;
  persist(); afterPointSettled(); return;
 }
 if(state.settings?.highlightsOnly!==false && !isHighlightSituation(match)){
  // Safety: nothing to animate — settle and continue.
  if(skipped){ persist(); renderView(); }
  scheduleAutoPoint(20); return;
 }
 const token=++pointAnimationToken;
 // Freeze the PRE-point score for the whole animation (including game/set/match).
 pointScoreSnapshot=JSON.parse(JSON.stringify(match));
 pointAnimating=true;pointResultFlash='';match.opponentAlert='';
 playPointResolved(player(),currentOpponent,match,readPointTactics());
 const kind=match.lastPoint?.kind||'point';
 // Le son du résultat attend la fin du point : joué au départ, il en dévoilait l'issue.
 pointResultSound=()=>{pointResultSound=null;playFeedback(match.finished?(match.winner===0?'win':'loss'):kind);
 playHitSound(kind==='double-fault'||kind==='unforced-error'||kind==='forced-error'?'fault':kind==='ace'||kind==='ace-against'?'cheer':'hit');};
 persist();renderView();
 const court=$('#pointCourt'),svg=court?.querySelector('svg');
 const sequence=buildPointSequence(match,match.lastPoint);
 const complete=()=>finishPointAnimation(token);
 const speed=[1,2,3].includes(Number(state.settings?.matchSpeed))?Number(state.settings.matchSpeed):1;
 const sit=pointSituation(match); const tense=sit.highPressure?Math.min(3,speed+0.35):speed; const perspective=state.settings?.courtView!=='2d';
 const ok=pointAnimationController.start(svg,sequence,{onFinish:complete,onHit:()=>playHitSound('racket'),onBounce:()=>playHitSound('bounce'), onResult:()=>{if(token!==pointAnimationToken||matchPaused)return;pointResultSound?.();const label=flashLabelForPoint(match.lastPoint,match)||crowdReactionForPoint(match,match.lastPoint)||'';pointResultFlash=label;const wrap=$('.match-court-wrap');if(!wrap||!pointResultFlash)return;wrap.querySelectorAll('.point-flash:not(.flash-pause)').forEach(el=>el.remove());const div=document.createElement('div');div.className='point-flash flash-net '+(match.lastPoint?.winner===0?'flash-win':'flash-loss');div.innerHTML='<span class="flash-badge">'+esc(pointResultFlash)+'</span>';wrap.appendChild(div);},hands:[player().hand,currentOpponent?.hand],surface:match.surface,speed:tense,perspective,fatigue:match.fatigue||[100,100],winner:match.lastPoint?.winner??null,closeUp:wantsCloseUp(match.lastPoint,{highlightsOnly:state.settings?.highlightsOnly!==false})});
 if(!ok){pointResultSound?.();complete();}
}
function finishPointAnimation(token=pointAnimationToken){if(!pointAnimating||token!==pointAnimationToken)return;pointAnimationController.cancel();pointAnimating=false;if(match?.lastPoint&&(match.lastPoint.kind==='ace'||match.lastPoint.label==='BREAK !'||match.lastPoint.label==='SET !'||match.lastPoint.label==='MATCH !'||match.lastPoint.label==='JEU, SET ET MATCH !'||(match.pointStreak?.[0]||0)>=3))playHitSound('cheer');const speed=[1,2,3].includes(Number(state.settings?.matchSpeed))?Number(state.settings.matchSpeed):1;const hold=speed>=2?240:480;clearTimeout(pointFlashHoldTimer);pointFlashHoldTimer=setTimeout(()=>{if(token!==pointAnimationToken)return;pointResultFlash='';pointScoreSnapshot=null;document.querySelectorAll('.point-flash:not(.flash-pause)').forEach(el=>el.remove());afterPointSettled();},hold);}
function stopPointAnimation(){clearAutoPoint();clearTimeout(pointFlashHoldTimer);pointFlashHoldTimer=0;pointAnimationToken++;pointAnimationController.cancel();pointAnimating=false;pointResultFlash='';pointScoreSnapshot=null;}
async function finishMatch(){
 if(!match||match.finished)return;
 const wasPaused=matchPaused;
 matchPaused=true; clearAutoPoint(); pointAnimationController.pause?.();
 const ok=await askConfirm('Terminer immédiatement ce match ?');
 if(!ok){ matchPaused=wasPaused; if(!matchPaused){ if(pointAnimating) pointAnimationController.resume?.(); else scheduleAutoPoint(80);} persist(); renderView(); return; }
 if(!match||match.finished)return;
 stopPointAnimation(); matchPaused=false; dismissFirstMatchGuide();
 finishMatchSafely(player(),currentOpponent,match,readPointTactics());
 playFeedback(match.winner===0?'win':'loss');
 if(!match.finished){alert('Le match n’a pas pu être finalisé. Votre sauvegarde est conservée.');persist();return;}
 // Persist finished-but-unsettled so a crash/reload can still settle after update.
 match.resultSettled=false; persist();
 completeMatch();
}
/** Pourquoi le rang bouge ou non : points reçus en fin de tournoi, et écart jusqu'à la place suivante. */
function rankingProgressLines(earned,sameRank){
 const lines=[],i=rankings.findIndex(r=>r.player),above=rankings[i-1],mine=player().points||0;
 if(earned>0)lines.push(`Points : +${earned} (total ${mine})`);
 if(sameRank&&above)lines.push(`Encore ${Math.max(1,above.points-mine+1)} pts pour gagner une place`);
 return lines;
}
function completeMatch(){
 if(!match||!currentOpponent||!currentTournament) return;
 if(matchAlreadySettled(match)) match.resultSettled=true;
 if(match.resultSettled){ if(state.pendingMatchContinue) resumePendingMatchContinue(); return; }
 // Mark settling immediately to block double Finir / reload re-entry before persist.
 markMatchSettled(match);
 state.rivalries ||= {};
 state.financeLedger = Array.isArray(state.financeLedger) ? state.financeLedger : [];
 const active=state.activeTournament;
 const isQualMatch=!!(state.activeTournament?.qualMatchesLeft>0);
 const playedRound=state.activeTournament?.round || state.activeTournament?.drawSize || 32;
 const stateBefore=condition(player()); const previousRank=player().ranking||9999; const opponentRankBefore=currentOpponent.ranking||9999; const levelBonus=({ 'WTT Futures 15':0,'WTT Futures 25':3,'WTT Contender 50':6,'WTT Contender 75':8,'WTT Contender 100':10,'WTT 250':14,'WTT 500':18,'WTT 1000':22,'Majeur':25,'WTT Finals':24 })[currentTournament?.level] || 0; const r=applyMatchResult(player(),currentOpponent,match,{...currentTournament,points:0,dayIndex:state.dayIndex,roundReached:playedRound,qualifyingMatch:isQualMatch||state.activeTournament?.entry==='Qualifications',xpLevelBonus:levelBonus,xpRoundBonus:Math.max(0,Math.round((32/Math.max(1,playedRound))*2)),opponentRanking:currentOpponent.ranking});
 const matchScore=match.sets.map(s=>`${s.games[0]}-${s.games[1]}`).join(' '); const matchDate=player().history[0]?.date||new Date().toISOString(); player().history[0].season=state.season;player().history[0].week=state.week;player().history[0].opponentRanking=opponentRankBefore;player().history[0].round=isQualMatch?0:playedRound;player().history[0].roundLabel=isQualMatch?'Qualifications':roundLabel(playedRound,state.activeTournament?.drawSize||playedRound);player().history[0].firstSetLost=!!(match.sets[0]&&match.sets[0].games[0]<match.sets[0].games[1]); const rival=state.rivalries[currentOpponent.id] ||= {name:currentOpponent.name,played:0,wins:0,losses:0,meetings:[]}; rival.meetings.unshift({date:matchDate,season:state.season,week:state.week,tournament:currentTournament.name,win:r.win,score:matchScore,surface:match.surface}); rival.wins=rival.meetings.filter(m=>m.win).length;rival.losses=rival.meetings.length-rival.wins;rival.played=rival.meetings.length; state.financeLedger ||= []; state.financeLedger.unshift({season:state.season,week:state.week,type:'Prime de match',amount:r.prize,reason:currentTournament.name}); currentOpponent.matchesThisWeek=(currentOpponent.matchesThisWeek||0)+1;
 const profile=opponentProfile(currentOpponent);
 player().history[0].opponentStyle=profile.description;
 if(r.win){state.lastMatchCelebration={opponent:currentOpponent.name,tournament:currentTournament?.name||'Match amical',score:match.sets.map(s=>`${s.games[0]}-${s.games[1]}`).join(' '),season:state.season,week:state.week};}
 let message=''; let titleCreated=null; let tournamentPts=0; let objectiveBonusLine='';
 const teamEvent=currentTournament.category==='team';if(teamEvent)player().history[0].category='team';
 if(!teamEvent && active && !active.qualMatchesLeft && active.round===2){player().stats.finals=(player().stats.finals||0)+1;}
 if(active && active.qualMatchesLeft>0){
   if(!r.win){active.qualMatchesLeft=0;active.roundReached=0;const run=finishTournamentRun(false,0);tournamentPts=run?.points||0;message='Élimination en qualifications.';}
   else {active.qualMatchesLeft--;if(active.qualMatchesLeft===0){active.entry='Qualifications réussies';active.round=active.drawSize;active.roundReached=active.drawSize;const first=active.draw.bracket[0];first.players[0]=player().id;first.names[0]=`${player().firstName} ${player().lastName}`;first.playerMatch=true;message='Qualifications réussies : entrée dans le tableau principal.';}else message='Une victoire supplémentaire est nécessaire pour se qualifier.';}
 } else if(active){
   if(r.win){active.roundsWon++;advanceBracket(active,true);active.round=nextRound(active.round);active.roundReached=active.round; if(active.round<=1){titleCreated=finishTournamentRun(true,1,{opponent:currentOpponent.name,score:matchScore,surface:match.surface});tournamentPts=titleCreated?.points||currentTournament?.points||0;message='Vous remportez le tournoi !';}else{message=`Qualification pour ${roundLabel(active.round)}.`;}}
   else {const run=finishTournamentRun(false,active.round);tournamentPts=run?.points||0;message=`Élimination en ${roundLabel(active.round)}.`;}
 }
 if(tournamentPts>0){r.points=tournamentPts;if(player().history[0])player().history[0].points=tournamentPts;}
 rankings=rankPlayers(player(),state.opponents,state.dayIndex);trackRanks();
 const wonTitle=!!titleCreated;if(wonTitle&&state.lastMatchCelebration)state.lastMatchCelebration.title=true;
 const newMoments=recordCompletedMatch(state,{win:r.win,opponent:currentOpponent.name,opponentRanking:opponentRankBefore,tournament:currentTournament.name,score:matchScore,surface:match.surface,round:isQualMatch?0:playedRound,category:currentTournament.category,firstSetLost:!!(match.sets[0]&&match.sets[0].games[0]<match.sets[0].games[1]),previousRank,nextRank:player().ranking});
 if(r.win&&!teamEvent){const season=player().seasonStats;if(opponentRankBefore<=100)season.top100Wins=(season.top100Wins||0)+1;if(opponentRankBefore<=20)season.top20Wins=(season.top20Wins||0)+1;}
 const claimedBefore=new Set((state.seasonObjectives?.goals||[]).filter(g=>g.claimed).map(g=>g.id));
 settleSeasonObjectives(state);
 const newlyClaimed=(state.seasonObjectives?.goals||[]).filter(g=>g.claimed&&!claimedBefore.has(g.id));
 if(newlyClaimed.length)objectiveBonusLine=newlyClaimed.map(g=>`+${money(g.reward)} (${g.label})`).join(' · ');
 player().stress=clamp((rules.mental?player().stress??20:player().stress||20)+(r.win?-3:5)+(match.pointNo>180?4:0),0,100);player().popularity=clamp((player().popularity||5)+(r.win?1.2:.2),0,100);state.lastPlayerMatchDay=state.dayIndex;
 const report=buildReport(match,stateBefore,condition(player()));if(report)player().history[0].report=report;keepRecentReports(player().history);
 state.events.unshift({date:todayLabel(),text:`${r.win?'Victoire':'Défaite'} contre ${currentOpponent.name} (${profile.description}) à ${currentTournament.name}. ${message} +${r.xp} XP.`});
 persist();
 const momentLine=titleCreated?.created?'Nouveau trophée : '+currentTournament.name+'.':newMoments[0]?.title?`Moment marquant : ${newMoments[0].title}.`:'';
 const nextRank=player().ranking||previousRank;
 const rankDelta=previousRank-nextRank;
 const rankLine=previousRank!==nextRank?`Classement : #${previousRank} → #${nextRank}${rankDelta>0?` (▲${rankDelta})`:rankDelta<0?` (▼${-rankDelta})`:''}`:`Classement : #${nextRank}`;
 const nextOpponentPreview=state.activeTournament&&r.win&&state.activeTournament.qualMatchesLeft===0?tournamentOpponent(state.activeTournament):null;
 const upcoming=nextOpponentPreview?`Prochain adversaire : ${nextOpponentPreview.name}`:'';
 const summaryParts=[r.win?'VICTOIRE !':'DÉFAITE',...(wonTitle?[`Vous remportez ${currentTournament.name}.`,...(estEquipe(currentTournament)?['Titre par équipes, compté à part de vos titres individuels.']:[])]:[]),`Score : ${matchScore}`,rankLine,...rankingProgressLines(tournamentPts,previousRank===nextRank),`Gains : ${money(r.prize)}`];
 const pieces=gagnerMatch({id:match.id,win:r.win,title:wonTitle});if(pieces)summaryParts.push(`Boutique : +${pieces} pièces`);
 if(objectiveBonusLine) summaryParts.push(objectiveBonusLine);
 if(momentLine) summaryParts.push(momentLine);
 if(upcoming) summaryParts.push(upcoming);
 state.pendingMatchContinue={
  summary:summaryParts.join('\n'),
  win:!!r.win,
  title:wonTitle,
  mood:r.win?'win':'loss',
  tournamentId:currentTournament?.id||null,
  score:matchScore,
  rankBefore:previousRank,
  rankAfter:nextRank,
  prize:r.prize,
  points:r.points,
  xp:r.xp
 };
 persist();
 refresh(); // may attempt resume; single-flight guard keeps one modal
 resumePendingMatchContinue();
}
function tournamentOpponent(active){
 const m=active.draw.bracket.find(x=>x.players.includes(player().id));
 if(m){const id=m.players.find(x=>x!==player().id);return state.opponents.find(o=>o.id===id)||chooseOpponent(state.opponents);}
 return chooseOpponent(state.opponents);
}
function advanceBracket(active,playerWon){
 const draw=active.draw;const playerId=player().id;const current=draw.bracket;const winners=[];
 for(const m of current){
   if(m.players.includes(playerId)){const otherId=m.players.find(id=>id!==playerId);m.winner=playerWon?playerId:otherId;winners.push(m.winner);}
   else {const a=state.opponents.find(o=>o.id===m.players[0]),b=state.opponents.find(o=>o.id===m.players[1]);m.winner=Math.random()<otherMatchChance(a,b)?m.players[0]:m.players[1];winners.push(m.winner);}
 }
 // 1er tour à 48 ou 96 : chaque tête de série exemptée attend le vainqueur du match voisin.
 if(!draw.rounds.length&&draw.byes?.length===winners.length)winners.splice(0,winners.length,...winners.flatMap((id,i)=>[id,draw.byes[i]]));
 draw.rounds.push(current.map(m=>({...m})));if(!playerWon)return;
 if(winners.length<=1)return;
 const next=[];for(let i=0;i<winners.length;i+=2){const ids=[winners[i],winners[i+1]];const name=id=>id===playerId?`${player().firstName} ${player().lastName}`:(state.opponents.find(o=>o.id===id)?.name||'Joueur qualifié');next.push({id:`r${draw.roundIndex+1}-${i/2}`,players:ids,names:ids.map(name),winner:null,playerMatch:ids.includes(playerId)});}
 draw.bracket=next;draw.roundIndex++;
}

/** Tour qui fixe les points acquis : une tête de série exemptée qui perd d'entrée touche ceux du 1er tour. */
function securedRound(active){return active.bye&&!active.roundsWon?active.drawSize:active.round;}
function roundLabel(n,drawSize){if(state?.activeTournament?.qualMatchesLeft>0)return 'Qualifications';const ds=drawSize||state?.activeTournament?.drawSize||currentTournament?.drawSize||32;return engineRoundLabel(n,ds);}
function finishTournamentRun(won,roundReached,finalContext={}){const active=state.activeTournament;if(!active)return null;const pts=racePointsForFinish(currentTournament,{won,roundReached:!won&&roundReached>0?securedRound(active):roundReached});state.racePoints=(state.racePoints||0)+pts;grantRacePoints(player(),pts,state.dayIndex);const t=state.tournaments.find(x=>x.id===currentTournament.id);if(t){t.status=won?'Champion':`Éliminé · ${roundLabel(roundReached)}`;t.statusSeason=state.season;}/* Une compétition par équipes garde son trophée, mais n'est pas un titre individuel. */const title=won&&currentTournament.category!=='team'?1:0;player().stats.titles+=title;player().seasonStats ||= {played:0,wins:0,losses:0,titles:0};player().seasonStats.titles+=title;let titleResult=null;if(won){titleResult=addTournamentTrophy(state,{tournament:currentTournament.name,level:currentTournament.level,season:state.season,week:state.week,surface:currentTournament.surface,opponent:finalContext.opponent,score:finalContext.score,date:todayLabel()});}state.events.unshift({date:todayLabel(),text:`${currentTournament.name} : ${won?'titre remporté':`parcours terminé en ${roundLabel(roundReached)}`} · ${pts} points WTT simulés.`});recordPlayerRun(state,currentTournament,{won,round:roundReached,rivalId:currentOpponent?.id});state.activeTournament=null;settleWorldEvent(state);settleSeasonObjectives(state);return {...(titleResult||{}),points:pts,won};}

/** Qualités que le moteur de match ne lit pas aujourd'hui (L04, traité au lot 7). */
const NO_MATCH_EFFECT=['smash','touch','net','acceleration','explosiveness','durability','confidence','pressure','stress'];
function upgradeSkill(attribute){if(retiredStop())return;const result=spendSkillXP(player(),attribute);if(!result.ok){alert(result.reason+(result.cost?` · Coût : ${result.cost} XP`:''));return;}persist();renderView();alert(`${label(attribute)} amélioré : niveau ${result.level}.\n-${result.cost} XP · Solde : ${result.remaining} XP`);}
function trainingGain(attr,value){const v=Number(value)||0;if(attr==='recovery')return 28;if(rules.training)return v<70?2:v<90?1:.5;return 2;}
function trainingEnergyCost(attr){if(attr==='recovery')return 0;if(attr==='speed')return 14;return 12;}
const thisWeek=()=>`${state.season}-${state.week}`,careUsed=()=>!!rules.weekly&&state.weeklyCareKey===thisWeek(),pressUsed=()=>!!rules.weekly&&state.weeklyPressKey===thisWeek();
function train(attr,cost){if(retiredStop())return;const p=player();const weekKey=`${state.season}-${state.week}`;if(p.injury){alert(`Vous êtes blessé (${p.injury.type}). Reposez-vous encore ${daysLabel(p.injury.days)} avant de vous entraîner.`);return;}if(state.weeklyTrainingKey===weekKey&&attr!=='recovery'){alert('Vous vous êtes déjà entraîné cette semaine.');return;}if(attr==='recovery'&&careUsed()){alert('Un seul soin de récupération par semaine.');return;}if(p.money<cost){alert('Pas assez d’argent pour cette séance.');return;}if(p.energy<25&&attr!=='recovery'){alert('Trop fatigué (énergie < 25 %) : privilégiez la récupération.');return;}p.money-=cost;if(attr==='recovery'){if(rules.weekly)state.weeklyCareKey=weekKey;const gain=trainingGain('recovery');p.energy=clamp(p.energy+gain,0,100);p.attrs.recovery=clamp(p.attrs.recovery+1,1,100);refresh();alert(`Séance terminée : +${gain} énergie.`);return;}const gain=trainingGain(attr,p.attrs[attr]);const energyCost=trainingEnergyCost(attr);const before=Number(p.attrs[attr])||0;p.attrs[attr]=clamp(before+gain,1,100);p.energy=clamp(p.energy-energyCost,0,100);p.form=clamp(p.form+1,0,100);state.weeklyTrainingKey=weekKey;refresh();alert(`Séance terminée : +${gain} ${label(attr)} (${Math.round(before)}→${Math.round(p.attrs[attr])}) · −${energyCost} énergie.`);}
function currentSponsorOffer(){const p=player();const tier=p.ranking<=10?'World Elite':p.ranking<=50?'Pro Tour':p.ranking<=250?'Rising Pro':'Development';const agentActive=!!(p.staff?.agent&&typeof p.staff.agent==='object'&&!p.staff.agent.suspended);const weekly=Math.round((tier==='World Elite'?1800:tier==='Pro Tour'?900:tier==='Rising Pro'?350:90)*(1+(p.popularity||5)/250)*(agentActive?1.18:1));const name=tier==='World Elite'?'Apex Tennis':tier==='Pro Tour'?'Courtline Performance':tier==='Rising Pro'?'Baseline Sports':'Courtline Academy';const agentBonus=agentActive?Math.round(weekly*(p.staff.agent.rating||2)*.1):0;return {tier,weekly,name,agentActive,agentBonus};}
function sponsorOffer(){if(retiredStop())return;const p=player();const offer=currentSponsorOffer();if(p.sponsorContract?.remainingWeeks>0){alert(`Contrat en cours : ${p.sponsorContract.name}, encore ${p.sponsorContract.remainingWeeks} semaines.`);return;}p.sponsor=offer.name;p.sponsorContract={name:offer.name,weekly:offer.weekly,remainingWeeks:26,tier:offer.tier,nextPaymentDayIndex:state.dayIndex+7};state.financeLedger ||= [];state.financeLedger.unshift({season:state.season,week:state.week,type:'Signature sponsor',amount:0,reason:`${offer.name} · ${offer.tier} · aucun versement à la signature`});refresh();alert(`Nouveau contrat : ${offer.name} · ${money(offer.weekly)}/semaine pendant 26 semaines. Premier versement après une semaine simulée. Votre classement, votre popularité et votre agent influencent les offres.`);}
function todayLabel(){return `S${state.season} · S${state.week}`;}
/** Carrière terminée : on consulte et on exporte, on ne joue plus. */
function retiredStop(){if(!isRetired(state))return false;alert('Votre carrière est terminée. Pour rejouer, choisissez « Reprendre la compétition » sur l’accueil.');return true;}
async function retire(){
 if(!canRetire(state))return;
 if(state.pendingMatchContinue||(match&&!match.finished)||state.activeTournament){alert('Terminez votre tournoi avant de prendre votre retraite.');return;}
 if(!await askConfirm(`Prendre votre retraite à ${player().age} ans ? Vous ne jouerez plus de match avec ce joueur. Sa carrière restera consultable et exportable, et vous pourrez changer d’avis depuis l’accueil.`))return;
 if(!await askConfirm('Dernière confirmation : arrêter la carrière maintenant ?'))return;
 if(!canRetire(state)||state.activeTournament)return;
 state.retired={season:state.season,week:state.week,dayIndex:state.dayIndex,age:player().age,ranking:player().ranking};
 state.events.unshift({date:todayLabel(),text:`${player().firstName} ${player().lastName} prend sa retraite à ${player().age} ans.`});
 persist();navigate('home');
}
async function unretire(){
 if(!isRetired(state)||!await askConfirm('Reprendre la compétition ? Votre carrière continue exactement là où elle s’était arrêtée.'))return;
 state.retired=null;state.events.unshift({date:todayLabel(),text:`${player().firstName} ${player().lastName} reprend la compétition.`});persist();navigate('home');
}
/** Clôture le tournoi en cours comme une élimination au tour atteint : points acquis versés, aucun match ni gain ajouté. */
function leaveTournament(){
 const active=state.activeTournament,t=state.tournaments.find(x=>x.id===active?.id);
 if(t){
  const reached=active.qualMatchesLeft>0?0:active.round,name=roundLabel(reached),before=player().ranking||9999;
  const pts=racePointsForFinish(t,{won:false,roundReached:reached>0?securedRound(active):0});
  state.racePoints=(state.racePoints||0)+pts;grantRacePoints(player(),pts,state.dayIndex);
  // Ancien tournoi resté ouvert d'une saison à l'autre : l'édition de la nouvelle saison reste jouable.
  if(state.lastTournamentSeason==null||state.lastTournamentSeason===state.season){t.status=`Éliminé · ${name} (abandon)`;t.statusSeason=state.season;}
  const last=player().history?.[0];if(pts>0&&last?.tournament===t.name)last.points=pts;
  recordPlayerRun(state,t,{round:reached,rivalId:active.draw?.bracket?.find(m=>m.players.includes(player().id))?.players.find(id=>id!==player().id)});
  rankings=rankPlayers(player(),state.opponents,state.dayIndex);trackRanks();recordRankingMilestones(state,before,player().ranking);
  state.events.unshift({date:todayLabel(),text:`${t.name} : abandon en ${name} · ${pts} points WTT simulés.`});
 }
 state.activeTournament=null;currentTournament=null;currentOpponent=null;match=null;settleWorldEvent(state);
}
let leaving=false;
/** Demande confirmation avant d'abandonner le tournoi en cours, puis exécute `next`. */
async function confirmLeave(action,next){
 if(leaving)return;
 const active=state.activeTournament,t=state.tournaments.find(x=>x.id===active.id);
 if(t){
  const quali=active.qualMatchesLeft>0,pts=racePointsForFinish(t,{won:false,roundReached:quali?0:securedRound(active)});
  leaving=true;
  const ok=await askConfirm(`Votre tournoi n’est pas terminé.\n\n${t.name} · ${roundLabel(active.round)}\n\n${action} vaut abandon. Vous gardez ${pts} point${pts>1?'s':''}, mais vous ne pourrez plus jouer la suite.`).finally(()=>{leaving=false;});
  if(!ok||state.activeTournament!==active||(match&&!match.finished))return;
 }
 leaveTournament();next();
}
function advanceWeek(){if(retiredStop())return;if(match&&!match.finished){alert('Terminez votre match avant de simuler la semaine suivante.');return;}if(state.activeTournament){confirmLeave('Passer à la semaine suivante',simulateWeek);return;}simulateWeek();}
function simulateWeek(){if(retiredStop())return;state.lastMatchCelebration=null;state.sponsorOfferWithdrawn=false;state.weeklyTrainingKey=null;const previousWeek=state.week,previousSeason=state.season;const previousRank=player().ranking||9999;const result=advanceWorldWeek(state);processStaffContracts(previousSeason,previousWeek);rankings=rankPlayers(player(),state.opponents,state.dayIndex);recordRankingMilestones(state,previousRank,player().ranking);state.events.unshift({date:`S${previousSeason} · S${previousWeek}`,text:`Simulation de la semaine terminée : ${result.results.length} tournoi${result.results.length>1?'s':''} du circuit simulé${result.results.length>1?'s':''}. Récupération, forme, fatigue et classement actualisés.`});state.events=state.events.slice(0,100);refresh();const raceRank=raceLeaderboard(player(),state.opponents,state.season).findIndex(x=>x.player)+1;const offers=weeklyTournamentOffers(state.tournaments,state.week,player().ranking,raceRank);alert(`Nouvelle semaine !\nSemaine ${state.week} · Classement #${player().ranking}\n${result.surprise?`IMPRÉVU : ${result.surprise.type} — ${result.surprise.text}\n`:''}${offers.length?`${offers.length} tournoi${offers.length>1?'s':''} à choisir`:'Aucun tournoi accessible cette semaine.'}`);navigate('tournaments');}
function pressAction(kind){if(retiredStop())return;if(pressUsed()){alert('Une seule interview par semaine.');return;}if(rules.weekly)state.weeklyPressKey=thisWeek();const p=player();const before=Number(p.popularity||0),old=[before,p.pressReputation??50,p.stress??20];p.popularity=clamp(p.popularity+(kind==='humble'?2:kind==='ambitious'?3:4),0,100);p.pressReputation=clamp((p.pressReputation??50)+(kind==='humble'?5:kind==='ambitious'?1:-2),0,100);p.stress=clamp((p.stress??20)+(kind==='rival'?7:2),0,100);const text=kind==='humble'?'Vous remerciez votre équipe et respectez votre adversaire.':kind==='ambitious'?'Vous annoncez viser les grands titres.':'Vous annoncez vouloir prendre votre revanche sur un rival.';const answer=kind==='humble'?'Humble et positif':kind==='ambitious'?'Ambitieux':'Revanche sur un rival';const delta=Math.round((p.popularity-before)*10)/10;const entry={season:state.season,week:state.week,text,answer,delta,kind};state.pressHistory ||= [];state.pressHistory.unshift(entry);p.pressHistory=state.pressHistory;state.events.unshift({date:todayLabel(),text:`Conférence de presse : ${text}`});persist();renderView();const gap=(v,k)=>signed(Math.round(v-old[k]));showToast(`Popularité ${gap(p.popularity,0)} · Image ${gap(p.pressReputation,1)} · Stress ${gap(p.stress,2)}`);}
function signStaffContract(role){if(retiredStop())return;const cfg=STAFF_CATALOG[role];if(!cfg)return;player().staff ||= {};if(player().staff[role]){alert('Ce poste est déjà occupé.');return;}const {offre:offerIndex,semaines:duration}=choixContrat(role),offer=cfg.offers[offerIndex];if(!offer||!CONTRACT_LENGTHS.includes(duration))return;const [level,name,rating,weeklyCost]=offer;const upfront=weeklyCost;if(player().money<upfront){alert(`Fonds insuffisants. Il faut au minimum ${money(upfront)} pour couvrir une semaine de contrat.`);return;}recrutOuvert.delete(role);delete contrats[role];player().staff[role]={role,name,level,rating,weeklyCost,totalWeeks:duration,remainingWeeks:duration,prepaid:1,signedSeason:state.season,signedWeek:state.week};player().money-=upfront;state.financeLedger ||= [];state.financeLedger.unshift({season:state.season,week:state.week,type:'Signature de contrat',amount:-upfront,reason:`${cfg.title} · ${name} · ${duration} semaines`});state.events ||= [];state.events.unshift({date:todayLabel(),text:`Signature : ${name} rejoint votre équipe comme ${cfg.title} pour ${duration} semaines.`});refresh();alert(`${name} rejoint votre équipe !
Contrat : ${duration} semaines
Salaire : ${money(weeklyCost)} par semaine.\n1re semaine payée maintenant.`);}
async function endStaffContract(role){if(retiredStop())return;const cfg=STAFF_CATALOG[role],contract=player().staff?.[role];if(!contract)return;if(!await askConfirm(`Terminer le contrat de ${contract.name} ? Le contrat prendra fin immédiatement, sans remboursement.`))return;player().staff[role]=null;state.events.unshift({date:todayLabel(),text:`Fin de contrat : ${contract.name} quitte votre équipe.`});state.financeLedger.unshift({season:state.season,week:state.week,type:'Fin de contrat',amount:0,reason:`${cfg?.title||role} · ${contract.name}`});refresh();}
/** Salaires de la semaine qui vient de finir, datés de cette semaine-là. */
function processStaffContracts(season=state.season,week=state.week){const staff=player().staff||{};for(const [role,cfg] of Object.entries(STAFF_CATALOG)){const c=staff[role];if(!c||typeof c!=='object')continue;const due=c.prepaid>0?0:c.weeklyCost;if(player().money<due){c.suspended=true;state.events.unshift({date:`S${season} · S${week}`,text:`Contrat de ${c.name} suspendu : solde insuffisant pour le salaire. Aucun effet cette semaine, la durée restante est conservée.`});continue;}c.suspended=false;player().money-=due;if(c.prepaid>0)c.prepaid--;c.remainingWeeks=Math.max(0,(c.remainingWeeks||1)-1);state.financeLedger.unshift({season,week,type:'Salaire équipe',amount:-due,reason:`${cfg.title} · ${c.name}`});if(role==='physio'){player().energy=clamp(player().energy+3,0,100);const b=player().injury;if(b&&--b.days<=0)player().injury=null;}else if(role==='fitness'){player().fatigueLoad=clamp((player().fatigueLoad||0)-4,0,100);player().energy=clamp(player().energy+2,0,100);}else if(role==='mental'){player().stress=clamp((player().stress||0)-4,0,100);player().confidence=clamp((player().confidence||50)+1,0,100);}else if(role==='nutrition'){player().energy=clamp(player().energy+2,0,100);}else if(role==='coach'){player().attrs.tactics=clamp((player().attrs.tactics||50)+.08*(c.rating||1),1,100);}if(c.remainingWeeks<=0){staff[role]=null;state.events.unshift({date:`S${season} · S${week}`,text:`Le contrat de ${c.name} (${cfg.title}) est arrivé à son terme. Vous pouvez recruter un nouveau spécialiste.`});}}state.financeLedger=state.financeLedger.slice(0,100);}
function restDays(days){if(retiredStop())return;const p=player();const d=Math.max(1,Number(days)||1);
 if(match&&!match.finished){alert('Terminez votre match avant de vous reposer.');return;}
 if(restBlocked(p)){alert('Énergie déjà maximale et fatigue nulle.');return;}
 // Entre deux tours, le repos reste dans la semaine du tournoi ; au-delà, il vaut abandon et se confirme avant tout changement.
 if(state.activeTournament&&state.dayIndex%7+d>=7){confirmLeave(`Se reposer ${daysLabel(d)} fait passer à la semaine suivante et`,()=>restDays(d));return;}
 const stressBefore=p.stress,energyBefore=p.energy,fatigueBefore=p.fatigueLoad||0;const energyGain=d===1?16:d*12;const fatigueDrop=d===1?12:d*13;p.energy=clamp(p.energy+energyGain,0,100);p.fatigueLoad=clamp((p.fatigueLoad||0)-fatigueDrop,0,100);p.stress=clamp((rules.mental?p.stress??20:p.stress||20)-d*9,0,100);const blesse=!!p.injury;let imprevu=null;for(let i=0;i<d;i++){const weekBefore=state.week,seasonBefore=state.season;advanceWorldDay(state,{hold:i===d-1});/* Une semaine finie en se reposant se termine comme les autres. */if(state.week!==weekBefore||state.season!==seasonBefore){imprevu=closeWeek(state,weekBefore,seasonBefore);processStaffContracts(seasonBefore,weekBefore);state.sponsorOfferWithdrawn=false;state.lastMatchCelebration=null;}}refresh();alert(`${daysLabel(d)} de récupération appliqué${d>1?'s':''} : énergie ${Math.round(energyBefore)} → ${Math.round(p.energy)} %, fatigue ${Math.round(fatigueBefore)} → ${Math.round(p.fatigueLoad)}, ${stressChange(stressBefore,p.stress)}.${blesse&&!p.injury?'\nVotre blessure est guérie.':''}${imprevu?`\nIMPRÉVU : ${imprevu.type} — ${imprevu.text}`:''}`);}
function money(n){const v=Math.round(Number(n));return (Number.isFinite(v)?v:0).toLocaleString('fr-FR')+'\u00a0€';}
function label(k){return ({hard:'Dur',indoor:'Indoor',clay:'Terre battue',grass:'Gazon',serve:'Service',firstServe:'Première balle',secondServe:'Deuxième balle',forehand:'Coup droit',backhand:'Revers',volley:'Volée',smash:'Smash',return:'Retour',precision:'Précision',power:'Puissance',touch:'Toucher',net:'Jeu au filet',speed:'Vitesse',acceleration:'Accélération',endurance:'Endurance',explosiveness:'Explosivité',agility:'Agilité',recovery:'Récupération',durability:'Résistance',concentration:'Concentration',confidence:'Confiance',pressure:'Pression',mental:'Mental',consistency:'Régularité',tactics:'Tactique',stress:'Résistance au stress'})[k]||esc(k);}
function exportSave(){if(!state)return;const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`world-tennis-career-V${SAVE_VERSION}-saison-${state.season}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);writeExportNote(player().id,{exported:absoluteWeek(state)});document.querySelectorAll('.export-reminder').forEach(e=>e.remove());const last=$('#lastExport');if(last)last.textContent=lastExportText();}
/** Snapshot career localStorage keys (for tests / rollback checks). */
function snapshotCareerKeys(){return snapshotKeys([storeKey,backupKey,previousKey,preImportKey,preImportStagingKey,preImportLegacyKey]);}
function formatStorageKb(bytes){return `${Math.round((Number(bytes)||0)/1024)} Ko`;}
function importProtectMessage(reason, extras={}){
  const size=extras.bytes!=null?formatStorageKb(extras.bytes):null;
  const used=formatStorageKb(estimateCareerStorageBytes());
  const map={
    'empty-career':'Import annulé : aucune carrière actuelle à protéger.',
    'serialize':'Import annulé : impossible de sérialiser la carrière actuelle (données corrompues ou trop complexes). Votre carrière n’a pas été modifiée.',
    'too-large':`Import annulé : la carrière actuelle est anormalement volumineuse (${size||'?'}). Exportez-la, puis libérez de l’espace avant de réessayer. Votre carrière n’a pas été modifiée.`,
    'write':'Import annulé : écriture de la copie de restauration refusée (quota localStorage ou stockage indisponible). Espace estimé des clés carrière : '+used+'. Votre carrière n’a pas été modifiée.',
    'staging':'Import annulé : impossible d’écrire la copie temporaire de restauration (quota ou stockage). Espace estimé : '+used+'. Votre carrière n’a pas été modifiée.',
    'verify-mismatch':'Import annulé : la copie de restauration écrite est incomplète ou tronquée (vérification échouée). Votre carrière n’a pas été modifiée.',
    'verify-json':'Import annulé : la copie de restauration est illisible après écriture. Votre carrière n’a pas été modifiée.',
    'verify-invalid':'Import annulé : la copie de restauration n’a pas passé le contrôle d’intégrité. Votre carrière n’a pas été modifiée.',
    'verify-identity':'Import annulé : la copie de restauration ne correspond pas à votre carrière actuelle. Votre carrière n’a pas été modifiée.',
    'legacy-park':'Import annulé : impossible de préserver l’ancienne copie :preimport (quota). Aucune sauvegarde valide n’a été effacée. Votre carrière n’a pas été modifiée.',
    'promote':'Import annulé : impossible de finaliser la copie :preimport après vérification. Votre carrière n’a pas été modifiée.',
    'unavailable':'Import annulé : localStorage inaccessible. Votre carrière n’a pas été modifiée.'
  };
  return map[reason]||(`Import annulé : impossible de sécuriser une copie de restauration (${reason||'inconnu'}). Votre carrière n’a pas été modifiée.`);
}
function savePreImportSnapshot(career){
  return protectCareer(career).ok;
}
/**
 * Remplace la carrière en cours, ou ne change rien.
 * Toute la validation précède la première écriture. Ensuite chaque écriture est relue ; au moindre
 * échec les clés reprennent leur valeur exacte d'avant, et une coupure est rattrapée au prochain
 * lancement grâce au journal.
 */
function replaceCareer(data,{protect}){
  const memory=[state,match,currentOpponent,currentTournament];
  let keysBefore=null;
  try{
    const next=prepareCareer(structuredClone(data));
    if(hasConflict()) throw Error('Import annulé : cette carrière a été modifiée dans un autre onglet. Rechargez la page avant de réessayer.');
    // Un horodatage venu d'un fichier ne doit jamais masquer les sauvegardes suivantes.
    next.saveUpdatedAt=0;
    const before=snapshotKeys();
    keysBefore=before;
    let protectedRaw=null;
    if(protect&&state){
      const guard=protectCareer(state);
      if(!guard.ok) throw Error(importProtectMessage(guard.reason,guard));
      protectedRaw=guard.raw;
    }
    if(!openJournal().ok) throw Error('Quota localStorage — import annulé, carrière actuelle conservée.');
    [state,match]=[next,next.liveMatch||null];
    currentOpponent=next.liveOpponentId?next.opponents.find(o=>o.id===next.liveOpponentId)||null:null;
    currentTournament=next.liveTournamentId?next.tournaments.find(t=>t.id===next.liveTournamentId)||null:null;
    next.liveMatch=match;next.liveOpponentId=currentOpponent?.id||null;next.liveTournamentId=currentTournament?.id||null;next.version=SAVE_VERSION;
    const saved=commitSave(next);
    if(saved.status!=='primary') throw Error('Quota localStorage — import annulé, carrière actuelle conservée.');
    if(!saved.backup) throw Error('Quota localStorage — import annulé : pas assez de place pour la copie de secours. Carrière actuelle conservée.');
    if(protectedRaw!==null&&localStorage.getItem(preImportKey)!==protectedRaw) throw Error('Import annulé : copie de restauration corrompue.');
    // Restauration : la carrière remplacée doit rester récupérable dans :previous.
    if(!protect&&memory[0]&&saved.droppedPrevious) throw Error('Quota localStorage — restauration annulée, carrière actuelle conservée.');
    if(localStorage.getItem(storeKey)!==saved.raw) throw Error('Import annulé : la sauvegarde écrite ne correspond pas.');
    if(!closeJournal()) throw Error('Import annulé : écriture impossible à finaliser.');
    saveStatus='primary';
    return {ok:true};
  }catch(error){
    [state,match,currentOpponent,currentTournament]=memory;
    let reason=String(error?.message||error);
    if(keysBefore){
      const incomplete=rollbackKeys(keysBefore);
      openSave(); // Réaligne le suivi des versions sur ce qui est réellement stocké.
      if(incomplete.length) reason+=' Attention : une copie n’a pas pu être remise en place ; exportez votre carrière maintenant.';
    }
    return {ok:false, reason, keysBefore};
  }
}
/** Apply an already-parsed save object (shared by importSave + tests). */
function applyImportedCareer(parsed,{reload=true}={}){
  const result=replaceCareer(parsed,{protect:true});
  if(result.ok&&reload) location.reload();
  return result;
}
function importSave(e){
  const f=e.target.files?.[0];if(!f)return;
  if(f.size>8_000_000){alert('Fichier trop volumineux (max 8 Mo).');e.target.value='';return;}
  const r=new FileReader();
  r.onload=()=>{
    let parsed;
    try{parsed=decodeSave(r.result);}catch{alert('Fichier de sauvegarde invalide ou incomplet. Votre carrière actuelle n’a pas été modifiée.');e.target.value='';return;}
    const result=applyImportedCareer(parsed,{reload:true});
    if(!result.ok){
      console.error(result.reason);
      const protect=/Import annulé|copie de restauration|Quota localStorage/i.test(String(result.reason||''));
      alert(protect
        ? String(result.reason)
        : 'Fichier de sauvegarde invalide ou incomplet. Votre carrière actuelle n’a pas été modifiée.');
    }
    e.target.value='';
  };
  r.onerror=()=>{alert('Lecture du fichier impossible. Votre carrière actuelle n’a pas été modifiée.');e.target.value='';};
  r.readAsText(f);
}
/** Nouvelle carrière — deletes all career keys only after confirmation. */
async function requestNewCareer({reload=true, confirmed}={}){
  if(confirmed===false) return {ok:false, cancelled:true};
  if(confirmed!==true){
    if(!await askConfirm('Créer une nouvelle carrière ? Exportez votre carrière actuelle avant de continuer.')){
      return {ok:false, cancelled:true};
    }
  }
  // Effacement incomplet : tout est remis en place. Une carrière n'est jamais à moitié effacée.
  const current=state;
  state=null;
  const cleared=clearAllCareerKeys();
  if(!cleared.ok){
    state=current;
    alert(cleared.lost.length?'Impossible d’effacer complètement l’ancienne carrière (stockage), ni de tout remettre en place. Exportez votre carrière maintenant, avant de fermer le jeu.':'Impossible d’effacer l’ancienne carrière (stockage). Rien n’a été supprimé : votre carrière est intacte. Réessayez, ou exportez-la puis videz les données du site.');
    return {ok:false, reason:'delete-failed', failed:cleared.failed, lost:cleared.lost};
  }
  if(reload) location.reload();
  return {ok:true};
}
/** Restore the career saved before the last import (:preimport, else legacy). */
function restorePreImportCareer({reload=true}={}){
  const found=readPreImport();
  if(!found){alert('Aucune carrière précédente à restaurer.');return {ok:false,reason:'empty'};}
  const result=replaceCareer(found.parsed,{protect:false});
  if(!result.ok){alert('Impossible de restaurer la carrière précédente. '+result.reason);return {ok:false,reason:result.reason};}
  if(reload) location.reload();
  return {ok:true, key:found.key};
}
try{
  init();
  booting=false;
  if(!bootFailure){
    persist();
    // Import interrompu : la carrière d'origine est réécrite en place, le journal peut partir.
    if(openedSave?.interruptedImport&&saveStatus==='primary'){closeJournal();showToast('Un import interrompu a été annulé : votre carrière est intacte.',5000);}
    else if(openedSave?.skipped) alert('Votre sauvegarde principale était illisible. Le jeu a repris la copie valide la plus récente.');
    document.documentElement.dataset.wtcReady='1';
  }
}catch(error){
  // Plus aucune écriture à partir d'ici : les copies restent telles quelles pour l'écran de secours.
  console.error('Démarrage impossible',error);
  bootFailure={reason:'startup',error};
  showRescue(bootFailure);
}

// Persist unfinished match / career when the tab is backgrounded or closed (iOS Safari / PWA).
function persistOnBackground(){ try{ if(state&&saveStatus!=='conflict') persist(); }catch{} }
document.addEventListener('visibilitychange',()=>{ if(document.hidden) persistOnBackground(); });
window.addEventListener('pagehide', persistOnBackground);
window.addEventListener('freeze', persistOnBackground);
// Un autre onglet a sauvegardé : on prévient tout de suite, sans attendre la prochaine action.
window.addEventListener('storage',e=>{if(!state||bootFailure||(e.key!==null&&!String(e.key).startsWith(storeKey)))return;if(noteExternalChange(e))reportSave({status:'conflict'});});

/** Test-only surface for Node e2e (DOM shim). Not used by the live UI. */
export const __testApi = { rules,
  get state(){ return state; },
  set state(v){ state = v; },
  get match(){ return match; },
  set match(v){ match = v; },
  get currentOpponent(){ return currentOpponent; },
  set currentOpponent(v){ currentOpponent = v; },
  get currentTournament(){ return currentTournament; },
  set currentTournament(v){ currentTournament = v; },
  player, persist, completeMatch, finishMatch, settleFinishedMatchIfNeeded,
  applyImportedCareer, restorePreImportCareer, savePreImportSnapshot,
  requestNewCareer, clearAllCareerKeys, snapshotCareerKeys, readPreImportRaw: readPreImport,
  restDays, train, sponsorOffer, signStaffContract, navigate, advanceWeek, refresh, enterTournament, renderView, get saveStatus(){ return saveStatus; }, get bootFailure(){ return bootFailure; },
  startNextTournamentMatch, tournamentAwaitingNextMatch, importProtectMessage, estimateCareerStorageBytes,
  clearAutoPoint, stopPointAnimation,
  get notices(){ return notices; },
  showNotice, SAVE_VERSION, storeKey, backupKey, previousKey, preImportKey, preImportStagingKey, preImportLegacyKey, importJournalKey
};

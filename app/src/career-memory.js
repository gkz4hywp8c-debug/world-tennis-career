const clean = value => String(value ?? '').trim();
const momentId = (type, key='career') => `${type}:${key}`;
const uniqueBy = (items, keyOf) => {
  const seen = new Set();
  return items.filter(item => { const key = keyOf(item); if (seen.has(key)) return false; seen.add(key); return true; });
};

/** Compétitions par équipes : trophée conservé, mais ni titre ni finale individuels. */
export const isTeam = x => x?.category === 'team' || x?.level === 'Compétition par équipes';

export function ensureCareerMemory(state) {
  const p = state.player;
  state.careerMoments = Array.isArray(state.careerMoments) ? state.careerMoments : [];
  p.trophyHistory = Array.isArray(p.trophyHistory) ? p.trophyHistory : [];
  // Rebuild only facts explicitly present in the old match history.
  const wins = [...(p.history || [])].filter(h => h.win).sort((a,b) => String(a.date||'').localeCompare(String(b.date||'')));
  if (wins.length && !state.careerMoments.some(m => m.id === momentId('first-win'))) {
    const h = wins[0];
    state.careerMoments.push({id:momentId('first-win'),type:'first-win',title:'Première victoire',context:[h.tournament,h.opponent,h.score].filter(Boolean).join(' · '),date:h.date||'',season:null,week:null});
  }
  const finalHistory=[...(p.history||[])].filter(h=>Number(h.round)===2&&!isTeam(h)).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
  if(finalHistory.length&&!state.careerMoments.some(m=>m.type==='first-final')){const h=finalHistory[0];state.careerMoments.push({id:momentId('first-final'),type:'first-final',title:'Première finale',context:[h.tournament,h.opponent,h.score].filter(Boolean).join(' · '),date:h.date||''});}
  const top100Win=[...(p.history||[])].filter(h=>h.win&&Number(h.opponentRanking)<=100).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')))[0];
  if(top100Win&&!state.careerMoments.some(m=>m.type==='top-100-win'))state.careerMoments.push({id:momentId('top-100-win'),type:'top-100-win',title:'Premier Top 100 battu',context:[top100Win.tournament,top100Win.opponent,top100Win.score].filter(Boolean).join(' · '),date:top100Win.date||''});
  const comeback=[...(p.history||[])].filter(h=>h.win&&Number(h.round)===2&&h.firstSetLost&&!isTeam(h)).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')))[0];
  if(comeback&&!state.careerMoments.some(m=>m.type==='comeback-final'))state.careerMoments.push({id:momentId('comeback-final'),type:'comeback-final',title:'Finale renversée',context:[comeback.tournament,comeback.opponent,comeback.score].filter(Boolean).join(' · '),date:comeback.date||''});
  // Existing trophy records are preserved; missing finalist or score details stay absent.
  p.trophyHistory = uniqueBy(p.trophyHistory, t => t.id || `${t.season||''}|${t.week||''}|${t.tournament||''}|${t.surface||''}`);
  for (const t of p.trophyHistory) {
    t.id ||= `title:${t.season||0}:${t.week||0}:${clean(t.tournament)}:${clean(t.surface)}`;
    if (!isTeam(t) && !state.careerMoments.some(m => m.id === momentId('first-title'))) {
      state.careerMoments.push({id:momentId('first-title'),type:'first-title',title:'Premier titre',context:[t.tournament,t.opponent,t.score].filter(Boolean).join(' · '),season:t.season,week:t.week,date:t.date||''});
    }
  }
  const rankHistory=[...(p.rankingHistory||[])].sort((a,b)=>(a.dayIndex||0)-(b.dayIndex||0));
  for (const [threshold,title] of [[200,'Entrée dans le Top 200'],[100,'Entrée dans le Top 100'],[50,'Entrée dans le Top 50'],[10,'Entrée dans le Top 10']]) {
    const crossed=rankHistory.find((entry,index)=>index>0&&Number(rankHistory[index-1].ranking)>threshold&&Number(entry.ranking)<=threshold);
    if(crossed&&!state.careerMoments.some(m=>m.id===momentId(`top-${threshold}`))) state.careerMoments.push({id:momentId(`top-${threshold}`),type:`top-${threshold}`,title,context:`Classement #${crossed.ranking}`,season:crossed.season,week:crossed.week,dayIndex:crossed.dayIndex||0,date:''});
  }
  state.careerMoments = uniqueBy(state.careerMoments, m => m.id).sort((a,b) => (Number(b.dayIndex)||0)-(Number(a.dayIndex)||0) || String(b.date||'').localeCompare(String(a.date||'')));
  state.rivalries ||= {};
  // Merge historic match results with saved head-to-head data without duplicating meetings.
  const byName = new Map((state.opponents||[]).map(o => [clean(o.name).toLowerCase(), o.id]));
  const groups = new Map();
  for (const h of p.history || []) {
    const name = clean(h.opponent); if (!name) continue;
    const id = byName.get(name.toLowerCase()) || `legacy-${name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`;
    if (!groups.has(id)) groups.set(id,{name,meetings:[]});
    groups.get(id).meetings.push({date:h.date||'',season:h.season||null,week:h.week||null,tournament:h.tournament||'',win:!!h.win,score:h.score||'',surface:h.surface||''});
  }
  const meetingKey = m => `${clean(m.tournament).toLowerCase()}|${clean(m.score).replace(/[\s,]/g,'')}|${clean(m.surface).toLowerCase()}|${m.win?'W':'L'}`;
  for (const [id, group] of groups) {
    const saved = state.rivalries[id] || {name:group.name,meetings:[]};
    const historyCounts=new Map(),savedCounts=new Map();
    for(const m of group.meetings){const k=meetingKey(m);historyCounts.set(k,(historyCounts.get(k)||0)+1);}
    for(const m of saved.meetings||[]){const k=meetingKey(m);savedCounts.set(k,(savedCounts.get(k)||0)+1);}
    const merged=[...group.meetings];
    const savedSeen=new Map();
    for(const m of saved.meetings||[]){const k=meetingKey(m),n=(savedSeen.get(k)||0)+1;savedSeen.set(k,n);if(n>(historyCounts.get(k)||0))merged.push(m);}
    saved.meetings = uniqueBy(merged, m => `${meetingKey(m)}|${m.date||m.season||''}|${m.week||''}`).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    saved.name = saved.name || group.name;
    saved.wins = saved.meetings.filter(m=>m.win).length;
    saved.losses = saved.meetings.length-saved.wins;
    saved.played = saved.meetings.length;
    state.rivalries[id] = saved;
  }
  for (const [id,rival] of Object.entries(state.rivalries)) {
    rival.meetings ||= [];
    if(!groups.has(id)) rival.meetings = uniqueBy(rival.meetings, m => `${m.date||''}|${m.season||''}|${m.week||''}|${m.tournament||''}|${m.score||''}|${m.win?'W':'L'}`);
    rival.meetings.sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    rival.wins = rival.meetings.filter(m=>m.win).length;
    rival.losses = rival.meetings.length-rival.wins;
    rival.played = rival.meetings.length;
    rival.streak = currentStreak(rival.meetings);
  }
  return state;
}

export function currentStreak(meetings=[]) {
  if (!meetings.length) return 'Aucune rencontre';
  const first = !!meetings[0].win;
  let count=0;
  for (const m of meetings) { if (!!m.win !== first) break; count++; }
  return `${count} ${first?'victoire':'défaite'}${count>1?'s':''}`;
}

export function addMoment(state, type, title, context, meta={}) {
  state.careerMoments ||= [];
  const id = meta.id || momentId(type);
  if (state.careerMoments.some(m=>m.id===id)) return null;
  const moment = {id,type,title,context:clean(context),season:meta.season??state.season,week:meta.week??state.week,dayIndex:meta.dayIndex??state.dayIndex,date:meta.date||new Date().toISOString()};
  state.careerMoments.push(moment);
  state.careerMoments.sort((a,b)=>(Number(b.dayIndex)||0)-(Number(a.dayIndex)||0)||String(b.date||'').localeCompare(String(a.date||'')));
  return moment;
}

export function recordRankingMilestones(state, previousRank, nextRank) {
  const crossed=[];
  for (const [threshold,title] of [[200,'Entrée dans le Top 200'],[100,'Entrée dans le Top 100'],[50,'Entrée dans le Top 50'],[10,'Entrée dans le Top 10']]) {
    if (Number(previousRank)>threshold && Number(nextRank)<=threshold) {
      const m=addMoment(state,`top-${threshold}`,title,`Classement #${nextRank}`,{id:momentId(`top-${threshold}`)});
      if(m)crossed.push(m);
    }
  }
  return crossed;
}

export function recordCompletedMatch(state, data) {
  const {win,opponent,opponentRanking,tournament,score,surface,firstSetLost,previousRank,nextRank}=data;
  const round=isTeam(data)?0:data.round;
  const context=[tournament,opponent,score].filter(Boolean).join(' · ');
  const created=[];
  if (win && !(state.careerMoments||[]).some(m=>m.type==='first-win')) {
    const m=addMoment(state,'first-win','Première victoire',context,{id:momentId('first-win')}); if(m)created.push(m);
  }
  if (round===2 && !(state.careerMoments||[]).some(m=>m.type==='first-final')) {
    const m=addMoment(state,'first-final','Première finale',context,{id:momentId('first-final')}); if(m)created.push(m);
  }
  if (win && Number(opponentRanking)<=100 && !(state.careerMoments||[]).some(m=>m.type==='top-100-win')) {
    const m=addMoment(state,'top-100-win','Premier Top 100 battu',context,{id:momentId('top-100-win')}); if(m)created.push(m);
  }
  if (win && round===2 && firstSetLost && !(state.careerMoments||[]).some(m=>m.type==='comeback-final')) {
    const m=addMoment(state,'comeback-final','Finale renversée',context,{id:momentId('comeback-final')}); if(m)created.push(m);
  }
  created.push(...recordRankingMilestones(state,previousRank,nextRank));
  return created;
}

export function addTournamentTrophy(state, data) {
  const p=state.player; p.trophyHistory ||= [];
  const id=`title:${data.season}:${data.week}:${clean(data.tournament)}`;
  const existing=p.trophyHistory.find(t=>t.id===id || (t.season===data.season&&t.week===data.week&&t.tournament===data.tournament));
  if(existing) return {trophy:existing,created:false,moment:null};
  const trophy={id,tournament:data.tournament,level:data.level||'Tournoi',season:data.season,week:data.week,surface:data.surface,opponent:data.opponent||'',score:data.score||'',date:data.date||''};
  p.trophyHistory.unshift(trophy);
  const moment=isTeam(trophy)?null:addMoment(state,'first-title','Premier titre',[trophy.tournament,trophy.opponent,trophy.score].filter(Boolean).join(' · '),{id:momentId('first-title')});
  return {trophy,created:true,moment};
}

export function headToHead(rival) {
  if (!rival) return null;
  const meetings=[...(rival.meetings||[])].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  return {played:meetings.length,wins:meetings.filter(m=>m.win).length,losses:meetings.filter(m=>!m.win).length,last:meetings[0]||null,streak:currentStreak(meetings),official:meetings.length>=3};
}

export function preMatchRivalryLine(rival, pointNo) {
  const stats=headToHead(rival);
  if (Number(pointNo)!==0 || !stats?.played) return '';
  return `Face à face, ${stats.wins} victoire${stats.wins>1?'s':''} à ${stats.losses} pour vous.`;
}

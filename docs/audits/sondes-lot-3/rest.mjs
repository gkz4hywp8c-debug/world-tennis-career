const T='file://'+process.argv[2]+'/';const H=await import(T+'tests/helpers/lot2.mjs');
const tab=await H.open(s=>{H.at(s,1,11);s.player.money=1e6;});const {api,document}=tab;const p=api.state.player;
const n0=p.attrs.recovery;let ok=0;p.energy=10;for(let i=0;i<30;i++){api.navigate('training');const b=document.querySelector('[data-training="recovery"]');if(b&&!b.disabled){b.click();ok++;}H.clear(tab);}console.log('soins récupération : clics acceptés dans la semaine',ok,'qualité',n0,'→',p.attrs.recovery,'énergie',p.energy);
api.enterTournament(api.state.tournaments.find(t=>t.week===11&&/Futures/.test(t.level)).id);tab.stop();let first=0;for(let i=0;i<20;i++)first+=(await import(T+'src/engine.js')).createMatch(p,api.currentOpponent).server===0;console.log('joueur premier serveur',first,'/20');
api.navigate('legal');console.log('mentions',(document.querySelector('#content').textContent.match(/\[[^\]]+\]/g)||[]).join(' '));
process.exit();

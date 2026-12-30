const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');
const APP=process.env.APP||path.resolve(__dirname,'../../../app');
const T={html:'text/html',js:'text/javascript',css:'text/css',webmanifest:'application/json',png:'image/png',svg:'image/svg+xml',webp:'image/webp',jpg:'image/jpeg'};
exports.K='wtc-v60-career';
exports.start=async(port=8111)=>{http.createServer((q,r)=>{let f=path.join(APP,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(b)})}).listen(port);
const b=await chromium.launch();return {b,page:async(w,h,seed)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));if(seed){await p.goto(`http://localhost:${port}/og.jpg`);await p.evaluate(s=>{for(const k in s)localStorage.setItem(k,s[k])},seed);}await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(400);return p}}};

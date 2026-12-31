/** Module hook: `app.js?tab=N` gets its own instance of every module, exactly like a browser tab. */
import {registerHooks} from 'node:module';
registerHooks({
  resolve(specifier, context, next) {
    const r = next(specifier, context);
    const tab = /[?&]tab=(\d+)/.exec(context.parentURL || '')?.[1];
    return tab && r.url.includes('/src/') && !r.url.includes('tab=') ? {...r, url: `${r.url}?tab=${tab}`} : r;
  },
  // `globalThis.NEW_RULES_ON` : true = règles allumées, anciennes carrières comprises ; false = éteintes ; absent = comme livré.
  load(url, context, next) {
    const r = next(url, context);
    if (globalThis.NEW_RULES_ON === undefined || !/\/src\/rules\.js\?tab=/.test(url)) return r;
    const source = String(r.source), on = source.replace('sportRules = {active: true, existing: false}', `sportRules = {active: ${!!globalThis.NEW_RULES_ON}, existing: true}`);
    if (on === source) throw Error('interrupteur introuvable');
    return {...r, source: on};
  }
});

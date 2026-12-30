/** Module hook: `app.js?tab=N` gets its own instance of every module, exactly like a browser tab. */
import {registerHooks} from 'node:module';
registerHooks({
  resolve(specifier, context, next) {
    const r = next(specifier, context);
    const tab = /[?&]tab=(\d+)/.exec(context.parentURL || '')?.[1];
    return tab && r.url.includes('/src/') && !r.url.includes('tab=') ? {...r, url: `${r.url}?tab=${tab}`} : r;
  }
});

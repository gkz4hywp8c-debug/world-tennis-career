/** Version itch.io uniquement : le jeu y tourne dans un cadre. Safari (iPhone, iPad, Mac) peut y effacer la sauvegarde : on propose alors le jeu en pleine page. */
const PLEINE_PAGE = 'https://gkz4hywp8c-debug.github.io/world-tennis-career/';
let stockage = true;
try { localStorage.setItem('wtc-essai-cadre', '1'); localStorage.removeItem('wtc-essai-cadre'); } catch { stockage = false; }
const ua = navigator.userAgent, safari = /iP(hone|ad|od)/.test(ua) || (/Safari\//.test(ua) && !/Chrom|Android/.test(ua));
if (window.self !== window.top && (safari || !stockage)) {
  const b = document.createElement('div'); b.className = 'cadre-avis'; b.setAttribute('role', 'note');
  b.innerHTML = `<p><b>Pour garder votre carrière</b>, jouez en pleine page. Ici, ${stockage ? 'Safari peut effacer la sauvegarde' : 'la sauvegarde est bloquée'}.</p><a href="${PLEINE_PAGE}" target="_blank" rel="noopener">Jouer en pleine page</a><button type="button">Rester ici</button>`;
  b.querySelector('button').onclick = () => b.remove(); document.body.append(b);
}

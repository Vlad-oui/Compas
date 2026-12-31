/* Compas — application de suivi (V1). Données sur l'appareil (localStorage). */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const linkify = v => esc(v).replace(/https:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">ouvrir</a>`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = k => { const [y, m, d] = String(k).split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => key(new Date());
const frDay = (k, o) => parse(k).toLocaleDateString('fr-FR', o || { weekday: 'long', day: 'numeric', month: 'long' });
const DAY = 864e5, STALE = 7 * DAY;
const MODES = { sonnerie: 'Sonnerie', cloche: 'Cloche', vibreur: 'Vibreur seul', discret: 'Discret' };
const AISLE = { 'fruits et légumes': 1, 'boucherie et volaille': 2, 'poissonnerie': 3, 'crèmerie': 4, 'épicerie': 5, 'surgelés': 6, 'hygiène': 7 };

/* ---------- données ---------- */
const STORE = 'compas.v1';
const HABITS = [
  { id: 'lever', label: 'Lever à 7 h' }, { id: 'priere', label: 'Prière du matin', prayer: true },
  { id: 'sport', label: 'Bouger' }, { id: 'courses', label: 'Courses du jour' },
  { id: 'cuisine', label: 'Cuisine midi et soir' }, { id: 'arret', label: 'Arrêt à 22 h 30' }
];
const PRAYER = [ [ "Signe de croix", "Au nom du Père, et du Fils, et du Saint-Esprit. Ainsi soit-il." ], [ "Présence de Dieu", "Mettons-nous en la présence de Dieu et adorons-le." ], [ "Acte de foi", "Mon Dieu, je crois fermement toutes les vérités que vous avez révélées et que vous nous enseignez par votre Église, parce que vous ne pouvez ni vous tromper ni nous tromper." ], [ "Acte d’espérance", "Mon Dieu, j’espère avec une ferme confiance que vous me donnerez, par les mérites de Jésus-Christ, votre grâce en ce monde et, si j’observe vos commandements, le bonheur éternel dans l’autre, parce que vous l’avez promis et que vous êtes fidèle dans vos promesses." ], [ "Acte de charité", "Mon Dieu, je vous aime de tout mon cœur et plus que toutes choses, parce que vous êtes infiniment bon et infiniment aimable, et j’aime mon prochain comme moi-même pour l’amour de vous." ], [ "Remerciement et offrande", "Mon Dieu, je vous remercie très humblement de toutes les grâces que vous m’avez faites jusqu’ici. C’est encore par un effet de votre bonté que je vois ce jour ; je veux aussi l’employer uniquement à vous servir. Je vous en consacre toutes les pensées, les paroles, les actions et les peines. Bénissez-les, Seigneur, afin qu’il n’y en ait aucune qui ne soit animée de votre amour, et qui ne tende à votre plus grande gloire." ], [ "Résolution et demande de grâces", "Adorable Jésus, divin modèle de la perfection à laquelle nous devons aspirer, je vais m’appliquer autant que je le pourrai, à me rendre semblable à vous : doux, humble, obéissant, chaste, zélé, patient, charitable et résigné comme vous ; et je ferai particulièrement tous mes efforts, pour ne pas retomber aujourd’hui, dans les fautes que je commets si souvent. et dont je souhaite sincèrement me corriger.\n\nMon Dieu, vous connaissez ma faiblesse. Je ne puis rien sans le secours de votre grâce. Ne me la refusez pas, Ô mon Dieu, proportionnez-la à mes besoins ; donnez-moi assez de force, pour éviter tout le mal que vous défendez, pour pratiquer tout le bien que vous attendez de moi, et pour souffrir patiemment toutes les peines qu’il vous plaira de m’envoyer." ], [ "Notre Père", "Notre Père, qui êtes aux cieux, que votre nom soit sanctifié, que votre règne arrive, que votre volonté soit faite sur la terre comme au ciel. Donnez-nous aujourd’hui notre pain de chaque jour. Pardonnez-nous nos offenses, comme nous pardonnons à ceux qui nous ont offensés. Et ne nous laissez pas succomber à la tentation, mais délivrez-nous du mal. Ainsi soit-il." ], [ "Je vous salue Marie", "Je vous salue, Marie, pleine de grâce ; le Seigneur est avec vous ; vous êtes bénie entre toutes les femmes, et Jésus, le fruit de vos entrailles, est béni. Sainte Marie, Mère de Dieu, priez pour nous, pauvres pécheurs, maintenant et à l’heure de notre mort. Ainsi soit-il." ], [ "Je crois en Dieu", "Je crois en Dieu, le Père tout-puissant, Créateur du ciel et de la terre. Et en Jésus-Christ, son Fils unique, notre Seigneur, qui a été conçu du Saint-Esprit, est né de la Vierge Marie, a souffert sous Ponce Pilate, a été crucifié, est mort et a été enseveli, est descendu aux enfers ; le troisième jour est ressuscité des morts, est monté aux cieux, est assis à la droite de Dieu le Père tout-puissant, d’où il viendra juger les vivants et les morts. Je crois au Saint-Esprit, à la sainte Église catholique, à la communion des saints, à la rémission des péchés, à la résurrection de la chair, à la vie éternelle. Ainsi soit-il." ], [ "Je confesse à Dieu", "Je confesse à Dieu tout-puissant, à la bienheureuse Marie toujours vierge, à saint Michel archange, à saint Jean-Baptiste, aux apôtres saint Pierre et saint Paul, et à tous les saints, que j’ai beaucoup péché, par pensées, par paroles et par actions. C’est ma faute, c’est ma faute, c’est ma très grande faute. C’est pourquoi je supplie la bienheureuse Marie toujours vierge, saint Michel archange, saint Jean-Baptiste, les apôtres saint Pierre et saint Paul, et tous les saints, de prier pour moi le Seigneur notre Dieu. Ainsi soit-il." ], [ "Invocations", "Sainte Vierge, Mère de Dieu, ma Mère et ma Patronne, je me mets sous votre protection, et je mets toute ma confiance en votre miséricorde. Soyez, ô Mère de bonté, mon refuge dans mes besoins, ma consolation, dans mes peines, et mon avocate auprès de votre adorable Fils, aujourd’hui, tous les jours de ma vie, et particulièrement à l’heure de ma mort.\n\nTrès saint patriarche saint Joseph, par cette sollicitude pleine d’amour avec laquelle vous vous êtes occupé en ce monde de Jésus et de Marie, daignez veiller sur notre existence jusqu’au dernier soupir.\n\nAnge du ciel, mon fidèle et charitable guide, obtenez-moi d’être si docile à vos inspirations, et de régler si bien mes pas, que je ne m’écarte en rien de la voie des commandements de mon Dieu.\n\nGrand Saint, dont j’ai l’honneur de porter le nom, protégez-moi, priez pour moi, afin que je puisse servir Dieu, comme vous, sur la terre, et le glorifier éternellement avec vous dans le ciel." ], [ "Signe de croix", "Au nom du Père, et du Fils, et du Saint-Esprit. Ainsi soit-il !" ] ];
const TICKETS = 'https://drive.google.com/drive/folders/1iaAWC_fBAxobwoJlvw_n3Dt6KSQ7lIBH';
const POSTER = ['Je ne me suis pas fait seul.', "Ce que j'ai reçu, je le transmettrai.", "Je n'enfouirai pas mes talents.", "L'aîné montre le chemin.", "Mieux vaut l'épreuve que l'abri."];
const QUOTES = [
  ["Ce n'est pas parce que les choses sont difficiles que nous n'osons pas ; c'est parce que nous n'osons pas qu'elles sont difficiles.", 'Sénèque, Lettres à Lucilius'],
  ["Ce que tu as hérité de tes pères, acquiers-le pour le posséder.", 'Goethe, Faust'],
  ["J'ai combattu le bon combat, j'ai achevé la course, j'ai gardé la foi.", 'Saint Paul, 2 Timothée 4, 7'],
  ["Celui qui est fidèle dans les petites choses l'est aussi dans les grandes.", 'Luc 16, 10'],
  ["Le temps est court, l'art est long.", 'Hippocrate']
];

/* ---------- gamification : voyage, grades, compteurs, sceaux ---------- */
const SEALS = { 'Sommeil': ['La Vigie', '☾'], 'Cuisine': ['Le Coq de bord', '♨'], 'Sport': ['Le Gabier', '⚓'], 'Code de la route': ['Le Pilote', '✠'],
  'DEC — écrits du 4 mai': ['Le Maître des comptes', '⚖'], 'Russe': ['L’Ours blanc', '❄'], 'Lecture': ['La Bibliothèque', '❦'], 'Pradal': ['La Terre des pères', '⚘'],
  'NPT': ['Le Comté de Nice', '✦'], 'Court-métrage': ['La Lanterne magique', '✺'], 'Immobilier': ['La Pierre d’angle', '▣'] };
const GENERIC = [['L’Étoile du Nord', '✶'], ['La Boussole', '✧'], ['L’Ancre', '⚓'], ['Le Phare', '✹'], ['La Rose des vents', '✵'], ['Le Sextant', '◬'], ['La Couronne', '♛'], ['Le Lion', '♌']];
function sealFor(name) { if (SEALS[name]) return SEALS[name]; let h = 0; for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) | 0; return GENERIC[Math.abs(h) % GENERIC.length]; }
const GRADES = [[0, 'Mousse'], [.5, 'Matelot'], [.65, 'Timonier'], [.8, 'Lieutenant'], [.9, 'Capitaine']];
const PORTS = [[0, 'Nice'], [60, 'Villefranche'], [150, 'Gênes'], [300, 'Livourne'], [500, 'Naples'], [750, 'Messine'], [1050, 'La Valette'], [1400, 'Le Pirée'], [1800, 'Rhodes'], [2300, 'Alexandrie'], [2900, 'Constantinople'], [3600, 'Jérusalem']];
const MARKS = [10, 25, 50, 100, 200, 365, 500, 1000];
const FLOOR = 4; // cases pour qu'un jour soit tenu
const startKey = () => (S.created || new Date().toISOString()).slice(0, 10);
const nChecks = k => Object.values(S.checks[k] || {}).filter(Boolean).length;
const MEAL = { c: 'cuisiné', d: 'dehors' };
function meals(k) { S.meals = S.meals || {}; if (!S.meals[k]) { const on = (S.checks[k] || {}).cuisine; S.meals[k] = on ? { m: 'c', s: 'c' } : { m: '', s: '' }; } return S.meals[k]; }
function outings(k) { let n = 0; for (let i = 0; i < 7; i++) { const d = (S.meals || {})[key(addD(parse(k), -i))]; if (d) n += (d.m === 'd') + (d.s === 'd'); } return n; }
function setMeal(k, w, v) { const m = meals(k), c = S.checks[k] = S.checks[k] || {}; m[w] = v; c.cuisine = !!(m.m && m.s && (m.m === 'c' || m.s === 'c')); }
const mealW = x => /soir/i.test(x.repas) ? 's' : 'm';
function mealTileRO(t, ck) { const m = meals(t), l = v => v === 'c' ? 'cuisiné' : v === 'd' ? 'dehors' : 'à faire';
  return `<a class="habit${ck.cuisine ? ' on' : ''}" href="#courses" data-goj><span class="box"></span><span>Cuisine midi et soir<small class="sub" style="display:block">Midi ${l(m.m)} · soir ${l(m.s)}</small></span></a>`; }
function mealTile(t, ck) {
  const m = meals(t), chip = (w, l) => `<button class="mchip${m[w] ? ' ' + m[w] : ''}" data-meal="${w}"><b>${l}</b><small>${MEAL[m[w]] || 'à faire'}</small></button>`, o = outings(t);
  return `<div class="habit meal${ck.cuisine ? ' on' : ''}"><span class="box"></span><span>Cuisine midi et soir<small class="sub" style="display:block">Toucher : cuisiné, puis dehors${o ? ' · ' + o + ' dehors sur 7 j' : ''}</small><span class="mchips">${chip('m', 'Midi')}${chip('s', 'Soir')}</span></span></div>`;
}
const held = k => nChecks(k) >= FLOOR;
function chain() { // « jamais deux jours de suite » : jours écoulés depuis le dernier double manquement
  const st = startKey(); let n = 0, miss = 0;
  for (let d = addD(new Date(), -1); key(d) >= st; d = addD(d, -1)) {
    if (held(key(d))) { miss = 0; n++; } else if (++miss >= 2) { n--; break; } else n++;
  }
  return { n: Math.max(0, n) + (held(today()) ? 1 : 0) };
}
function regularity(days) {
  const st = startKey(), t = today(); let kept = 0, tot = 0;
  for (let i = 1; i <= days; i++) { const k = key(addD(new Date(), -i)); if (k < st) break; tot++; if (held(k)) kept++; }
  if (held(t)) { kept++; tot++; }
  return { kept, tot, rate: tot ? kept / Math.max(tot, 7) : 0 };
}
function grade() { const r = regularity(28); let g = GRADES[0]; GRADES.forEach(x => { if (r.rate >= x[0]) g = x; }); const i = GRADES.indexOf(g), nx = GRADES[i + 1]; return { name: g[1], r, next: nx ? nx[1] : null, need: nx ? Math.round(nx[0] * 100) : null }; }
function miles() {
  let m = 0; Object.keys(S.checks).forEach(k => m += nChecks(k) * 5 + (held(k) ? 10 : 0));
  m += S.tasks.filter(t => t.done).length * 3; S.projects.forEach(p => p.steps.forEach(s => { if (s.done) m += 8; })); m += (S.log || []).length * 2;
  return m;
}
function port(m) { let i = 0; PORTS.forEach((p, j) => { if (m >= p[0]) i = j; }); return { here: PORTS[i], next: PORTS[i + 1] }; }
function counters() { const c = {}; S.habits.forEach(h => c[h.id] = 0); Object.values(S.checks).forEach(d => Object.keys(d).forEach(k => { if (d[k] && k in c) c[k]++; })); return c; }
function word(h) { return { lever: 'levers à 7 h', priere: 'prières du matin', sport: 'jours à bouger', courses: 'courses faites', cuisine: 'jours cuisinés', arret: 'arrêts à 22 h 30' }[h.id] || h.label.toLowerCase(); }
function promises() { // engagements datés envers moi-même sur 28 jours
  const lim = key(addD(new Date(), -28)), t = today(); let kept = 0, late = 0, open = 0;
  S.tasks.filter(x => x.due && x.due >= lim && x.due < t && !x.expired).forEach(x => { if (x.done && (x.doneAt || '').slice(0, 10) <= x.due) kept++; else if (x.done) late++; else open++; });
  return { kept, late, open };
}
function awardSeals() { // sceaux d'habitude, attribués automatiquement aux paliers
  const c = counters(); let got = [];
  if (false) S.habits.forEach(h => MARKS.forEach(m => { const id = 'h:' + h.id + ':' + m; if (c[h.id] >= m && !S.seals.some(z => z.id === id)) { const z = { id, name: m + ' ' + word(h), glyph: String(m), at: new Date().toISOString() }; S.seals.push(z); got.push(z); } }));
  const ch = chain().n; [7, 30, 100, 365].forEach(m => { const id = 'c:' + m; if (ch >= m && !S.seals.some(z => z.id === id)) { const z = { id, name: m + ' jours de cap tenu', glyph: '✠', at: new Date().toISOString() }; S.seals.push(z); got.push(z); } });
  return got;
}
const wax = (g, on, big) => `<span class="wax${on ? '' : ' off'}${big ? ' big' : ''}">${esc(g)}</span>`;

const RULES = [ // Jordan B. Peterson : 12 Rules for Life (2018) et Beyond Order (2021)
  ['Stand up straight with your shoulders back', '12 Rules for Life, 1'],
  ['Treat yourself like someone you are responsible for helping', '12 Rules for Life, 2'],
  ['Make friends with people who want the best for you', '12 Rules for Life, 3'],
  ['Compare yourself to who you were yesterday, not to who someone else is today', '12 Rules for Life, 4'],
  ['Do not let your children do anything that makes you dislike them', '12 Rules for Life, 5'],
  ['Set your house in perfect order before you criticize the world', '12 Rules for Life, 6'],
  ['Pursue what is meaningful (not what is expedient)', '12 Rules for Life, 7'],
  ['Tell the truth — or, at least, don’t lie', '12 Rules for Life, 8'],
  ['Assume that the person you are listening to might know something you don’t', '12 Rules for Life, 9'],
  ['Be precise in your speech', '12 Rules for Life, 10'],
  ['Do not bother children when they are skateboarding', '12 Rules for Life, 11'],
  ['Pet a cat when you encounter one on the street', '12 Rules for Life, 12'],
  ['Do not carelessly denigrate social institutions or creative achievement', 'Beyond Order, I'],
  ['Imagine who you could be, and then aim single-mindedly at that', 'Beyond Order, II'],
  ['Do not hide unwanted things in the fog', 'Beyond Order, III'],
  ['Notice that opportunity lurks where responsibility has been abdicated', 'Beyond Order, IV'],
  ['Do not do what you hate', 'Beyond Order, V'],
  ['Abandon ideology', 'Beyond Order, VI'],
  ['Work as hard as you possibly can on at least one thing and see what happens', 'Beyond Order, VII'],
  ['Try to make one room in your home as beautiful as possible', 'Beyond Order, VIII'],
  ['If old memories still upset you, write them down carefully and completely', 'Beyond Order, IX'],
  ['Plan and work diligently to maintain the romance in your relationship', 'Beyond Order, X'],
  ['Do not allow yourself to become resentful, deceitful, or arrogant', 'Beyond Order, XI'],
  ['Be grateful in spite of your suffering', 'Beyond Order, XII']
];
const monthLib = () => { const m = today().slice(0, 7); return (S.lib || []).filter(x => x.mois === m); };
function ofDay() {
  const t = today(), doy = Math.floor((parse(t) - parse(t.slice(0, 4) + '-01-01')) / DAY), d = Number(t.slice(8));
  const lib = monthLib(), works = lib.filter(x => x.type === 'oeuvre'), qs = lib.filter(x => x.type === 'citation');
  const q = qs.length ? [qs[(d - 1) % qs.length].texte, qs[(d - 1) % qs.length].auteur] : QUOTES[doy % QUOTES.length];
  const w = works.length ? works[(d - 1) % works.length] : null;
  return { q, w, r: RULES[doy % RULES.length], line: POSTER[doy % POSTER.length] };
}
function seed() {
  const n = new Date().toISOString(), s = (title, done) => ({ id: uid(), title, done: !!done, created: n, touched: n });
  const P = (name, obj, sert, steps, status, wake) => ({ id: uid(), name, obj, sert, status: status || 'actif', wake: wake || null, created: n, steps: steps.map(t => typeof t === 'string' ? s(t) : s(t[0], t[1])) });
  return {
    v: 1, created: n,
    settings: { sheetId: '175U6FP2UEZeewCtX9EBxgMjZ2L1gdKn6L2BcvChtz6s', point: true },
    habits: HABITS.map(h => Object.assign({}, h)),
    prayer: PRAYER,
    checks: {},
    projects: [
      P('Sommeil', 'Corps', 'être fiable pour moi-même', [['Régler les alarmes 7 h et 22 h 30', true], 'Choisir un endroit hors de la chambre pour le téléphone', 'Tenir 7 levers à 7 h d’affilée']),
      P('Cuisine', 'Corps', 'discipline, santé, amour-propre', ['Faire les courses du jour avec la liste', 'Cuisiner midi et soir trois jours d’affilée', 'Noter le repas du samedi dans le Journal']),
      P('Sport', 'Corps', 'discipline, 90 kg, amour-propre', ['Retourner au Fitness Park lundi', 'Tenir trois séances dans la semaine', 'Me peser une fois par semaine']),
      P('Code de la route', 'Bonus', 'autonomie → cabinet et Pradal', ['Demander le numéro NEPH sur France Titres', 'Acheter le Code de la route Michelin 2026', 'Faire 20 séries d’entraînement', 'Réserver l’examen']),
      P('DEC — écrits du 4 mai', 'Expert-comptable', 'cabinet → nourrir les miens → Pradal', ['Vérifier les dates d’inscription 2027', 'S’inscrire avant le 28 février'], 'sommeil', '2027-01-05'),
      P('Russe', 'Esprit', 'me développer', ['Test de niveau avec Claude'], 'sommeil', null),
      P('Lecture', 'Esprit', 'me développer', ['Choisir le prochain livre'], 'sommeil', null),
      P('Pradal', 'Patrimoine', 'transmettre', ['État des lieux des bâtiments avec papa'], 'sommeil', null),
      P('NPT', 'Engagement', 'servir', ['Reprendre contact avec le bureau'], 'sommeil', null),
      P('Court-métrage', 'Créatif', 'créer', ['Structure des huit épisodes'], 'sommeil', null),
      P('Immobilier', 'Patrimoine', 'bâtir', ['Définir l’enveloppe d’achat'], 'sommeil', null)
    ],
    tasks: [
      { id: uid(), title: '8 h 30 : appeler la Dre Teneur (médecin traitant)', due: '2026-12-09', remindAt: '2026-12-09T08:20', mode: 'sonnerie', note: 'Fiche et bouton Appeler : https://maps.google.com/maps?cid=18391890398992215955', done: false, created: n, touched: n },
      { id: uid(), title: 'Si non : appeler la Dre Guerville (avant 13 h)', due: '2026-12-09', note: 'https://maps.google.com/maps?cid=6454126466594197212', done: false, created: n, touched: n },
      { id: uid(), title: 'Si non : appeler le Dr Tetart (jeudi 8 h 30)', due: '2026-12-10', note: 'https://maps.google.com/maps?cid=18165231348960455273', done: false, created: n, touched: n }
    ],
    inbox: [], envies: [], notes: [], shop: [], imported: {}, unseen: 0, log: []
  };
}
let S;
try { S = JSON.parse(localStorage.getItem(STORE)); } catch (e) { S = null; }
if (!S || S.v !== 1) S = seed();
if (S.habits.some(h => h.id === 'sortie')) S.habits = HABITS.map(h => Object.assign({}, h));
if (!S.prayer || (S.prayerV || 1) < 2) { S.prayer = PRAYER; S.prayerV = 2; }
if (!S.news) S.news = [];
S.habits.forEach(h => { if (h.id === 'sport') { h.label = 'Bouger'; delete h.hint; } });
if (!S.lib) S.lib = [];
if (!S.recipes) S.recipes = [];
// L'étape « Noter le repas du samedi dans le Journal » est remplacée par le retour après le repas.
S.projects.forEach(p => { p.steps = p.steps.filter(x => !(/^Noter le repas du samedi dans le Journal/.test(x.title) && !x.done)); });
if (S.journal) S.recipes.forEach(x => { const f = S.journal[x.jour + '|' + x.repas]; if (f && f.reussite && !(S.cookbook || {})[x.jour + '|' + x.repas]) { S.cookbook = S.cookbook || {}; const r = Object.assign({}, x); S.cookbook[x.jour + '|' + x.repas] = Object.assign(r, { fb: { reussite: f.reussite, temps: f.temps, refaire: f.refaire || '', notes: f.notes || '' } }); } });
// Une recette déjà reçue pour aujourd'hui ou plus tard n'est jamais perdue si le tableur ne l'a plus.
function mergeRecipes(old, fresh) { const t = today(), have = new Set(fresh.map(r => r.jour)); return (old || []).filter(r => r.jour >= t && !have.has(r.jour)).concat(fresh).sort((a, b) => (a.jour + a.repas).localeCompare(b.jour + b.repas)); }
if ((S.stepsV || 1) < 2) {
  const A = t => ({ title: t }), J = (t, habit, need, window) => ({ title: t, kind: 'jalon', habit, need, window }), C = (t, target) => ({ title: t, kind: 'compteur', target, count: 0 });
  const PLAN = {
    'Sommeil': [A('Régler les alarmes 7 h et 22 h 30'), A('Choisir un endroit hors de la chambre pour le téléphone'), J('7 levers à 7 h sur 10 jours', 'lever', 7, 10), J('7 arrêts à 22 h 30 sur 10 jours', 'arret', 7, 10), J('21 levers à 7 h sur 28 jours', 'lever', 21, 28)],
    'Cuisine': [J('Cuisiner midi et soir 5 jours sur 7', 'cuisine', 5, 7), A('Noter le repas du samedi dans le Journal'), J('Cuisiner midi et soir 20 jours sur 28', 'cuisine', 20, 28)],
    'Sport': [A('Retourner au Fitness Park lundi'), C('Séances au Fitness Park', 12), J('Bouger 6 jours sur 7', 'sport', 6, 7), C('Pesées hebdomadaires', 4)],
    'Code de la route': [A('Demander le numéro NEPH sur France Titres'), A('Acheter le Code de la route Michelin 2026'), C('Séries d’entraînement', 20), A('Réserver l’examen')]
  };
  S.projects.forEach(p => { const pl = PLAN[p.name]; if (!pl) return; const old = p.steps; p.steps = pl.map(x => { const o = old.find(z => z.title === x.title); return Object.assign({ id: uid(), done: false, created: new Date().toISOString() }, x, o ? { id: o.id, done: o.done, doneAt: o.doneAt } : {}); }); });
  S.stepsV = 2;
}
autoJalons();
if (!S.seals) S.seals = [];
S.projects.forEach(p => { if (!p.seal) p.seal = sealFor(p.name); });
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { toast('Enregistrement impossible sur cet appareil'); } scheduleRelay(); };
save();

/* ---------- interface de base ---------- */
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), 2200); };
let sheetSubmit = null;
function openSheet(html, onSubmit) {
  $('#sheet').innerHTML = html; $('#overlay').hidden = false; sheetSubmit = onSubmit || null;
  const f = $('#sheet').querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 60);
}
function closeSheet() { wakeOff(); $('#overlay').hidden = true; $('#sheet').innerHTML = ''; sheetSubmit = null; }
$('#overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeSheet(); });
const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
const modeOptions = sel => Object.entries(MODES).map(([k, v]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${v}</option>`).join('');

/* ---------- rappels ---------- */
const Cap = window.Capacitor;
const native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
const LN = native ? ((Cap.Plugins && Cap.Plugins.LocalNotifications) || (Cap.registerPlugin && Cap.registerPlugin('LocalNotifications'))) : null;
const nid = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) % 2000000000 + 1; };
let permAsked = false;
async function ensurePerm() {
  if (!LN) return false;
  try { let p = await LN.checkPermissions(); if (p.display !== 'granted' && !permAsked) { permAsked = true; p = await LN.requestPermissions(); } return p.display === 'granted'; } catch (e) { return false; }
}
async function initNotif() {
  if (!LN) return;
  const ch = [
    { id: 'sonnerie', name: 'Rappels — sonnerie', importance: 5, vibration: true },
    { id: 'cloche', name: 'Rappels — cloche', importance: 5, sound: 'cloche.wav', vibration: true },
    { id: 'vibreur', name: 'Rappels — vibreur seul', importance: 4, sound: 'silence.wav', vibration: true },
    { id: 'discret', name: 'Rappels — discret', importance: 2, vibration: false }
  ];
  for (const c of ch) { try { await LN.createChannel(Object.assign({ description: 'Compas', visibility: 1 }, c)); } catch (e) {} }
  try { LN.addListener('localNotificationActionPerformed', () => { location.hash = '#aujourdhui'; }); } catch (e) {}
  schedulePoint();
}
async function notifyAt(id, title, body, at, mode, repeatsDaily) {
  if (LN) {
    if (!(await ensurePerm())) return;
    try { await LN.cancel({ notifications: [{ id }] }); } catch (e) {}
    const schedule = repeatsDaily ? { on: { hour: at.getHours(), minute: at.getMinutes() }, allowWhileIdle: true } : { at, allowWhileIdle: true };
    if (!repeatsDaily && at.getTime() < Date.now()) return;
    try { await LN.schedule({ notifications: [{ id, title, body, schedule, channelId: mode || 'sonnerie' }] }); } catch (e) { toast('Rappel non programmé'); }
  } else if ('Notification' in window && !repeatsDaily) {
    const ms = at.getTime() - Date.now(); if (ms < 0 || ms > 12 * 3600e3) return;
    if (Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) {} }
    if (Notification.permission === 'granted') { (window.__wt = window.__wt || {}); clearTimeout(window.__wt[id]); window.__wt[id] = setTimeout(() => { try { new Notification(title, { body, icon: 'icon-192.png' }); } catch (e) {} }, ms); }
  }
}
async function cancelNotif(id) { if (window.__wt && window.__wt[id]) { clearTimeout(window.__wt[id]); delete window.__wt[id]; } if (LN) { try { await LN.cancel({ notifications: [{ id }] }); } catch (e) {} } }
function scheduleTask(t) {
  const id = nid(t.id);
  if (!t.remindAt || t.done) return cancelNotif(id);
  notifyAt(id, t.title, 'Compas · rappel', new Date(t.remindAt), t.mode);
}
function scheduleWake(p) {
  const id = nid('wake' + p.id);
  if (p.status !== 'sommeil' || !p.wake) return cancelNotif(id);
  const at = parse(p.wake); at.setHours(9, 0, 0, 0);
  notifyAt(id, p.name + ' se réveille', 'Le projet sort de sommeil aujourd’hui.', at, 'cloche');
}
function schedulePoint() {
  const id = nid('point1845');
  if (!S.settings.point) return cancelNotif(id);
  const at = new Date(); at.setHours(18, 45, 0, 0);
  notifyAt(id, 'Point de 18 h 45', 'Cinq minutes pour trier tes notes.', at, 'cloche', true);
}

/* ---------- logique ---------- */
const active = () => S.projects.filter(p => p.status === 'actif');
const nextStep = p => p.steps.find(s => !s.done);
const nextAction = p => p.steps.find(s => !s.done && (!s.kind || s.kind === 'action'));
function jalonCount(st) { let n = 0; for (let i = 0; i < st.window; i++) { if ((S.checks[key(addD(new Date(), -i))] || {})[st.habit]) n++; } return n; }
function stepProgress(st) { if (st.kind === 'jalon') return [Math.min(jalonCount(st), st.need), st.need]; if (st.kind === 'compteur') return [Math.min(st.count || 0, st.target), st.target]; return null; }
function autoJalons() { // valide seuls les jalons atteints ; renvoie ceux qui viennent de l'être
  const got = [];
  S.projects.forEach(p => p.steps.forEach(st => { if (st.kind === 'jalon' && !st.done && jalonCount(st) >= st.need) { st.done = true; st.doneAt = new Date().toISOString(); got.push(st); const id = 'j:' + st.id; if (!S.seals.some(z => z.id === id)) S.seals.push({ id, name: st.title, glyph: String(st.need), at: st.doneAt }); } }));
  return got;
}
const kindLbl = st => st.kind === 'jalon' ? `${stepProgress(st)[0]}/${st.need} sur ${st.window} jours · se valide seul` : st.kind === 'compteur' ? `${stepProgress(st)[0]}/${st.target}` : '';
const age = x => Date.now() - new Date(x.touched || x.created).getTime();
function staleItems() {
  const out = [];
  active().forEach(p => { const s = nextStep(p); if (s && age(s) > STALE) out.push({ kind: 'step', p, s, title: s.title }); });
  S.tasks.forEach(t => { if (!t.done && age(t) > STALE && (!t.due || t.due < today())) out.push({ kind: 'task', t, title: t.title }); });
  return out;
}
const triCount = () => S.inbox.length + staleItems().length;
function wakeDue() {
  const t = today(); let n = 0;
  S.projects.forEach(p => { if (p.status === 'sommeil' && p.wake && p.wake <= t) { p.status = 'actif'; p.wake = null; p.steps.forEach(s => { s.touched = new Date().toISOString(); }); n++; } });
  if (n) { save(); toast(n === 1 ? 'Un projet sort de sommeil' : n + ' projets sortent de sommeil'); }
}
const touch = x => { x.touched = new Date().toISOString(); };
const findTask = id => S.tasks.find(t => t.id === id);
const findProj = id => S.projects.find(p => p.id === id);

/* ---------- synchronisation (tableur publié) ---------- */
function csv(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const h = (rows.shift() || []).map(x => x.trim().toLowerCase());
  return rows.filter(r => r.some(x => x.trim())).map(r => Object.fromEntries(h.map((k, i) => [k, (r[i] || '').trim()])));
}
async function fetchTab(id, tab) {
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return csv(await r.text());
}
let syncing = false;
async function sync(manual) {
  const id = S.settings.sheetId; if (!id || syncing) { if (manual && !id) toast('Aucun tableur relié (Réglages)'); return; }
  if (!navigator.onLine) { if (manual) toast('Pas de réseau : la liste locale reste disponible'); return; }
  syncing = true; let added = 0;
  try {
    const old = key(addD(new Date(), -2));
    const rowsC = await fetchTab(id, 'Courses'), seen = new Set();
    for (const r of rowsC) {
      const ext = 'c:' + (r.id || r.jour + r.article); if (!r.article) continue; seen.add(ext);
      if (S.imported[ext]) { const x = S.shop.find(z => z.ext === ext); if (x && !x.done) Object.assign(x, { name: r.article, qty: r.quantite || '', aisle: r.rayon || '', price: r.prix || '', note: r.note || '', day: r.jour || null }); continue; }
      S.imported[ext] = 1; if (r.jour && r.jour < old) continue;
      S.shop.push({ id: uid(), ext, name: r.article, qty: r.quantite || r['quantité'] || '', aisle: r.rayon || '', price: r.prix || '', note: r.note || '', day: r.jour || null, done: false });
      added++; S.news.push({ k: 'Courses', t: r.article + (r.quantite ? ' · ' + r.quantite : ''), d: r.jour || '' });
    }
    if (rowsC.length) S.shop = S.shop.filter(x => !x.ext || x.done || seen.has(x.ext));
    for (const r of await fetchTab(id, 'Taches').catch(() => [])) {
      const ext = 't:' + (r.id || r.titre); if (!r.titre || S.imported[ext]) continue;
      S.imported[ext] = 1; const n = new Date().toISOString();
      const t = { id: uid(), ext, title: r.titre, due: r.date || null, remindAt: r.date && r.heure ? r.date + 'T' + r.heure.replace('h', ':').padStart(5, '0') : null, mode: r.mode || 'sonnerie', note: r.note || '', done: false, created: n, touched: n, src: 'claude' };
      S.tasks.push(t); scheduleTask(t); added++; S.news.push({ k: 'Tâche', t: r.titre, d: r.date || '' });
    }
    const rowsB = await fetchTab(id, 'Bibliotheque').catch(() => []);
    if (rowsB.length) S.lib = rowsB.filter(r => r.mois && r.type).map(r => ({ mois: r.mois, type: r.type, titre: r.titre || '', auteur: r.auteur || '', texte: r.texte || '', image: r.image || '' }));
    const rowsR = await fetchTab(id, 'Recettes').catch(() => []);
    if (rowsR.length) S.recipes = mergeRecipes(S.recipes, rowsR.filter(r => r.jour && (r.lien || r.etapes)).map(r => ({ jour: r.jour, repas: r.repas || '', titre: r.titre || '', lien: r.lien || '', note: r.note || '', duree: r.duree || '', ingredients: r.ingredients || '', etapes: r.etapes || '', reussi: r.reussi || '', piege: r.piege || '', conserver: r.conserver || '', anecdote: r.anecdote || '' })));
    S.lastSync = new Date().toISOString();
    if (added) { S.unseen = (S.unseen || 0) + added; if (manual) toast(added + ' ajout' + (added > 1 ? 's' : '') + ' de Claude'); }
    else if (manual) toast('À jour');
    save(); render();
  } catch (e) { if (manual) toast('Synchronisation impossible (' + e.message + ')'); }
  syncing = false;
}

/* ---------- vues ---------- */
const ROSE = '<svg class="rose" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="25" stroke-opacity=".5"/><path d="M32 4 37 27 60 32 37 37 32 60 27 37 4 32 27 27Z"/><path d="M32 18 34 30 46 32 34 34 32 46 30 34 18 32 30 30Z" stroke-opacity=".7"/></svg>';
// Une tâche posée par Claude (menu de la semaine…) qui a plus de 2 jours de retard se range seule : elle ne compte pas comme parole non tenue.
function expireClaude() { const lim = key(addD(new Date(), -2)); let n = 0; S.tasks.forEach(x => { if (x.src === 'claude' && !x.done && !x.expired && x.due && x.due < lim) { x.expired = true; n++; } }); if (n) save(); }
function vToday() {
  const t = today(), doy = Math.floor((parse(t) - parse(t.slice(0, 4) + '-01-01')) / DAY), ck = S.checks[t] || {};
  const od = ofDay();
  expireClaude();
  const due = S.tasks.filter(x => !x.done && !x.expired && x.due && x.due <= t).sort((a, b) => (a.due + (a.remindAt || '')).localeCompare(b.due + (b.remindAt || '')));
  const loose = S.tasks.filter(x => !x.done && !x.expired && !x.due).slice(0, 3);
  const doneToday = S.tasks.filter(x => x.done && (x.doneAt || '').slice(0, 10) === t);
  const steps = active().map(p => [p, nextAction(p)]).filter(([, s]) => s);
  const nt = triCount();
  return `${nt ? `<a class="inbox" href="#trier"><span>${nt} note${nt > 1 ? 's' : ''} à trier</span><span>→</span></a>` : ''}
  <div class="muse">${od.w && od.w.image ? `<img class="muse-hero" src="${esc(od.w.image)}" alt="${esc(od.w.titre)}" data-zoom="today" onerror="this.remove()">` : ''}<div>${od.w ? `<span class="wt">${esc(od.w.titre)} · ${esc(od.w.auteur.split(',')[0])}</span>` : ''}<div class="line">${esc(od.line)}</div><q>${esc(od.q[0])}</q><cite>${esc(od.q[1])}</cite><span class="rule">Rule of the day: ${esc(od.r[0])}</span><a class="sub" href="#biblio" style="display:inline-block;margin-top:8px;color:var(--gold)">Bibliothèque du mois →</a></div></div>
  <section class="sec"><div class="sec-h">Fondations<small>${Object.values(ck).filter(Boolean).length}/${S.habits.length}</small></div>
    <div class="grid2">${S.habits.map(h => h.id === 'cuisine' ? mealTileRO(t, ck) : `<button class="habit${ck[h.id] ? ' on' : ''}" ${h.prayer ? 'data-prayer' : `data-habit="${esc(h.id)}"`} aria-pressed="${!!ck[h.id]}"><span class="box"></span><span>${esc(h.label)}${h.prayer ? '<small class="sub" style="display:block">Toucher pour la lire</small>' : ''}${h.hint ? `<small class="sub" style="display:block">${esc(h.hint)}</small>` : ''}</span></button>`).join('')}</div><button class="linkish" data-yesterday>Oubli d’hier ?</button></section>
  <section class="sec"><div class="sec-h">À faire</div>
    ${due.concat(loose).concat(doneToday).map(taskRow).join('') || '<div class="empty">Rien d’échu aujourd’hui.</div>'}</section>
  <section class="sec"><div class="sec-h">Prochaines étapes</div>
    ${steps.map(([p, s]) => `<div class="card"><div class="row"><button class="chk" data-step="${p.id}|${s.id}" aria-label="Étape faite"><span class="box"></span></button><div class="grow" data-open="${p.id}"><span class="t">${esc(s.title)}</span><span class="sub">${esc(p.name)}${s.due ? ` · <span class="${s.due < today() ? 'warn' : ''}">prévu ${esc(frDay(s.due, { weekday: 'short', day: 'numeric', month: 'short' }))}</span>` : ' · sert : ' + esc(p.sert)}</span></div></div></div>`).join('') || '<div class="empty">Aucun projet actif.</div>'}</section>`;
}
const lines = t => String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
// Journal de cuisine : le retour se donne dans la fiche, le relais l'écrit dans « Suivi des recettes » › Journal.
const fbKey = x => x.jour + '|' + x.repas;
function fbRepas(x) { const d = frDay(x.jour, { weekday: 'long' }); return d.charAt(0).toUpperCase() + d.slice(1) + ' ' + (x.repas || '').toLowerCase(); }
// Bibliothèque des recettes réalisées : toute recette qui a reçu un retour y est gardée, avec ce retour.
function keepRecipe(x, f) { S.cookbook = S.cookbook || {}; const r = Object.assign({}, x); delete r.fb; S.cookbook[fbKey(x)] = Object.assign(r, { fb: { reussite: f.reussite, temps: f.temps, refaire: f.refaire || '', notes: f.notes || '' }, keptAt: new Date().toISOString() }); }
async function sendJournal(manual) {
  const u = S.settings.relayUrl, tk = S.settings.relayToken, list = Object.values(S.journal || {}).filter(f => f.pending);
  if (!list.length) return true; if (!u || !tk) { if (manual) toast('Relais non configuré (Réglages)'); return false; }
  try {
    if (!(S.relayV >= 3)) { const g = await fetch(u + (u.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(tk)).then(r => r.json()).catch(() => ({})); S.relayV = +g.version || 0; save(); if (S.relayV < 3) { if (manual) toast('Relais à mettre à jour (version 3) : retour gardé en attente'); return false; } }
    const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: tk, type: 'journal', entries: list.map(f => ({ date: f.date, repas: f.repas, recette: f.recette, temps: f.temps, reussite: f.reussite, refaire: f.refaire || '', notes: f.notes || '' })) }) });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) { if (manual) toast(j.error === 'version' ? 'Relais à mettre à jour' : 'Refusé par le relais'); return false; }
    const now = new Date().toISOString(); list.forEach(f => { f.pending = false; f.sentAt = now; }); save(); if (manual) toast('Noté dans le Journal'); return true;
  } catch (e) { if (manual) toast('Pas de réseau : envoi au prochain passage'); return false; }
}
// ——— Fiche recette : liste ou pas à pas, minuteurs avec pause et prochaine alerte ———
const qb = s => s.replace(/(?<![#\d\wÀ-ÿ])(?<!étape\s)(\d+(?:[,.]\d+)?(?:\s?(?:kg|g|ml|cl|L|càs|càc|min|°C|cm|mm|h))?|[½¼¾])(?![\wÀ-ÿ])/g, '<b class="q">$1</b>');
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function parseDur(d) { const h = /(\d+)\s*h/.exec(d || ''), m = /(\d+)\s*min/.exec(d || ''), m2 = /h\s*(\d+)\s*$/.exec(d || ''); return (h ? +h[1] * 60 : 0) + (m ? +m[1] : m2 ? +m2[1] : 0); }
function parseSteps(x) {
  return lines(x.etapes).map(t0 => {
    const tm = t0.match(/⏱\s*(\d+)\s*min(?:\s*\[([^\]]+)\])?/), min = tm ? +tm[1] : 0;
    const alerts = tm && tm[2] ? tm[2].split(';').map(a => a.match(/^\s*(\d+)\s*:\s*(.+?)\s*$/)).filter(Boolean).map(a => [+a[1], a[2]]) : [];
    const t = t0.replace(/\s*\[[^\]]*\]/, '').replace(/\s*⏱\s*\d+\s*min/, ''), m = t.match(/^([^:]{2,40})\s:\s(.*)$/);
    return { title: m ? m[1] : '', body: m ? m[2] : t, min, alerts };
  });
}
const KA = native ? ((Cap.Plugins && Cap.Plugins.KeepAwake) || (Cap.registerPlugin && Cap.registerPlugin('KeepAwake'))) : null;
async function wakeOn() { if (KA) { try { await KA.keepAwake(); return; } catch (e) {} } try { if ('wakeLock' in navigator && !window.__wl) { window.__wl = await navigator.wakeLock.request('screen'); window.__wl.addEventListener('release', () => { window.__wl = null; }); } } catch (e) {} }
function wakeOff() { if (KA) { try { KA.allowSleep(); } catch (e) {} } try { if (window.__wl) window.__wl.release(); } catch (e) {} window.__wl = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && document.querySelector('#sheet .recipe-full')) wakeOn(); });
document.addEventListener('input', e => { if (e.target.id !== 'cbq') return; const q = e.target.value.trim().toLowerCase(); document.querySelectorAll('#cbl [data-cbt]').forEach(b => { b.hidden = !!q && !b.dataset.cbt.includes(q); }); });

// ——— Cuisine : trois onglets (Aujourd'hui · Courses · Recettes) et recette en plein écran ———
const rKey = (x, fresh) => (fresh ? 'cb:' : 'r:') + x.jour + ':' + x.repas;
const rState = x => (S.rdone || {})[rKey(x)] || {};
const hm = min => min >= 60 ? Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') : min + ' min';
const stars = n => '★'.repeat(n || 0) + '☆'.repeat(5 - (n || 0));
function cuisineCard() {
  const r = (S.recipes || []).filter(x => x.jour === today());
  if (!r.length) return '<div class="empty">Pas de recette prévue aujourd’hui.</div>';
  return `<div class="meals">${r.map(x => {
    const i = S.recipes.indexOf(x), st = rState(x), f = (S.journal || {})[fbKey(x)] || {}, P = recipeSteps(x).P;
    let status = `${x.duree ? esc(x.duree) : ''}`, act = `<button class="btn gold" data-recipe="${i}">Commencer</button>`;
    if (st.start && !st.end) { status = `En cours · étape ${Math.max(1, st.cur + 2)} sur ${P.length + 2}`; act = `<button class="btn gold" data-recipe="${i}">Reprendre</button>`; }
    if (st.end && !f.sentAt && !f.pending) { status = `Cuisiné en ${hm(f.temps || 0)}`; act = `<button class="btn gold" data-fbopen="${i}">Ton retour</button><button class="btn" data-recipe="${i}">Revoir</button>`; }
    if (f.sentAt || f.pending) { status = `<span class="stars">${stars(f.reussite)}</span>${f.temps ? ' · ' + hm(f.temps) : ''}`; act = `<button class="btn" data-recipe="${i}">Revoir</button>`; }
    if (!x.etapes) act = x.lien ? `<a class="btn" href="${esc(x.lien)}" target="_blank" rel="noopener">Ouvrir</a>` : '';
    const mv = meals(today())[mealW(x)], alt = !st.start && !(f.sentAt || f.pending) ? `<div class="alt"><button class="linkish${mv === 'c' ? ' on' : ''}" data-mset="${mealW(x)}|c">Cuisiné sans la fiche</button><button class="linkish${mv === 'd' ? ' on' : ''}" data-mset="${mealW(x)}|d">Pris dehors</button></div>` : '';
    if (!st.start && mv === 'd') { status = 'Pris dehors'; act = ''; }
    if (!st.start && mv === 'c') { status = 'Cuisiné sans la fiche'; act = ''; }
    return `<div class="meal"><span class="lbl">${esc(x.repas)}</span><b>${esc(x.titre)}</b><span class="sub">${status}</span>${act ? `<div class="btns">${act}</div>` : ''}${alt}</div>`;
  }).join('')}</div>`;
}
function vRecettes() {
  const all = Object.entries(S.cookbook || {}).sort((a, b) => (b[1].jour + b[1].repas).localeCompare(a[1].jour + a[1].repas));
  if (!all.length) return `<div class="empty">Aucune recette réalisée pour l’instant. Une recette arrive ici quand tu donnes ton retour, après le repas.</div>`;
  return `<input type="search" id="cbq" class="cbq" placeholder="Chercher : poulet, ratatouille…">
  <div class="cbl" id="cbl">${all.map(([k, r]) => `<button class="cbi" data-cb="${esc(k)}" data-cbt="${esc((r.titre + ' ' + (r.ingredients || '')).toLowerCase())}"><b>${esc(r.titre)}</b><span class="sub"><span class="stars">${stars(r.fb.reussite)}</span> · ${esc(frDay(r.jour, { day: 'numeric', month: 'short' }))}${r.fb.temps ? ' · ' + hm(r.fb.temps) : ''}${r.fb.refaire === 'Oui' ? ' · à refaire' : ''}</span></button>`).join('')}</div>`;
}

// Étapes : « Sortir et peser » devient l'écran des ingrédients ; « Réussi si » et « Piège » vont à l'étape qui en parle.
const nrm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const STOP = new Set('apres avant avec dans pendant quand cette cette leurs plus pour sans sous sont tout toute tous elle elles doit encore entre comme alors'.split(' '));
const words = t => new Set(nrm(t).split(/[^a-z]+/).filter(w => w.length >= 5 && !STOP.has(w)));
function bestStep(text, P) { const w = words(text); let best = -1, sc = 0; P.forEach((p, j) => { const s = [...words(p.title + ' ' + p.body)].filter(z => w.has(z)).length; if (s >= sc && s > 0) { sc = s; best = j; } }); return [best, sc]; }
function recipeSteps(x) {
  let P = parseSteps(x), prep = '';
  if (P.length && /^sortir/i.test(P[0].title || P[0].body)) { prep = P[0].body; P = P.slice(1); }
  if (P.length) {
    const [ok, so] = x.reussi ? bestStep(x.reussi, P) : [-1, 0], [ko] = x.piege ? bestStep(x.piege, P) : [-1, 0];
    const okAt = so >= 2 ? ok : P.length - 1, koAt = ko >= 0 ? ko : Math.max(0, P.findIndex(p => p.min) );
    if (x.reussi) P[okAt].ok = x.reussi; if (x.piege) P[koAt].ko = x.piege;
  }
  return { P, prep, ING: lines(x.ingredients) };
}

function recipeSheet(i) { const x = S.recipes[i]; if (x) openRecipe(x); }
function openRecipe(x, fresh) {
  closeRecipe(true);
  const k = rKey(x, fresh); S.rdone = S.rdone || {}; if (fresh) delete S.rdone[k];
  const st = S.rdone[k] = S.rdone[k] || {};
  const { P, prep, ING } = recipeSteps(x), N = P.length, LAST = N; // -2 ouverture, -1 sortir et peser, 0..N-1 étapes, N bon appétit
  if (st.cur == null || st.cur < -2) st.cur = -2;
  const tmr = j => { let v = st['t' + j]; if (typeof v === 'number') v = st['t' + j] = { s: v, p: null, d: 0 }; return v || null; };
  const el = v => (v.p || Date.now()) - v.s - v.d;
  const base = j => 9000 + j * 20, label = j => P[j].title || x.titre;
  const sched = j => { const v = tmr(j), e = el(v), p = P[j];
    if (p.min * 60000 > e) notifyAt(base(j), 'Minuteur : ' + label(j), p.min + ' min écoulées', new Date(Date.now() + p.min * 60000 - e), 'cloche');
    p.alerts.forEach((a, n) => { if (a[0] * 60000 > e) notifyAt(base(j) + 1 + n, a[1], 'À ' + a[0] + ' min (' + label(j) + ')', new Date(Date.now() + a[0] * 60000 - e), 'cloche'); }); };
  const unsched = j => { for (let n = 0; n <= P[j].alerts.length; n++) cancelNotif(base(j) + n); };
  const state = j => { const v = tmr(j); if (!v) return 'idle'; return el(v) >= P[j].min * 60000 ? 'done' : v.p ? 'paused' : 'run'; };
  const nextAl = j => { const e = el(tmr(j)); const a = P[j].alerts.find(a => a[0] * 60000 > e); return a ? [a[0] * 60000 - e, a[1]] : null; };
  const timerUI = (j, mini) => { const p = P[j]; if (!p.min) return ''; const s = state(j);
    if (s === 'idle') return mini ? '' : `<button class="tmr idle" data-tstart="${j}"><span class="tleft">⏱ ${p.min} min</span><span class="thint">Toucher pour lancer</span></button>`;
    return `<button class="tmr ${s}${mini ? ' mini' : ''}" data-tj="${j}" ${s === 'done' ? '' : `data-tpause="${j}"`}>${mini ? `<b class="tl">${esc(label(j))}</b>` : ''}<span class="tleft"></span>${mini ? '' : `<span class="thint">${s === 'done' ? 'Terminé · appui long pour remettre à zéro' : s === 'paused' ? 'En pause · toucher pour reprendre' : 'Toucher pour mettre en pause'}</span>`}<span class="tnext"></span></button>`; };
  const alertsUI = j => P[j].alerts.length ? `<ul class="ralerts" data-aj="${j}">${P[j].alerts.map(a => `<li><span>${a[0]} min</span> ${esc(a[1])}</li>`).join('')}</ul>` : '';
  const finAt = () => { const d = parseDur(x.duree); return d ? new Date(Date.now() + d * 60000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', ' h ') : ''; };
  const screen = c => {
    if (c === -2) return `<span class="kicker">${esc(x.repas)}${x.duree ? ' · ' + esc(x.duree) : ''}</span><h1>${esc(x.titre)}</h1>${x.note ? `<p class="lead">${esc(x.note)}</p>` : ''}${x.anecdote ? `<div class="story"><span class="kicker">Histoire</span><p>${esc(x.anecdote)}</p></div>` : ''}${!st.start && finAt() ? `<p class="sub">En commençant maintenant, à table vers ${finAt()}.</p>` : ''}`;
    if (c === -1) return `<h2>Sortir et peser</h2>${prep ? `<p class="cbody">${qb(esc(prep))}</p>` : ''}<div class="rings">${ING.map((t, j) => `<label class="ring"><input type="checkbox" data-ring="${j}" ${st['i' + j] ? 'checked' : ''}><span>${qb(esc(t))}</span></label>`).join('')}</div>`;
    if (c === LAST) return `<h1>Bon appétit</h1>${x.conserver ? `<div class="tip keep"><b>À garder</b> ${esc(x.conserver)}</div>` : ''}<p class="sub">Touche « Bon appétit » quand tu passes à table : le temps de la recette est noté. Ton retour viendra après le repas.</p>`;
    const p = P[c];
    return `<h2>${esc(p.title || 'Étape ' + (c + 2))}</h2><p class="cbody">${qb(esc(p.body))}</p>${p.ko ? `<div class="tip ko"><b>Piège</b> ${esc(p.ko)}</div>` : ''}${p.ok ? `<div class="tip ok"><b>C’est réussi si</b> ${esc(p.ok)}</div>` : ''}${timerUI(c)}${alertsUI(c)}`;
  };
  const prog = () => { const n = N + 2, at = st.cur + 1; return st.cur < -1 ? '' : `<div class="prog">${Array.from({ length: n }, (_, i) => `<i class="${i < at ? 'on' : i === at ? 'cur' : ''}"></i>`).join('')}</div>`; };
  const nav = () => { const c = st.cur;
    if (c === -2) return `<button class="btn gold wide" data-rnext>${st.start ? 'Reprendre' : 'Commencer'}</button>`;
    if (c === LAST) return `<button class="btn" data-rprev>←</button><button class="btn gold wide" data-rdone>Bon appétit ✓</button>`;
    return `<button class="btn" data-rprev>←</button><button class="btn gold wide" data-rnext>${c === -1 ? 'C’est sorti' : 'Fait'} →</button>`; };
  const strip = () => P.map((_, j) => j).filter(j => j !== st.cur && ['run', 'paused', 'done'].includes(state(j)) && !(state(j) === 'done' && st['s' + j])).map(j => timerUI(j, true)).join('');
  const fs = S.settings.rsize || 0;
  const rp = document.createElement('div'); rp.id = 'rp'; rp.className = 'rp fs' + fs;
  rp.innerHTML = `<header class="rp-h"><button class="ib" data-rclose aria-label="Retour">←</button><span class="rp-t">${esc(x.titre)}</span><button class="ib" data-rsize aria-label="Taille du texte">${['A', 'A+', 'A++'][fs]}</button></header><div class="rp-strip"></div><main class="rp-m"></main><footer class="rp-f"><div class="rp-p"></div><div class="rp-n"></div></footer>`;
  document.body.appendChild(rp); document.body.classList.add('rp-open'); history.pushState({ rp: 1 }, ''); wakeOn();
  const paint = () => { rp.querySelector('.rp-m').innerHTML = `<div class="rp-c">${screen(st.cur)}</div>`; rp.querySelector('.rp-m').scrollTop = 0; rp.querySelector('.rp-p').innerHTML = prog(); rp.querySelector('.rp-n').innerHTML = nav(); rp.querySelector('.rp-strip').innerHTML = strip(); tick(); };
  const go = d => { st.cur = Math.min(LAST, Math.max(-2, st.cur + d)); save(); paint(); };
  function tick() {
    rp.querySelectorAll('.tmr[data-tj]').forEach(b => { const j = +b.dataset.tj, v = tmr(j); if (!v) return; const e = el(v), s = state(j);
      if (!b.classList.contains(s)) return paint();
      b.querySelector('.tleft').textContent = s === 'done' ? 'Terminé' : mmss(P[j].min * 60000 - e);
      const na = s === 'done' ? null : nextAl(j); b.querySelector('.tnext').textContent = na ? `Dans ${mmss(na[0])} : ${na[1]}` : ''; });
    rp.querySelectorAll('.ralerts[data-aj]').forEach(u => { const j = +u.dataset.aj, v = tmr(j); if (!v) return; const e = el(v); u.querySelectorAll('li').forEach((li, n) => li.classList.toggle('past', e >= P[j].alerts[n][0] * 60000)); });
  }
  const lp = { t: null, fired: false };
  rp.addEventListener('pointerdown', e => { const b = e.target.closest('.tmr[data-tj]'); if (!b) return; clearTimeout(lp.t); lp.t = setTimeout(() => { const j = +b.dataset.tj; lp.fired = true; if (!confirm('Remettre ce minuteur à zéro ?')) return; unsched(j); delete st['t' + j]; save(); paint(); }, 700); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => rp.addEventListener(ev, () => clearTimeout(lp.t)));
  rp.addEventListener('change', e => { const r = e.target.closest('[data-ring]'); if (r) { st['i' + r.dataset.ring] = r.checked; save(); } });
  rp.addEventListener('click', e => {
    if (lp.fired) { lp.fired = false; return; }
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if ('rclose' in d) return history.back();
    if ('rsize' in d) { S.settings.rsize = ((S.settings.rsize || 0) + 1) % 3; save(); rp.className = 'rp fs' + S.settings.rsize; t.textContent = ['A', 'A+', 'A++'][S.settings.rsize]; return; }
    if (d.tstart != null) { const j = +d.tstart; st['t' + j] = { s: Date.now(), p: null, d: 0 }; save(); sched(j); return paint(); }
    if (d.tpause != null) { const j = +d.tpause, v = tmr(j); if (v.p) { v.d += Date.now() - v.p; v.p = null; sched(j); } else { v.p = Date.now(); unsched(j); } save(); return paint(); }
    if ('rprev' in d) return go(-1);
    if ('rnext' in d) { if (st.cur === -2 && !st.start) st.start = Date.now(); if (st.cur >= 0) st['s' + st.cur] = true; return go(1); }
    if ('rdone' in d) {
      st.end = Date.now(); let y = x;
      // Une recette refaite depuis la bibliothèque devient le repas du jour, avec son propre retour.
      if (fresh) { y = Object.assign({}, x, { jour: today(), repas: new Date().getHours() < 16 ? 'Midi' : 'Soir' }); delete y.fb; delete y.keptAt; const i = S.recipes.findIndex(r => fbKey(r) === fbKey(y)); if (i >= 0) S.recipes[i] = y; else S.recipes.push(y); S.rdone[rKey(y)] = st; delete S.rdone[k]; }
      (S.journal = S.journal || {})[fbKey(y)] = Object.assign(S.journal[fbKey(y)] && !S.journal[fbKey(y)].sentAt ? S.journal[fbKey(y)] : {}, { date: y.jour, repas: fbRepas(y), recette: y.titre, temps: Math.max(1, Math.round((st.end - (st.start || st.end)) / 60000)) });
      { const was = held(y.jour); setMeal(y.jour, mealW(y), 'c'); autoJalons(); if (!was && held(y.jour)) setTimeout(() => toast('Jour tenu · cap maintenu'), 2600); }
      save();
      notifyAt(8900 + (y.repas === 'Soir' ? 1 : 0), 'Ton retour sur ' + y.titre, 'Comment c’était ? Une note et une ligne pour le Journal.', new Date(Date.now() + 45 * 60000), 'doux');
      toast('Bon appétit. Ton retour viendra après le repas.'); history.back(); return;
    }
  });
  let sx = null; rp.addEventListener('touchstart', e => { if (e.target.closest('input,textarea,.tmr')) return; sx = e.touches[0].clientX; }, { passive: true });
  rp.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) < 70) return; if (dx < 0 && st.cur < LAST) { if (st.cur === -2 && !st.start) st.start = Date.now(); if (st.cur >= 0) st['s' + st.cur] = true; go(1); } else if (dx > 0 && st.cur > -2) go(-1); }, { passive: true });
  paint(); clearInterval(window.__rt); window.__rt = setInterval(() => { if (!document.body.contains(rp)) { clearInterval(window.__rt); return; } tick(); }, 1000);
}
function closeRecipe(silent) { const rp = document.getElementById('rp'); if (!rp) return; rp.remove(); document.body.classList.remove('rp-open'); clearInterval(window.__rt); wakeOff(); if (!silent) render(); }
addEventListener('popstate', () => { if (document.getElementById('rp')) closeRecipe(); });

// Retour pour le Journal : une étape à part, après le repas. Le temps réel vient de « Commencer » → « Bon appétit ».
function openFeedback(x) {
  const k = fbKey(x), f = (S.journal = S.journal || {})[k] = S.journal[k] || { date: x.jour, repas: fbRepas(x), recette: x.titre };
  openSheet(`<div class="fbp"><span class="kicker">Ton retour · ${esc(x.repas)}</span><h2>${esc(x.titre)}</h2>
  ${f.temps ? `<p class="sub">Temps réel : ${hm(f.temps)}, de « Commencer » à « Bon appétit ».</p>` : ''}
  <div class="fbq">Réussite</div><div class="fbstars">${[1, 2, 3, 4, 5].map(n => `<button class="fbstar${(f.reussite || 0) >= n ? ' on' : ''}" data-fbr="${n}">${n}</button>`).join('')}</div>
  <div class="fbq">À refaire ?</div><div class="fbyn"><button class="chip${f.refaire === 'Oui' ? ' on' : ''}" data-fby="Oui">Oui</button><button class="chip${f.refaire === 'Non' ? ' on' : ''}" data-fby="Non">Non</button></div>
  <textarea id="fbn" rows="3" placeholder="Ce qui a coincé, ce que tu changerais">${esc(f.notes || '')}</textarea>
  <div class="btns"><button class="btn gold wide" data-fbsend>Envoyer au Journal</button></div></div>`);
  const sh = $('#sheet');
  sh.querySelectorAll('[data-fbr]').forEach(b => b.addEventListener('click', () => { f.reussite = +b.dataset.fbr; sh.querySelectorAll('[data-fbr]').forEach(z => z.classList.toggle('on', +z.dataset.fbr <= f.reussite)); save(); }));
  sh.querySelectorAll('[data-fby]').forEach(b => b.addEventListener('click', () => { f.refaire = b.dataset.fby; sh.querySelectorAll('[data-fby]').forEach(z => z.classList.toggle('on', z === b)); save(); }));
  sh.querySelector('[data-fbsend]').addEventListener('click', async () => {
    f.notes = sh.querySelector('#fbn').value.trim(); if (!f.reussite) return toast('Donne une note, de 1 à 5');
    f.sentAt = null; f.pending = true; keepRecipe(x, f); cancelNotif(8900 + (x.repas === 'Soir' ? 1 : 0)); save(); closeSheet(); render();
    const ok = await sendJournal(false); toast(ok ? 'Noté dans le Journal' : 'Noté ; envoi au Journal dès qu’il y aura du réseau'); render();
  });
}

function capBanner() {
  const g = grade(), c = chain(), m = miles(), p = port(m), pct = p.next ? Math.round((m - p.here[0]) / (p.next[0] - p.here[0]) * 100) : 100, t = today();
  return `<a class="cap" href="#bord"><div class="cap-l"><span class="lbl">${esc(g.name)}</span><b>${c.n} jour${c.n > 1 ? 's' : ''} de cap</b><span class="sub">${held(t) ? 'Jour tenu ✓' : 'Encore ' + (FLOOR - nChecks(t)) + ' case' + (FLOOR - nChecks(t) > 1 ? 's' : '') + ' pour tenir le jour'}</span></div>
  <div class="cap-r"><span class="sub">${esc(p.here[1])}${p.next ? ' → ' + esc(p.next[1]) : ''}</span><div class="bar"><i style="width:${pct}%"></i></div><span class="sub">${m} milles</span></div></a>`;
}
function vBord() {
  const g = grade(), c = chain(), m = miles(), p = port(m), cnt = counters(), pr = promises(), r7 = regularity(7);
  const hab = S.habits.map(h => { let k7 = 0; for (let i = 0; i < 7; i++) { if ((S.checks[key(addD(new Date(), -i))] || {})[h.id]) k7++; } const nx = MARKS.find(x => x > cnt[h.id]); return `<div class="card"><div class="row"><div class="grow"><span class="t">${esc(h.label)}</span><span class="sub">${cnt[h.id]} ${esc(word(h))} · ${k7}/7 cette semaine</span></div></div><div class="bar"><i style="width:${Math.round(k7 / 7 * 100)}%"></i></div></div>`; }).join('');
  const projs = S.projects.filter(x => x.status !== 'archive' || x.sealed);
  return `<section class="sec"><div class="sec-h">Grade<small>régularité sur 28 jours</small></div>
  <div class="card"><span class="t" style="font-family:Playfair,serif;font-size:24px">${esc(g.name)}</span><span class="sub">${g.r.kept} jour${g.r.kept > 1 ? 's' : ''} tenu${g.r.kept > 1 ? 's' : ''} sur ${Math.max(g.r.tot, 7)} comptés (${Math.round(g.r.rate * 100)} %)${g.next ? ' · ' + esc(g.next) + ' à ' + g.need + ' %' : ''}</span>
  <span class="sub">Un jour est tenu avec ${FLOOR} fondations cochées. Le grade suit ta régularité : il monte et descend avec elle.</span></div></section>
  <section class="sec"><div class="sec-h">Cap<small>jamais deux jours de suite</small></div>
  <div class="card"><span class="t">${c.n} jour${c.n > 1 ? 's' : ''} sans deux manquements d’affilée</span><span class="sub">Un jour raté ne casse rien. Deux de suite remettent le compteur à zéro. Cette semaine : ${r7.kept} jour${r7.kept > 1 ? 's' : ''} tenu${r7.kept > 1 ? 's' : ''}.</span></div></section>
  <section class="sec"><div class="sec-h">Voyage<small>${m} milles</small></div>
  <div class="voy">${PORTS.map(x => `<span class="${m >= x[0] ? 'on' : ''}">${esc(x[1])}</span>`).join('<i></i>')}</div>
  <span class="sub">${p.next ? 'Prochain port : ' + esc(p.next[1]) + ', dans ' + (p.next[0] - m) + ' milles.' : 'Terre sainte atteinte.'} Les milles ne se perdent jamais.</span></section>
  <section class="sec"><div class="sec-h">Engagements envers moi-même<small>28 jours</small></div>
  <div class="card"><span class="t">Parole tenue : ${pr.kept} sur ${pr.kept + pr.late + pr.open}</span><span class="sub">Tâches datées faites à temps : ${pr.kept} · en retard : ${pr.late} · jamais faites : ${pr.open}</span></div>
  ${hab}</section>
  <section class="sec"><div class="sec-h">Sceaux<small>${S.seals.length} gagné${S.seals.length > 1 ? 's' : ''}</small></div>
  <div class="seals">${projs.map(x => `<div class="seal">${wax(x.seal[1], x.sealed, true)}<span>${esc(x.seal[0])}</span><small>${x.sealed ? 'Scellé le ' + esc(frDay(x.sealed.slice(0, 10), { day: 'numeric', month: 'short', year: 'numeric' })) : esc(x.name)}</small></div>`).join('')}
  ${S.seals.map(z => `<div class="seal">${wax(z.glyph, true, true)}<span>${esc(z.name)}</span><small>${esc(frDay(z.at.slice(0, 10), { day: 'numeric', month: 'short' }))}</small></div>`).join('')}</div>
  <span class="sub">Chaque objectif a son sceau, gagné quand tu le déclares accompli. Chaque jalon atteint dans un projet en donne un autre.</span></section>`;
}
function vBiblio() {
  const lib = monthLib(), od = ofDay(), works = lib.filter(x => x.type === 'oeuvre'), qs = lib.filter(x => x.type === 'citation');
  const mois = parse(today().slice(0, 7) + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return `<section class="sec"><div class="sec-h">Œuvres de ${esc(mois)}<small>${works.length}</small></div>
  ${works.map(w => `<figure class="work${od.w === w ? ' today' : ''}">${w.image ? `<img src="${esc(w.image)}" alt="${esc(w.titre)}" loading="lazy" data-zoom="${works.indexOf(w)}" onerror="this.remove()">` : ''}<figcaption><b>${esc(w.titre)}</b><span class="sub">${esc(w.auteur)}</span>${w.texte ? `<p>${esc(w.texte)}</p>` : ''}</figcaption></figure>`).join('') || '<div class="empty">La bibliothèque du mois arrive à la prochaine synchronisation.</div>'}</section>
  <section class="sec"><div class="sec-h">Citations du mois<small>${qs.length}</small></div>
  ${qs.map(q => `<div class="card${od.q[0] === q.texte ? ' on' : ''}"><q>${esc(q.texte)}</q><cite class="sub">${esc(q.auteur)}</cite></div>`).join('')}</section>
  <section class="sec"><div class="sec-h">Les règles<small>une par jour</small></div>
  ${RULES.map((r, i) => `<div class="card${od.r === r ? ' on' : ''}"><span class="t" style="font-weight:400">${i + 1}. ${esc(r[0])}</span><span class="sub">${esc(r[1])}</span></div>`).join('')}
  <p class="sub">Jordan B. Peterson, <i>12 Rules for Life</i> (2018) et <i>Beyond Order</i> (2021).</p></section>`;
}
function taskRow(x) {
  const late = x.due && x.due < today() && !x.done;
  const when = [x.due ? (late ? 'En retard · ' : '') + frDay(x.due, { weekday: 'short', day: 'numeric', month: 'short' }) : '', x.remindAt ? '⏰ ' + x.remindAt.slice(11, 16) + ' · ' + (MODES[x.mode] || 'Sonnerie') : ''].filter(Boolean).join(' · ');
  return `<div class="card${x.done ? ' done' : ''}"><div class="row"><button class="chk" data-task="${x.id}" aria-label="Tâche faite"><span class="box${x.done ? ' on' : ''}"></span></button><div class="grow" data-edit="${x.id}"><span class="t">${esc(x.title)}</span>${when ? `<span class="sub${late ? ' late' : ''}">${esc(when)}</span>` : ''}${x.note ? `<span class="sub">${linkify(x.note)}</span>` : ''}</div></div></div>`;
}
function vTri() {
  const st = staleItems();
  if (st.length) {
    const it = st[0];
    return `<div class="sec-h">Immobile depuis ${Math.floor(age(it.kind === 'step' ? it.s : it.t) / DAY)} jours<small>${st.length} à débloquer</small></div>
    <div class="tri-card"><p>${esc(it.title)}</p>${it.kind === 'step' ? `<span class="sub">${esc(it.p.name)}</span>` : ''}
    <span class="sub">Qu'est-ce qui bloque ?</span>
    <div class="chips">${[['gros', 'Trop gros'], ['manque', 'Il me manque…'], ['flou', 'Flou ou peur'], ['tard', 'Pas maintenant'], ['non', 'Plus voulu']].map(([k, l]) => `<button class="chip" data-block="${k}">${l}</button>`).join('')}</div>
    <button class="btn small" data-block="ok">En fait, je m'y remets demain</button></div>`;
  }
  if (!S.inbox.length) return `<div class="empty"><p>Rien à trier.</p><p class="sub">Note une idée avec le bouton « + » : elle t'attendra ici au point de 18 h 45.</p></div>`;
  const it = S.inbox[0], n = S.inbox.length, lim = n > 10 ? 5 : n;
  return `<div class="sec-h">Point de 18 h 45<small>${n > 10 ? 'on en trie 5 sur ' + n : n + ' à trier'}</small></div>
  <div class="tri-card" id="triCard"><span class="sub">${esc(new Date(it.created).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' }))}</span><p>${esc(it.text)}</p></div>
  <span class="sub">Ça demande une action ?</span>
  <div class="btns3"><button class="btn soft" data-tri="tache">Tâche<small>glisser →</small></button><button class="btn" data-tri="projet">Projet<small>glisser ↑</small></button><button class="btn" data-tri="tard">Plus tard<small>← glisser</small></button></div>
  <div class="btns"><button class="btn small" data-tri="fait">Fait (moins de 2 min)</button><button class="btn small" data-tri="ref">Garder comme note</button><button class="btn small" data-tri="suppr">Supprimer</button></div>
  ${lim < n ? `<p class="sub">Garde-fou : au-delà de 10 notes, cinq suffisent ce soir.</p>` : ''}`;
}
function vProjets() {
  const groups = {}; active().forEach(p => (groups[p.obj] = groups[p.obj] || []).push(p));
  return Object.keys(groups).map(g => `<section class="sec"><div class="sec-h">${esc(g)}</div>${groups[g].map(projCard).join('')}</section>`).join('')
    + `<button class="btn soft" data-newproj>Nouveau projet</button>` + sleepBlock();
}
function stepRow(p, s) {
  if (s.kind === 'jalon' || s.kind === 'compteur') {
    const [a, b] = stepProgress(s);
    return `<div class="row"><span class="kind">${s.kind === 'jalon' ? '◷' : '#'}</span><div class="grow"><span class="t">${esc(s.title)}</span><span class="sub">${esc(kindLbl(s))}</span><div class="bar"><i style="width:${Math.round(a / b * 100)}%"></i></div></div>${s.kind === 'compteur' ? `<button class="btn small" data-plus="${p.id}|${s.id}">+1</button>` : ''}</div>`;
  }
  return `<div class="row"><button class="chk" data-step="${p.id}|${s.id}" aria-label="Étape faite"><span class="box"></span></button><div class="grow"><span class="t">${esc(s.title)}</span>${s.due ? `<span class="sub${s.due < today() ? ' warn' : ''}">prévu ${esc(frDay(s.due, { weekday: 'short', day: 'numeric', month: 'short' }))}</span>` : ''}</div></div>`;
}
function projCard(p) {
  const s = nextAction(p), tracked = p.steps.filter(x => !x.done && x.kind && x.kind !== 'action'), done = p.steps.filter(x => x.done).length, open = openProj === p.id;
  const first = s || tracked[0];
  return `<div class="proj compact${open ? ' open' : ''}" id="p-${p.id}"><div class="row ph" data-open="${p.id}">${wax(p.seal[1], false)}<div class="grow"><h3>${esc(p.name)}</h3>${open ? `<span class="sub">sert : ${esc(p.sert)}</span>` : ''}</div><span class="sub">${done}/${p.steps.length}</span><span class="chev">${open ? '−' : '+'}</span></div>
  <div class="bar thin"><i style="width:${p.steps.length ? Math.round(done / p.steps.length * 100) : 0}%"></i></div>
  ${!open ? (first ? stepRow(p, first) : '<div class="cl">Plus d’étape : ajoute la suivante, ou archive le projet.</div>') : `${s ? `<div class="next"><span class="lbl">Prochaine action</span>${stepRow(p, s)}</div>` : ''}${tracked.length ? `<div class="next"><span class="lbl">En cours</span>${tracked.map(x => stepRow(p, x)).join('')}</div>` : ''}`}
  ${open ? `<div class="tree">${p.steps.map(x => `<div class="row${x.done ? ' done' : ''}">${!x.kind || x.kind === 'action' ? `<button class="chk" data-step="${p.id}|${x.id}" aria-label="Basculer"><span class="box${x.done ? ' on' : ''}"></span></button>` : `<span class="kind">${x.kind === 'jalon' ? '◷' : '#'}</span>`}<span class="t" style="font-weight:400;font-size:15px">${esc(x.title)}${x.kind && !x.done ? ` <small class="sub">· ${esc(kindLbl(x))}</small>` : ''}</span><button class="chip" data-delstep="${p.id}|${x.id}" aria-label="Supprimer l’étape">×</button></div>`).join('')}</div>
  <form class="btns" data-addstep="${p.id}"><input name="s" placeholder="Ajouter une étape" style="flex:1 1 200px"><button class="btn small">Ajouter</button></form>
  <div class="btns"><button class="btn small" data-sleep="${p.id}">Mettre en sommeil</button><button class="btn small" data-accompli="${p.id}">Accompli : apposer le sceau</button><button class="btn small" data-archive="${p.id}">Archiver</button></div>` : ''}</div>`;
}
let openProj = null;
function sleepBlock() {
  const sl = S.projects.filter(p => p.status === 'sommeil'); if (!sl.length) return '';
  return `<details class="sec sleepers"><summary class="sec-h">En sommeil<small>${sl.length}</small></summary>${sl.map(p => `<div class="srow"><div class="grow"><span class="t">${esc(p.name)}</span><button class="linkish sub" data-wakedate="${p.id}">${p.wake ? 'réveil le ' + esc(frDay(p.wake, { day: 'numeric', month: 'short' })) : 'fixer un réveil'}</button></div><button class="btn small" data-wake="${p.id}">Réveiller</button></div>`).join('')}<a class="linkish sub" href="#sommeil">Envies et plus tard →</a></details>`;
}
function vSommeil() {
  const sl = S.projects.filter(p => p.status === 'sommeil');
  return `<section class="sec"><div class="sec-h">Projets en sommeil</div>
  ${sl.map(p => `<div class="card"><div class="row"><div class="grow"><span class="t">${esc(p.name)}</span><span class="sub">${p.wake ? 'Réveil le ' + esc(frDay(p.wake, { day: 'numeric', month: 'long', year: 'numeric' })) : 'Sans date de réveil'} · ${esc(p.obj)}</span></div><button class="btn small" data-wake="${p.id}">Réveiller</button></div><button class="btn small" data-wakedate="${p.id}">${p.wake ? 'Changer la date' : 'Fixer un réveil'}</button></div>`).join('') || '<div class="empty">Aucun projet en sommeil.</div>'}</section>
  <section class="sec"><div class="sec-h">Envies et plus tard</div>
  ${S.envies.map(e => `<div class="card"><div class="row"><div class="grow"><span class="t" style="font-weight:400">${esc(e.text)}</span></div><button class="chip" data-retri="${e.id}">Trier</button><button class="chip" data-delenvie="${e.id}" aria-label="Supprimer">×</button></div></div>`).join('') || '<div class="empty">Rien pour l’instant.</div>'}</section>
  ${S.notes.length ? `<section class="sec"><div class="sec-h">Notes</div>${S.notes.map(e => `<div class="card"><div class="row"><div class="grow"><span style="white-space:pre-wrap">${linkify(e.text)}</span></div><button class="chip" data-delnote="${e.id}" aria-label="Supprimer">×</button></div></div>`).join('')}</section>` : ''}`;
}
function vCourses() {
  const t = today(), g = {};
  // Un article d'un jour passé disparaît, pris ou non : le menu a changé de jour.
  S.shop.forEach(x => { if (x.day && x.day < t) return; const k = !x.day ? 'zz' : x.day; (g[k] = g[k] || []).push(x); });
  const name = k => k === 'zz' ? 'Sans date' : k === t ? 'Aujourd’hui' : k === sun ? 'Pour demain dimanche, à acheter aujourd’hui' : frDay(k);
  const ord = (a, b) => (AISLE[(a.aisle || '').toLowerCase()] || 9) - (AISLE[(b.aisle || '').toLowerCase()] || 9) || a.name.localeCompare(b.name);
  // Le samedi, les courses du dimanche se font aussi : les magasins sont fermés le dimanche.
  const sun = parse(t).getDay() === 6 ? key(addD(parse(t), 1)) : null;
  const keys = Object.keys(g).sort(), now = keys.filter(k => k <= t || k === 'zz' || k === sun), later = keys.filter(k => !now.includes(k));
  const eur = v => parseFloat(String(v || '').replace(',', '.')) || 0, fmt = n => n.toFixed(2).replace('.', ',') + ' €';
  const item = x => `<div class="si${x.done ? ' done' : ''}"><button class="chk" data-shop="${x.id}" aria-label="Pris"><span class="box${x.done ? ' on' : ''}"></span></button><details class="grow"><summary><span class="t">${esc(x.name)}</span>${x.qty ? `<span class="q">${esc(x.qty)}</span>` : ''}</summary>${x.note ? `<p class="sub">${esc(x.note)}</p>` : ''}<button class="linkish sub" data-delshop="${x.id}">Retirer de la liste</button></details>${eur(x.price) ? `<span class="pr">${fmt(eur(x.price))}</span>` : ''}</div>`;
  const block = k => { const by = {}; g[k].sort(ord).forEach(x => (by[x.aisle || 'Divers'] = by[x.aisle || 'Divers'] || []).push(x)); const left = g[k].filter(x => !x.done), tot = left.reduce((n, x) => n + eur(x.price), 0);
    return `<section class="sec"><div class="sec-h">${esc(name(k))}<small>${left.length} à prendre${tot ? ' · ' + fmt(tot) : ''}</small></div>${Object.keys(by).map(a => `<div class="aisle">${esc(a)}</div>${by[a].map(item).join('')}`).join('')}</section>`; };
  const tab = (S.ui = S.ui || {}).ctab || 'jour', left = now.reduce((n, k) => n + g[k].filter(x => !x.done).length, 0), nb = Object.keys(S.cookbook || {}).length;
  const tabs = `<nav class="ctabs">${[['jour', 'Aujourd’hui'], ['courses', 'Courses' + (left ? ' · ' + left : '')], ['recettes', 'Recettes' + (nb ? ' · ' + nb : '')]].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-ctab="${k}">${l}</button>`).join('')}</nav>`;
  if (tab === 'jour') return tabs + cuisineCard();
  if (tab === 'recettes') return tabs + vRecettes();
  return `${tabs}${now.map(block).join('') || '<div class="empty">Rien à acheter aujourd’hui.</div>'}
  ${later.length ? `<details class="sec"><summary class="btn small" style="list-style:none;display:inline-flex;align-items:center">Les jours suivants (${later.reduce((n, k) => n + g[k].filter(x => !x.done).length, 0)} articles)</summary>${later.map(block).join('')}</details>` : ''}
  <form class="addshop" data-addshop><input name="a" placeholder="Ajouter un article"><button class="btn small">+</button></form>
  <details class="more"><summary class="linkish sub">Plus</summary><div class="btns"><button class="btn small" data-ticket>Photographier un ticket</button><button class="btn small" data-clearshop>Retirer les articles pris</button><button class="btn small" data-sync>Synchroniser</button></div><p class="sub">${S.lastSync ? 'Synchronisé le ' + esc(new Date(S.lastSync).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) : ''}</p></details>`;
}
function vReglages() {
  return `<button class="habit${S.settings.point ? ' on' : ''}" data-point aria-pressed="${!!S.settings.point}"><span class="box"></span><span>Rappel quotidien du point de 18 h 45</span></button>
  ${native ? `<div class="btns"><button class="btn small" data-exact>Autoriser les rappels à l'heure exacte</button></div>` : '<p class="sub">Sur le PC, les rappels ne sonnent que si la page est ouverte.</p>'}
  <div class="sec-h">Sauvegarde</div>
  <p class="sub">Tes données vivent sur cet appareil. Copie la sauvegarde de temps en temps (dans une note, un mail à toi-même).</p>
  <div class="btns"><button class="btn small" data-export>Copier la sauvegarde</button><button class="btn small" data-import>Restaurer une sauvegarde</button></div>
  <div class="sec-h">Version</div><p class="sub" id="ver">Compas V1</p><div class="btns"><button class="btn small" data-update>Chercher une mise à jour</button></div>
  <details class="sec adv"><summary class="sec-h">Avancé</summary>
  <label class="f">Identifiant du tableur de Claude<input id="sheetId" value="${esc(S.settings.sheetId)}" placeholder="Collé depuis l'adresse du tableur"></label>
  <div class="btns"><button class="btn soft" data-savesheet>Enregistrer</button><button class="btn" data-sync>Synchroniser</button></div>
  <div class="sec-h">Relais vers Claude</div>
  <p class="sub">Envoie ton avancement (fondations, projets, tâches) vers ton tableur privé, que Claude lit à la demande et que le tableau de bord du PC affiche. Envoi automatique après chaque changement, quand il y a du réseau.</p>
  <label class="f">Adresse du relais<input id="relayUrl" value="${esc(S.settings.relayUrl || '')}" placeholder="https://script.google.com/macros/s/…/exec"></label>
  <label class="f">Jeton<input id="relayToken" value="${esc(S.settings.relayToken || '')}"></label>
  <div class="btns"><button class="btn soft" data-saverelay>Enregistrer</button><button class="btn" data-pushrelay>Envoyer maintenant</button></div>
  <p class="sub">${S.relayAt ? 'Dernier envoi : ' + esc(new Date(S.relayAt).toLocaleString('fr-FR')) : 'Jamais envoyé.'}</p></details>`;
}

/* ---------- relais d'état (Claude et tableau de bord du PC) ---------- */
function snapshot() {
  const t = today(), g = grade(), c = chain(), m = miles(), pr = promises(), r7 = regularity(7);
  const days = []; for (let i = 59; i >= 0; i--) { const k = key(addD(new Date(), -i)); if (k < startKey()) continue; const d = S.checks[k] || {}; days.push([k].concat(S.habits.map(h => d[h.id] ? 1 : 0), [nChecks(k), held(k) ? 'oui' : 'non'])); }
  const synthese = [['clé', 'valeur'], ['mise à jour', new Date().toISOString()], ['grade', g.name], ['régularité 28 j', Math.round(g.r.rate * 100) + ' %'], ['jours tenus (7 j)', r7.kept + '/' + Math.max(r7.tot, 1)], ['cap (jours sans double manquement)', c.n], ['milles', m], ['port', port(m).here[1]], ['sceaux', S.seals.length], ['tâches datées tenues (28 j)', pr.kept + ' à temps, ' + pr.late + ' en retard, ' + pr.open + ' non faites'], ['fondations du jour', nChecks(t) + '/' + S.habits.length]];
  const projets = [['projet', 'statut', 'étape', 'type', 'fait', 'progression', 'fait le']];
  S.projects.forEach(p => p.steps.forEach(st => { const pg = stepProgress(st); projets.push([p.name, p.status, st.title, st.kind || 'action', st.done ? 'oui' : 'non', pg ? pg[0] + '/' + pg[1] : '', (st.doneAt || '').slice(0, 10)]); }));
  const taches = [['titre', 'échéance', 'fait', 'fait le', 'en retard']].concat(S.tasks.slice(-80).map(x => [x.title, x.due || '', x.done ? 'oui' : 'non', (x.doneAt || '').slice(0, 10), !x.done && x.due && x.due < t ? 'oui' : '']));
  const etat = { at: new Date().toISOString(), habits: S.habits, checks: Object.fromEntries(Object.entries(S.checks).filter(([k]) => k >= key(addD(new Date(), -120)))), projects: S.projects, tasks: S.tasks.slice(-150), seals: S.seals, created: S.created, appliedOps: (S.appliedOps || []).slice(-300), sleep: (S.sleep || []).slice(-60), synthese };
  return { token: S.settings.relayToken, synthese, jours: [['date'].concat(S.habits.map(h => h.label), ['total', 'tenu'])].concat(days), projets, taches, etat };
}
var relayTimer = null, relayBusy = false;
async function pushRelay(manual) {
  if (!native) { if (manual) toast('Sur le PC, le tableau de bord lit le téléphone ; il n’envoie rien.'); return; } // seul le téléphone fait foi
  const u = S.settings.relayUrl; if (!u || !S.settings.relayToken) { if (manual) toast('Relais non configuré'); return; }
  if (relayBusy) return; relayBusy = true;
  try {
    const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(snapshot()) });
    const j = await r.json().catch(() => ({}));
    if (j.ok) { S.relayAt = new Date().toISOString(); localStorage.setItem(STORE, JSON.stringify(S)); if (manual) toast('État envoyé à Claude'); } else if (manual) toast('Refusé : vérifie le jeton');
  } catch (e) { if (manual) toast('Envoi impossible (réseau ?)'); }
  relayBusy = false;
}
window.compasSnapshot = () => snapshot();
function scheduleRelay() { clearTimeout(relayTimer); relayTimer = setTimeout(() => pushRelay(false), 15000); }

/* ---------- tableau de bord (PC) : relit l'état envoyé par le téléphone ---------- */
let DB = null, dbLoading = false;
async function loadDashboard(force) {
  const u = S.settings.relayUrl, tk = S.settings.relayToken; if (!u || !tk || dbLoading) return;
  if (DB && !force && Date.now() - DB.loaded < 60000) return;
  dbLoading = true;
  try { const r = await fetch(u + (u.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(tk)); const j = await r.json(); if (j.ok && j.etat) { DB = Object.assign(j.etat, { loaded: Date.now() }); try { localStorage.setItem('compas.db', JSON.stringify(DB)); } catch (e) {} } else toast('Tableau de bord : jeton refusé'); }
  catch (e) { toast('Tableau de bord : relais injoignable'); }
  dbLoading = false; if (['tableau', 'revue', 'frise'].includes(route())) render();
}
/* ---------- modifications (PC → téléphone) : une même fonction applique une commande ---------- */
function applyOp(st, op) {
  const P = id => (st.projects || []).find(p => p.id === id);
  const now = new Date().toISOString();
  switch (op.t) {
    case 'proj.add': if (!P(op.p.id)) st.projects.push(Object.assign({ status: 'actif', wake: null, created: now, steps: [], seal: sealFor(op.p.name), sert: '—', obj: 'Divers' }, op.p)); break;
    case 'proj.set': { const p = P(op.id); if (p) Object.assign(p, op.f); break; }
    case 'step.add': { const p = P(op.pid); if (p && !p.steps.some(s => s.id === op.s.id)) p.steps.push(Object.assign({ done: false, created: now }, op.s)); break; }
    case 'step.set': { const p = P(op.pid), s = p && p.steps.find(x => x.id === op.sid); if (s) { Object.assign(s, op.f); if ('done' in op.f) s.doneAt = op.f.done ? now : null; } break; }
    case 'step.del': { const p = P(op.pid); if (p) p.steps = p.steps.filter(x => x.id !== op.sid); break; }
    case 'step.order': { const p = P(op.pid); if (p) p.steps.sort((a, b) => op.ids.indexOf(a.id) - op.ids.indexOf(b.id)); break; }
    case 'task.add': if (!st.tasks.some(x => x.id === op.task.id)) st.tasks.push(Object.assign({ done: false, created: now, touched: now }, op.task)); break;
    case 'task.set': { const x = st.tasks.find(z => z.id === op.id); if (x) Object.assign(x, op.f, { touched: now }); break; }
    case 'task.del': st.tasks = st.tasks.filter(z => z.id !== op.id); break;
  }
}
async function pullCmds() { // téléphone : applique la file venue du PC
  const u = S.settings.relayUrl, tk = S.settings.relayToken; if (!native || !u || !tk) return;
  try {
    const r = await fetch(u + (u.includes('?') ? '&' : '?') + 'cmds=1&token=' + encodeURIComponent(tk)); const j = await r.json();
    if (!j.ok || !j.cmds || !j.cmds.length) return;
    S.appliedOps = S.appliedOps || []; const ids = [];
    j.cmds.forEach(c => { if (!S.appliedOps.includes(c.id)) { try { applyOp(S, c.op); } catch (e) {} S.appliedOps.push(c.id); } ids.push(c.id); });
    S.appliedOps = S.appliedOps.slice(-300); S.tasks.forEach(t => { if (t.due && !t.done && t.remindAt) scheduleTask(t); });
    autoJalons(); save(); render(); toast(ids.length + ' modification' + (ids.length > 1 ? 's' : '') + ' du PC appliquée' + (ids.length > 1 ? 's' : ''));
    await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: tk, type: 'ack', ids }) });
    pushRelay(false);
  } catch (e) {}
}

/* ---------- PC : état affiché = état du téléphone + modifications en attente ---------- */
const OPS_KEY = 'compas.ops';
const pendingOps = () => { try { return JSON.parse(localStorage.getItem(OPS_KEY) || '[]'); } catch (e) { return []; } };
const setPending = a => { try { localStorage.setItem(OPS_KEY, JSON.stringify(a)); } catch (e) {} };
function view() {
  if (!DB) return null;
  const v = JSON.parse(JSON.stringify(DB)), done = DB.appliedOps || [];
  const pend = pendingOps().filter(o => !done.includes(o.id)); setPending(pend);
  pend.forEach(o => { try { applyOp(v, o.op); } catch (e) {} });
  v.pending = pend.length; return v;
}
async function sendOps(ops) {
  const list = pendingOps().concat(ops.map(op => ({ id: uid(), op, at: new Date().toISOString() }))); setPending(list); render();
  try {
    const r = await fetch(S.settings.relayUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: S.settings.relayToken, type: 'cmd', cmds: list.map(o => ({ id: o.id, op: o.op })) }) });
    const j = await r.json(); if (!j.ok) toast(j.error === 'jeton' ? 'Jeton refusé' : 'Relais à mettre à jour (version 2)');
  } catch (e) { toast('Envoi impossible : nouvel essai à la prochaine modification'); }
}
const pcNav = cur => `<nav class="pcnav">${[['tableau', 'Vue d’ensemble'], ['revue', 'Revue de la semaine'], ['frise', 'Planning']].map(([r, l]) => `<a href="#${r}" class="${cur === r ? 'on' : ''}">${l}</a>`).join('')}<span class="grow"></span><span class="sub">${DB ? 'Téléphone au ' + esc(new Date(DB.at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) : ''}${pendingOps().length ? ` · <b class="pend">${pendingOps().length} modification${pendingOps().length > 1 ? 's' : ''} en attente du téléphone</b>` : ''}</span><button class="linkish" data-dbreload>Actualiser</button></nav>`;
function needDB(cur) {
  if (!S.settings.relayUrl) return `<div class="empty">Renseigne l’adresse et le jeton du relais dans Réglages (les mêmes que sur le téléphone).</div>`;
  if (!DB) { try { DB = JSON.parse(localStorage.getItem('compas.db') || 'null'); } catch (e) {} }
  loadDashboard(false);
  return DB ? '' : pcNav(cur) + '<div class="empty">Chargement de l’état du téléphone…</div>';
}
const OBJ_DUE = { 'Expert-comptable': ['2027-05-04', 'écrits du DEC'] };
const FIXED = [['2027-02-28', 'DEC : fin des inscriptions (à vérifier)'], ['2027-05-04', 'DEC : épreuves écrites'], ['2027-01-05', 'Réveil du DEC']];
function rateOf(v, habit) { const C = v.checks || {}, st = (v.created || '').slice(0, 10); let n = 0, d = 0; for (let i = 0; i < 14; i++) { const k = key(addD(new Date(), -i)); if (k < st) break; d++; if ((C[k] || {})[habit]) n++; } return { r: d ? n / d : 0, d }; }
function jalonInfo(v, st) {
  const C = v.checks || {}; let c = 0; for (let i = 0; i < st.window; i++) if ((C[key(addD(new Date(), -i))] || {})[st.habit]) c++;
  c = Math.min(c, st.need); const { r, d } = rateOf(v, st.habit);
  if (st.done) return { c, txt: 'atteint' };
  if (d < 5) return { c, txt: 'projection dans ' + (5 - d) + ' j' };
  if (r * st.window < st.need) return { c, txt: `rythme ${Math.round(r * 100)} % : insuffisant (il faut ${Math.ceil(st.need / st.window * 100)} %)`, warn: true };
  const k = key(addD(new Date(), Math.ceil((st.need - c) / Math.max(r, .01)))); return { c, txt: 'vers le ' + frDay(k, { day: 'numeric', month: 'short' }), date: k };
}
function stepEditor(p, s, i) {
  const ji = s.kind === 'jalon' ? jalonInfo(view(), s) : null;
  return `<li class="se${s.done ? ' done' : ''}" draggable="true" data-dragstep="${p.id}|${s.id}">
    <span class="grip" title="Glisser pour réordonner">⋮⋮</span>
    <input type="checkbox" ${s.done ? 'checked' : ''} ${s.kind && s.kind !== 'action' ? 'disabled title="Se valide seul"' : ''} data-pcdone="${p.id}|${s.id}">
    <input class="se-t" value="${esc(s.title)}" data-pcf="${p.id}|${s.id}|title">
    <select data-pcf="${p.id}|${s.id}|kind">${[['action', 'Action'], ['jalon', 'Jalon'], ['compteur', 'Compteur']].map(([k, l]) => `<option value="${k}" ${(s.kind || 'action') === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    ${s.kind === 'jalon' ? `<select data-pcf="${p.id}|${s.id}|habit">${(view().habits || []).map(h => `<option value="${h.id}" ${s.habit === h.id ? 'selected' : ''}>${esc(h.label)}</option>`).join('')}</select><input type="number" min="1" value="${s.need || 7}" data-pcf="${p.id}|${s.id}|need" class="num"> sur <input type="number" min="1" value="${s.window || 10}" data-pcf="${p.id}|${s.id}|window" class="num"> j <span class="sub${ji.warn ? ' warn' : ''}">${ji.c}/${s.need} · ${esc(ji.txt)}</span>` : ''}
    ${s.kind === 'compteur' ? `<span class="sub">${s.count || 0} /</span><input type="number" min="1" value="${s.target || 10}" data-pcf="${p.id}|${s.id}|target" class="num">` : ''}
    <input type="date" value="${esc(s.due || '')}" data-pcf="${p.id}|${s.id}|due" title="Date cible">
    <button class="chip" data-pcdel="${p.id}|${s.id}" title="Supprimer">×</button></li>`;
}
function vTableau() {
  const w = needDB('tableau'); if (w) return w;
  const v = view(), t = today(), H = v.habits || [], C = v.checks || {}, syn = Object.fromEntries((v.synthese || []).slice(1));
  const startK = (v.created || '').slice(0, 10);
  const days = []; for (let i = 27; i >= 0; i--) days.push(key(addD(new Date(), -i)));
  const heat = `<div class="heat">${H.map(h => `<div class="hrow"><span>${esc(h.label)}</span>${days.map(k => `<i class="${k < startK ? 'pre' : (C[k] || {})[h.id] ? 'on' : k === t ? 'now' : 'off'}" title="${k}"></i>`).join('')}</div>`).join('')}</div>`;
  const kpi = (l, val, s2) => `<div class="kpi"><span class="lbl">${l}</span><b>${esc(String(val))}</b>${s2 ? `<span class="sub">${esc(s2)}</span>` : ''}</div>`;
  const dec = Math.ceil((parse('2027-05-04') - parse(t)) / DAY);
  const groups = {}; (v.projects || []).forEach(p => (groups[p.obj] = groups[p.obj] || []).push(p));
  const objs = Object.keys(groups).sort((a, b) => (groups[b].some(p => p.status === 'actif') - groups[a].some(p => p.status === 'actif')) || a.localeCompare(b));
  const tree = objs.map(o => {
    const ps = groups[o], act = ps.filter(p => p.status === 'actif'), all = act.flatMap(p => p.steps), d = all.filter(s => s.done).length, due = OBJ_DUE[o];
    const late = all.filter(s => !s.done && s.due && s.due < t).length, undated = act.filter(p => !p.steps.some(s => !s.done && s.due)).length;
    return `<section class="obj"><div class="obj-h"><h2>${esc(o)}</h2><span class="sub">${act.length} projet${act.length > 1 ? 's' : ''} actif${act.length > 1 ? 's' : ''}${ps.length > act.length ? ` · ${ps.length - act.length} en sommeil` : ''}${due ? ` · échéance : ${esc(due[1])}, ${frDay(due[0], { day: 'numeric', month: 'long', year: 'numeric' })} (${Math.ceil((parse(due[0]) - parse(t)) / DAY)} j)` : ''}</span><span class="grow"></span>${late ? `<span class="tag warn">${late} en retard</span>` : ''}${act.length && undated ? `<span class="tag">${undated} sans date</span>` : ''}<span class="sub">${d}/${all.length}</span></div>
      <div class="bar"><i style="width:${all.length ? Math.round(d / all.length * 100) : 0}%"></i></div>
      ${ps.map(p => `<details class="pp" ${p.status === 'actif' ? 'open' : ''}><summary><b>${esc(p.name)}</b> <span class="sub">${p.status === 'actif' ? '' : 'en sommeil' + (p.wake ? ' jusqu’au ' + esc(p.wake) : '')} · sert : ${esc(p.sert || '—')}</span><span class="grow"></span><span class="sub">${p.steps.filter(s => s.done).length}/${p.steps.length}</span></summary>
        <div class="pfields"><label>Nom <input value="${esc(p.name)}" data-pcp="${p.id}|name"></label><label>Objectif <input value="${esc(p.obj)}" data-pcp="${p.id}|obj" list="objlist"></label><label>Sert <input value="${esc(p.sert || '')}" data-pcp="${p.id}|sert"></label>
        <label>Statut <select data-pcp="${p.id}|status"><option value="actif" ${p.status === 'actif' ? 'selected' : ''}>Actif</option><option value="sommeil" ${p.status === 'sommeil' ? 'selected' : ''}>En sommeil</option><option value="archive" ${p.status === 'archive' ? 'selected' : ''}>Archivé</option></select></label>${p.status === 'sommeil' ? `<label>Réveil <input type="date" value="${esc(p.wake || '')}" data-pcp="${p.id}|wake"></label>` : ''}</div>
        <ol class="steps" data-droplist="${p.id}">${p.steps.map((s, i) => stepEditor(p, s, i)).join('')}</ol>
        <form class="addstep" data-pcadd="${p.id}"><input name="t" placeholder="Nouvelle étape"><select name="k"><option value="action">Action</option><option value="jalon">Jalon</option><option value="compteur">Compteur</option></select><input type="date" name="d"><button class="btn small">Ajouter</button></form>
      </details>`).join('')}</section>`;
  }).join('');
  return pcNav('tableau') + `<div class="kpis">${kpi('Grade', syn['grade'] || '—', 'régularité 28 j : ' + (syn['régularité 28 j'] || '—'))}${kpi('Cap', syn['cap (jours sans double manquement)'] ?? '—', 'jours sans deux manquements')}${kpi('Cette semaine', syn['jours tenus (7 j)'] || '—', 'jours tenus')}${kpi('Voyage', (syn['milles'] || 0) + ' milles', syn['port'] || '')}${kpi('DEC', dec + ' jours', 'avant les écrits du 4 mai')}</div>
  <section class="sec"><div class="sec-h">Fondations, 4 semaines</div>${heat}</section>
  <datalist id="objlist">${objs.map(o => `<option value="${esc(o)}">`).join('')}</datalist>
  <div class="row" style="margin:18px 0 6px"><div class="sec-h grow" style="margin:0">Objectifs et projets</div><form class="addstep" data-pcnewproj><input name="n" placeholder="Nouveau projet"><input name="o" placeholder="Objectif" list="objlist"><button class="btn small">Créer</button></form></div>
  ${tree}`;
}
function weekStart(k) { const d = parse(k), w = (d.getDay() + 6) % 7; return key(addD(d, -w)); }
function vRevue() {
  const w = needDB('revue'); if (w) return w;
  const v = view(), t = today(), C = v.checks || {}, H = v.habits || [], since = key(addD(new Date(), -6));
  const last7 = []; for (let i = 6; i >= 0; i--) last7.push(key(addD(new Date(), -i)));
  const held7 = last7.filter(k => Object.values(C[k] || {}).filter(Boolean).length >= FLOOR).length;
  const perH = H.map(h => [h.label, last7.filter(k => (C[k] || {})[h.id]).length]);
  const act = (v.projects || []).filter(p => p.status === 'actif');
  const doneSteps = act.flatMap(p => p.steps.filter(s => s.done && (s.doneAt || '').slice(0, 10) >= since).map(s => [p.name, s]));
  const doneTasks = (v.tasks || []).filter(x => x.done && (x.doneAt || '').slice(0, 10) >= since);
  const late = (v.tasks || []).filter(x => !x.done && x.due && x.due < t).concat([]), lateSteps = act.flatMap(p => p.steps.filter(s => !s.done && s.due && s.due < t).map(s => [p, s]));
  const next = []; for (let i = 1; i <= 7; i++) next.push(key(addD(new Date(), i)));
  const openActions = act.flatMap(p => p.steps.filter(s => !s.done && (!s.kind || s.kind === 'action')).map(s => [p, s]));
  const tasksBy = k => (v.tasks || []).filter(x => !x.done && x.due === k), stepsBy = k => openActions.filter(([, s]) => s.due === k);
  const cols = next.map(k => { const n = tasksBy(k).length + stepsBy(k).length; return `<div class="day${n > 3 ? ' over' : ''}" data-dropday="${k}"><div class="dh">${esc(frDay(k, { weekday: 'short', day: 'numeric' }))}<span class="sub">${n}/3</span></div>
    ${stepsBy(k).map(([p, s]) => `<div class="chipcard" draggable="true" data-dragitem="s|${p.id}|${s.id}"><b>${esc(s.title)}</b><span class="sub">${esc(p.name)}</span></div>`).join('')}
    ${tasksBy(k).map(x => `<div class="chipcard task" draggable="true" data-dragitem="t|${x.id}"><b>${esc(x.title)}</b><span class="sub">tâche</span></div>`).join('')}
    <form class="addstep" data-pctask="${k}"><input name="t" placeholder="+ tâche"></form></div>`; }).join('');
  const pool = openActions.filter(([, s]) => !s.due || s.due < next[0] || s.due > next[6]);
  const report = `Revue de la semaine du ${frDay(last7[0], { day: 'numeric', month: 'long' })} au ${frDay(t, { day: 'numeric', month: 'long' })}\n\nJours tenus : ${held7}/7 · grade : ${(Object.fromEntries((v.synthese || []).slice(1))['grade']) || '—'}\n${perH.map(([l, n]) => `- ${l} : ${n}/7`).join('\n')}\n\nFait cette semaine :\n${doneSteps.map(([pn, s]) => `- ${pn} : ${s.title}`).concat(doneTasks.map(x => '- ' + x.title)).join('\n') || '- rien de marquant'}\n\nEn retard :\n${lateSteps.map(([p, s]) => `- ${p.name} : ${s.title}`).concat(late.map(x => '- ' + x.title)).join('\n') || '- rien'}\n\nSemaine prochaine :\n${next.map(k => { const it = stepsBy(k).map(([, s]) => s.title).concat(tasksBy(k).map(x => x.title)); return it.length ? `- ${frDay(k, { weekday: 'long' })} : ${it.join(' ; ')}` : ''; }).filter(Boolean).join('\n') || '- à planifier'}`;
  return pcNav('revue') + `<section class="sec"><div class="sec-h">1. Bilan des 7 derniers jours</div>
    <div class="kpis">${`<div class="kpi"><span class="lbl">Jours tenus</span><b>${held7}/7</b></div>` + perH.map(([l, n]) => `<div class="kpi"><span class="lbl">${esc(l)}</span><b>${n}/7</b></div>`).join('')}</div>
    <div class="dbgrid"><div class="card"><span class="t">Fait</span>${doneSteps.map(([pn, s]) => `<div class="sub">✓ ${esc(pn)} : ${esc(s.title)}</div>`).join('') + doneTasks.map(x => `<div class="sub">✓ ${esc(x.title)}</div>`).join('') || '<div class="sub">Rien de coché cette semaine.</div>'}</div>
    <div class="card"><span class="t">En retard</span>${lateSteps.map(([p, s]) => `<div class="sub warn">${esc(p.name)} : ${esc(s.title)} (prévu le ${esc(s.due)})</div>`).join('') + late.map(x => `<div class="sub warn">${esc(x.title)} (prévu le ${esc(x.due)})</div>`).join('') || '<div class="sub">Rien.</div>'}</div></div></section>
  <section class="sec"><div class="sec-h">2. Les 7 prochains jours<small>3 au plus par jour · glisse les actions sur un jour</small></div>
    <div class="week">${cols}</div>
    <div class="pool" data-dropday=""><span class="lbl">Actions à placer</span>${pool.map(([p, s]) => `<div class="chipcard" draggable="true" data-dragitem="s|${p.id}|${s.id}"><b>${esc(s.title)}</b><span class="sub">${esc(p.name)}${s.due ? ' · prévu le ' + esc(s.due) : ''}</span></div>`).join('') || '<span class="sub">Toutes les actions ouvertes sont placées.</span>'}</div></section>
  <section class="sec"><div class="sec-h">3. Compte rendu pour ton témoin</div>
    <textarea id="report" rows="14" style="width:100%">${esc(report)}</textarea>
    <div class="btns"><label class="f" style="flex:1 1 260px">Adresse de ton témoin<input id="temoin" value="${esc(S.settings.temoin || '')}" placeholder="prenom@exemple.fr"></label><button class="btn soft" data-copyreport>Copier</button><button class="btn gold" data-mailreport>Envoyer par mail</button></div></section>`;
}
function vFrise() {
  const w = needDB('frise'); if (w) return w;
  const v = view(), t = today(), m0 = weekStart(t), weeks = []; for (let i = 0; i < 12; i++) weeks.push(key(addD(parse(m0), i * 7)));
  const wk = k => { if (!k) return -1; const i = Math.floor((parse(weekStart(k)) - parse(m0)) / (7 * DAY)); return i; };
  const act = (v.projects || []).filter(p => p.status === 'actif');
  const load = weeks.map(() => 0);
  const rows = act.map(p => {
    const cells = weeks.map(() => []);
    p.steps.forEach(s => {
      if (s.done) return;
      let k = s.due, proj = false; if (!k && s.kind === 'jalon') { const ji = jalonInfo(v, s); k = ji.date; proj = !!k; }
      const i = wk(k); if (i >= 0 && i < 12) { cells[i].push([s, proj]); if (!proj) load[i]++; } else if (k && i < 0) cells[0].push([s, false, true]);
    });
    const undated = p.steps.filter(s => !s.done && !s.due && (!s.kind || s.kind === 'action')).length;
    return `<div class="frow"><div class="fname"><b>${esc(p.name)}</b><span class="sub">${esc(p.obj)}${undated ? ` · <span class="warn">${undated} sans date</span>` : ''}</span></div>${cells.map((c, i) => `<div class="fcell" data-dropweek="${weeks[i]}" data-pid="${p.id}">${c.map(([s, proj, late]) => `<div class="fitem${proj ? ' proj' : ''}${late ? ' late' : ''}" ${proj ? '' : `draggable="true" data-dragitem="s|${p.id}|${s.id}"`} title="${esc(s.title)}${s.due ? ' · ' + s.due : ''}">${esc(s.title)}</div>`).join('')}</div>`).join('')}</div>`;
  }).join('');
  const fixed = weeks.map((wk0, i) => FIXED.filter(([k]) => weekStart(k) === wk0).map(([, l]) => l).concat((v.tasks || []).filter(x => !x.done && x.due && weekStart(x.due) === wk0).map(x => x.title)));
  return pcNav('frise') + `<p class="sub">12 semaines. Glisse une étape vers une autre semaine pour changer sa date cible (le jour de la semaine est conservé). En pointillés : jalons projetés au rythme actuel. Une colonne marquée signale une semaine chargée.</p>
  <div class="frise"><div class="frow head"><div class="fname"></div>${weeks.map((k, i) => `<div class="fcell${load[i] > 5 ? ' over' : ''}"><b>${esc(frDay(k, { day: 'numeric', month: 'short' }))}</b>${load[i] ? `<span class="sub">${load[i]} étape${load[i] > 1 ? 's' : ''}</span>` : ''}</div>`).join('')}</div>
  <div class="frow fixed"><div class="fname"><b>Échéances</b><span class="sub">rendez-vous, examens</span></div>${fixed.map(f => `<div class="fcell">${f.map(l => `<div class="fitem fix">${esc(l)}</div>`).join('')}</div>`).join('')}</div>${rows}</div>`;
}
function bindPC() {
  const sv = view(); if (!sv) return;
  const findS = (pid, sid) => { const p = sv.projects.find(x => x.id === pid); return p && p.steps.find(x => x.id === sid); };
  document.querySelectorAll('[data-pcf]').forEach(el => el.addEventListener('change', () => {
    const [pid, sid, f] = el.dataset.pcf.split('|'); let v = el.type === 'number' ? +el.value : el.value; const fl = { [f]: v };
    if (f === 'kind') { if (v === 'jalon') Object.assign(fl, { habit: (sv.habits[0] || {}).id, need: 7, window: 10 }); if (v === 'compteur') Object.assign(fl, { target: 10, count: (findS(pid, sid) || {}).count || 0 }); }
    if (f === 'due' && !v) fl.due = null;
    sendOps([{ t: 'step.set', pid, sid, f: fl }]);
  }));
  document.querySelectorAll('[data-pcdone]').forEach(el => el.addEventListener('change', () => { const [pid, sid] = el.dataset.pcdone.split('|'); sendOps([{ t: 'step.set', pid, sid, f: { done: el.checked } }]); }));
  document.querySelectorAll('[data-pcdel]').forEach(el => el.addEventListener('click', () => { const [pid, sid] = el.dataset.pcdel.split('|'); if (confirmDel(el)) sendOps([{ t: 'step.del', pid, sid }]); }));
  document.querySelectorAll('[data-pcp]').forEach(el => el.addEventListener('change', () => { const [id, f] = el.dataset.pcp.split('|'); sendOps([{ t: 'proj.set', id, f: { [f]: el.value || null } }]); }));
  document.querySelectorAll('form[data-pcadd]').forEach(fm => fm.addEventListener('submit', e => { e.preventDefault(); const t = fm.t.value.trim(); if (!t) return; const k = fm.k.value, s = { id: uid(), title: t, kind: k === 'action' ? undefined : k, due: fm.d.value || null }; if (k === 'jalon') Object.assign(s, { habit: (sv.habits[0] || {}).id, need: 7, window: 10 }); if (k === 'compteur') Object.assign(s, { target: 10, count: 0 }); sendOps([{ t: 'step.add', pid: fm.dataset.pcadd, s }]); }));
  document.querySelectorAll('form[data-pcnewproj]').forEach(fm => fm.addEventListener('submit', e => { e.preventDefault(); const n = fm.n.value.trim(); if (!n) return; sendOps([{ t: 'proj.add', p: { id: uid(), name: n, obj: fm.o.value.trim() || 'Divers' } }]); }));
  document.querySelectorAll('form[data-pctask]').forEach(fm => fm.addEventListener('submit', e => { e.preventDefault(); const t = fm.t.value.trim(); if (!t) return; sendOps([{ t: 'task.add', task: { id: uid(), title: t, due: fm.dataset.pctask } }]); }));
  // glisser-déposer : réordonner les étapes
  let drag = null;
  document.querySelectorAll('[data-dragstep]').forEach(el => { el.addEventListener('dragstart', e => { drag = el; e.dataTransfer.effectAllowed = 'move'; el.classList.add('dragging'); }); el.addEventListener('dragend', () => { el.classList.remove('dragging'); }); });
  document.querySelectorAll('[data-droplist]').forEach(ol => {
    ol.addEventListener('dragover', e => { if (!drag || drag.parentNode !== ol) return; e.preventDefault(); const after = [...ol.children].find(c => c !== drag && e.clientY < c.getBoundingClientRect().top + c.offsetHeight / 2); ol.insertBefore(drag, after || null); });
    ol.addEventListener('drop', e => { if (!drag) return; e.preventDefault(); const ids = [...ol.children].map(c => c.dataset.dragstep.split('|')[1]); drag = null; sendOps([{ t: 'step.order', pid: ol.dataset.droplist, ids }]); });
  });
  // glisser-déposer : planifier (jour ou semaine)
  let item = null;
  document.querySelectorAll('[data-dragitem]').forEach(el => el.addEventListener('dragstart', e => { item = el.dataset.dragitem; e.dataTransfer.effectAllowed = 'move'; }));
  const dropTo = (el, dateFn) => { el.addEventListener('dragover', e => { if (item) { e.preventDefault(); el.classList.add('hover'); } }); el.addEventListener('dragleave', () => el.classList.remove('hover')); el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('hover'); if (!item) return; const [k, a, b] = item.split('|'), d = dateFn(item); item = null; if (k === 's') sendOps([{ t: 'step.set', pid: a, sid: b, f: { due: d || null } }]); else sendOps([{ t: 'task.set', id: a, f: { due: d || null } }]); }); };
  document.querySelectorAll('[data-dropday]').forEach(el => dropTo(el, () => el.dataset.dropday));
  document.querySelectorAll('[data-dropweek]').forEach(el => dropTo(el, it => { const [k, a, b] = it.split('|'); const s = k === 's' ? findS(a, b) : null; const old = s && s.due ? (parse(s.due).getDay() + 6) % 7 : 0; return key(addD(parse(el.dataset.dropweek), old)); }));
}
function confirmDel(el) { if (el.dataset.armed) return true; el.dataset.armed = 1; el.textContent = 'Sûr ?'; setTimeout(() => { delete el.dataset.armed; el.textContent = '×'; }, 3000); return false; }

/* ---------- rendu et navigation ---------- */
const ROUTES = { aujourdhui: ['Aujourd’hui', vToday], trier: ['Trier', vTri], projets: ['Projets', vProjets], sommeil: ['En sommeil', vSommeil], courses: ['Cuisine', vCourses], bord: ['Livre de bord', vBord], biblio: ['Bibliothèque', vBiblio], reglages: ['Réglages', vReglages], tableau: ['Vue d’ensemble', vTableau], revue: ['Revue de la semaine', vRevue], frise: ['Planning', vFrise] };
function route() { const def = !native && innerWidth >= 900 && S.settings.relayUrl ? 'tableau' : 'aujourdhui'; const r = (location.hash || '#' + def).slice(1); return ROUTES[r] ? r : def; }
function render() {
  const r = route(), [title, fn] = ROUTES[r];
  if (document.activeElement && document.activeElement.closest && document.activeElement.closest('#view') && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) { render.later = true; return; }
  $('#title').textContent = title;
  $('#kicker').textContent = frDay(today());
  $('#view').innerHTML = fn();
  const tabOf = { trier: 'aujourdhui', biblio: 'aujourdhui', sommeil: 'projets' }[r] || r;
  document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.r === tabOf));
  const h = $('#halo'); h.hidden = !S.unseen; $('#haloTxt').textContent = S.unseen + ' de Claude';
  $('#fab').hidden = ['reglages', 'tableau', 'revue', 'frise', 'courses'].includes(r);
  if (r === 'trier') bindSwipe();
  if (r === 'reglages') loadVersion();
  if (r === 'tableau' || r === 'revue' || r === 'frise') bindPC();
  document.body.classList.toggle('pcwide', r === 'tableau' || r === 'revue' || r === 'frise');
}
addEventListener('hashchange', () => { render.later = false; render(); scrollTo(0, 0); });
document.addEventListener('focusout', () => setTimeout(() => { if (render.later && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) { render.later = false; render(); } }, 80));

/* ---------- formulaires ---------- */
function captureSheet() {
  openSheet(`<h2>Noter</h2><textarea id="cap" autofocus placeholder="Une idée, une envie, un truc à faire…"></textarea>
  <p class="sub">Pour dicter : le micro du clavier. Tu trieras au point de 18 h 45.</p>
  <div class="btns"><button class="btn gold" data-do="capture">Noter</button><button class="btn" data-do="close">Annuler</button></div>`, () => {
    const v = val('cap'); if (!v) return; S.inbox.push({ id: uid(), text: v, created: new Date().toISOString() }); save(); closeSheet(); render(); toast('Noté');
  });
}
function taskSheet(t, fromInbox) {
  const isNew = !t; t = t || { title: fromInbox ? fromInbox.text : '', due: today(), mode: 'sonnerie' };
  openSheet(`<h2>${isNew ? 'Nouvelle tâche' : 'Tâche'}</h2>
  <label class="f">Intitulé<input id="tt" value="${esc(t.title)}" autofocus></label>
  <label class="f">Date (facultatif)<input id="td" type="date" value="${esc(t.due || '')}"></label>
  <label class="f">Rappel à (facultatif)<input id="th" type="time" value="${esc(t.remindAt ? t.remindAt.slice(11, 16) : '')}"></label>
  <label class="f">Façon de sonner<select id="tm">${modeOptions(t.mode || 'sonnerie')}</select></label>
  <label class="f">Note ou lien<input id="tn" value="${esc(t.note || '')}"></label>
  <div class="btns"><button class="btn gold" data-do="task">Enregistrer</button>${isNew ? '' : '<button class="btn" data-do="deltask">Supprimer</button>'}<button class="btn" data-do="close">Annuler</button></div>`, a => {
    if (a === 'deltask') { cancelNotif(nid(t.id)); S.tasks = S.tasks.filter(x => x.id !== t.id); save(); closeSheet(); render(); return; }
    const title = val('tt'); if (!title) return toast('Il faut un intitulé');
    const d = val('td') || null, h = val('th');
    if (h && !d) return toast('Un rappel demande une date');
    Object.assign(t, { title, due: d, remindAt: d && h ? d + 'T' + h : null, mode: val('tm'), note: val('tn') }); touch(t);
    if (isNew) { t.id = uid(); t.done = false; t.created = new Date().toISOString(); S.tasks.push(t); }
    if (fromInbox) S.inbox = S.inbox.filter(x => x.id !== fromInbox.id);
    scheduleTask(t); save(); closeSheet(); render(); toast(fromInbox ? 'Rangé en tâche' : 'Enregistré');
  });
}
function projectSheet(fromInbox) {
  const opts = active().map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  const objs = [...new Set(S.projects.map(p => p.obj))];
  openSheet(`<h2>Vers un projet</h2>
  <label class="f">Projet<select id="pp"><option value="new">Nouveau projet…</option>${opts}</select></label>
  <label class="f" id="pnew">Nom du nouveau projet<input id="pn" value="${esc(fromInbox ? fromInbox.text.slice(0, 60) : '')}"></label>
  <label class="f">Objectif<input id="po" list="objs" placeholder="Corps, Expert-comptable…"><datalist id="objs">${objs.map(o => `<option value="${esc(o)}">`).join('')}</datalist></label>
  <label class="f">Il sert à…<input id="ps" placeholder="ex. être fiable pour moi-même"></label>
  <label class="f">Prochaine étape (obligatoire)<input id="pe" value="${esc(fromInbox ? fromInbox.text : '')}"></label>
  <div class="btns"><button class="btn gold" data-do="proj">Enregistrer</button><button class="btn" data-do="close">Annuler</button></div>`, () => {
    const step = val('pe'); if (!step) return toast('Écris la prochaine étape');
    const sel = val('pp'), n = new Date().toISOString(), st = { id: uid(), title: step, done: false, created: n, touched: n };
    if (sel === 'new') {
      const name = val('pn'); if (!name) return toast('Nomme le projet');
      S.projects.push({ id: uid(), name, obj: val('po') || 'Divers', sert: val('ps') || '—', status: 'actif', wake: null, created: n, steps: [st], seal: sealFor(name) }); toast('Nouveau sceau à gagner : ' + sealFor(name)[0]);
    } else { const p = findProj(sel); p.steps.splice(p.steps.findIndex(x => !x.done) < 0 ? p.steps.length : p.steps.findIndex(x => !x.done), 0, st); }
    if (fromInbox) S.inbox = S.inbox.filter(x => x.id !== fromInbox.id);
    save(); closeSheet(); render(); if (sel !== 'new') toast('Rangé dans un projet');
  });
  const tog = () => { $('#pnew').style.display = val('pp') === 'new' ? '' : 'none'; document.getElementById('po').closest('label').style.display = val('pp') === 'new' ? '' : 'none'; document.getElementById('ps').closest('label').style.display = val('pp') === 'new' ? '' : 'none'; };
  $('#pp').addEventListener('change', tog); tog();
}
function sleepSheet(p, after) {
  openSheet(`<h2>Mettre en sommeil</h2><p class="sub">${esc(p.name)} sort de ta vue. Il se réveillera à la date choisie, avec un rappel.</p>
  <label class="f">Date de réveil<input id="wd" type="date" value="${key(addD(new Date(), 30))}"></label>
  <div class="btns"><button class="btn gold" data-do="sleep">Endormir</button><button class="btn" data-do="close">Annuler</button></div>`, () => {
    p.status = 'sommeil'; p.wake = val('wd') || null; scheduleWake(p); save(); closeSheet(); if (after) after(); render(); toast('En sommeil');
  });
}

function prayerSheet(memo) {
  const t = today(), ck = S.checks[t] || {};
  openSheet(`<h2>Prière du matin</h2>
  <div class="btns"><button class="btn small" data-do="memo">${memo ? 'Tout afficher' : 'Me tester (texte masqué)'}</button><button class="btn small" data-do="editp">Modifier les textes</button></div>
  <div class="${memo ? 'memo' : ''}" style="display:flex;flex-direction:column;gap:14px">${S.prayer.map(([h, x]) => `<div><div class="dayh">${esc(h)}</div><p class="pt" style="margin:4px 0 0;font-family:Cormorant,serif;font-size:20px;line-height:1.35;white-space:pre-wrap">${esc(x)}</p></div>`).join('')}</div>
  <div class="btns"><button class="btn gold" data-do="prayed">${ck.priere ? 'Faite ✓ (annuler)' : 'Prière faite'}</button><button class="btn" data-do="close">Fermer</button></div>`, a => {
    if (a === 'memo') return prayerSheet(!memo);
    if (a === 'prayed') { const c = S.checks[t] = S.checks[t] || {}; c.priere = !c.priere; awardSeals(); autoJalons(); save(); closeSheet(); render(); if (c.priere) toast('Bonne journée'); return; }
    if (a === 'editp') return openSheet(`<h2>Textes de la prière</h2><p class="sub">Un bloc par partie : une ligne « ## Titre », puis le texte.</p><textarea id="pr" style="min-height:50vh">${esc(S.prayer.map(([h, x]) => '## ' + h + '\n' + x).join('\n\n'))}</textarea><div class="btns"><button class="btn gold" data-do="savep">Enregistrer</button><button class="btn" data-do="close">Annuler</button></div>`, () => {
      const blocks = $('#pr').value.split(/^## /m).map(b => b.trim()).filter(Boolean).map(b => { const i = b.indexOf('\n'); return i < 0 ? [b, ''] : [b.slice(0, i).trim(), b.slice(i + 1).trim()]; });
      if (blocks.length) { S.prayer = blocks; save(); } prayerSheet();
    });
  });
  document.querySelectorAll('#sheet .memo .pt').forEach(p => p.addEventListener('click', () => p.classList.toggle('show')));
}

/* ---------- déblocage ---------- */
function unblock(kind) {
  const it = staleItems()[0]; if (!it) return;
  const obj = it.kind === 'step' ? it.s : it.t;
  if (kind === 'ok') { touch(obj); save(); render(); return; }
  if (kind === 'non') {
    if (it.kind === 'step') { it.p.status = 'archive'; } else { S.tasks = S.tasks.filter(x => x !== it.t); cancelNotif(nid(it.t.id)); }
    save(); render(); toast('Abandonné, sans regret'); return;
  }
  if (kind === 'tard') {
    if (it.kind === 'step') return sleepSheet(it.p);
    openSheet(`<h2>Pas maintenant</h2><label class="f">À reprendre le<input id="wd" type="date" value="${key(addD(new Date(), 14))}"></label><div class="btns"><button class="btn gold" data-do="ok">Reporter</button><button class="btn" data-do="close">Annuler</button></div>`, () => { it.t.due = val('wd'); touch(it.t); save(); closeSheet(); render(); });
    return;
  }
  const cfg = {
    gros: ['Trop gros', 'Découpe en petites étapes, une par ligne. Chacune doit tenir en 25 minutes.', 'textarea'],
    manque: ['Il me manque…', 'Qu’est-ce qui te manque ? Une tâche « Obtenir : … » passera en premier.', 'input'],
    flou: ['Flou ou peur', 'En une phrase, ce qui coince. Puis la plus petite action possible, faisable en deux minutes.', 'two']
  }[kind];
  openSheet(`<h2>${cfg[0]}</h2><p class="sub">${cfg[1]}</p>${cfg[2] === 'textarea' ? '<textarea id="ub" autofocus></textarea>' : '<input id="ub" autofocus>'}${cfg[2] === 'two' ? '<label class="f">Plus petite action (aujourd’hui)<input id="ub2"></label>' : ''}
  <div class="btns"><button class="btn gold" data-do="ub">Valider</button><button class="btn" data-do="close">Annuler</button></div>`, () => {
    const v = val('ub'), n = new Date().toISOString(); if (!v) return;
    const mk = t => ({ id: uid(), title: t, done: false, created: n, touched: n });
    if (kind === 'gros') {
      const lines = v.split('\n').map(x => x.trim()).filter(Boolean);
      if (it.kind === 'step') { const i = it.p.steps.indexOf(it.s); it.p.steps.splice(i, 1, ...lines.map(mk)); }
      else { S.projects.push({ id: uid(), name: it.t.title, obj: 'Divers', sert: '—', status: 'actif', wake: null, created: n, steps: lines.map(mk) }); S.tasks = S.tasks.filter(x => x !== it.t); }
    } else if (kind === 'manque') {
      if (it.kind === 'step') { const i = it.p.steps.indexOf(it.s); it.p.steps.splice(i, 0, mk('Obtenir : ' + v)); touch(it.s); }
      else { S.tasks.push(Object.assign(mk('Obtenir : ' + v), { due: today() })); touch(it.t); }
    } else {
      S.notes.push({ id: uid(), text: 'Blocage — ' + it.title + ' : ' + v, created: n }); touch(obj);
      const a = val('ub2'); if (a) S.tasks.push(Object.assign(mk(a), { due: today() }));
    }
    save(); closeSheet(); render(); toast('Débloqué');
  });
}

/* ---------- gestes de tri ---------- */
function bindSwipe() {
  const c = $('#triCard'); if (!c) return;
  let x0 = 0, y0 = 0, on = false;
  c.addEventListener('pointerdown', e => { on = true; x0 = e.clientX; y0 = e.clientY; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (on) c.style.transform = `translate(${e.clientX - x0}px,${Math.min(0, e.clientY - y0)}px) rotate(${(e.clientX - x0) / 30}deg)`; });
  const end = e => { if (!on) return; on = false; const dx = e.clientX - x0, dy = e.clientY - y0; c.style.transform = '';
    if (dx > 90) triAction('tache'); else if (dx < -90) triAction('tard'); else if (dy < -90) triAction('projet'); };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', () => { on = false; c.style.transform = ''; });
}
function triAction(a) {
  const it = S.inbox[0]; if (!it) return;
  const drop = () => { S.inbox.shift(); save(); render(); };
  if (a === 'tache') return taskSheet(null, it);
  if (a === 'projet') return projectSheet(it);
  if (a === 'tard') { S.envies.push({ id: uid(), text: it.text, created: new Date().toISOString() }); drop(); toast('Plus tard'); }
  if (a === 'ref') { S.notes.push({ id: uid(), text: it.text, created: new Date().toISOString() }); drop(); toast('Gardé comme note'); }
  if (a === 'fait') { S.log.push({ t: it.text, at: new Date().toISOString() }); drop(); toast('Fait'); }
  if (a === 'suppr') { drop(); toast('Supprimé'); }
}

/* ---------- version ---------- */
async function loadVersion() {
  try { const b = await (await fetch('build.json', { cache: 'no-store' })).json(); const e = $('#ver'); if (e) e.textContent = 'Compas V1 · version ' + b.build; window.__build = b.build; } catch (e) {}
}
async function checkUpdate() {
  try {
    const r = await (await fetch('https://api.github.com/repos/Vlad-oui/compas/releases/latest', { cache: 'no-store' })).json();
    const n = parseInt(String(r.tag_name || '').replace(/\D/g, ''), 10), cur = window.__build || 0;
    const apk = (r.assets || []).find(a => /\.apk$/.test(a.name));
    if (n > cur && apk) openSheet(`<h2>Mise à jour disponible</h2><p class="sub">Version ${n}. Télécharge le fichier puis ouvre-le : il remplace l'application en gardant tes données.</p><div class="btns"><a class="btn gold" href="${esc(apk.browser_download_url)}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center">Télécharger</a><button class="btn" data-do="close">Plus tard</button></div>`);
    else toast('Tu as la dernière version');
  } catch (e) { toast('Vérification impossible'); }
}

/* ---------- clics ---------- */
document.addEventListener('click', async e => {
  const d = e.target.closest('[data-do]');
  if (d) { if (d.dataset.do === 'close') return closeSheet(); if (sheetSubmit) return sheetSubmit(d.dataset.do); }
  if (e.target.closest('a[target]')) return;
  const el = e.target.closest('[data-prayer],[data-ticket],[data-habit],[data-task],[data-step],[data-edit],[data-open],[data-tri],[data-block],[data-newproj],[data-sleep],[data-archive],[data-delstep],[data-wake],[data-wakedate],[data-retri],[data-delenvie],[data-delnote],[data-shop],[data-delshop],[data-sync],[data-clearshop],[data-savesheet],[data-exact],[data-export],[data-import],[data-update],[data-point],[data-accompli],[data-recipe],[data-plus],[data-yesterday],[data-saverelay],[data-pushrelay],[data-dbreload],[data-copyreport],[data-mailreport],[data-meal],[data-cb],[data-ctab],[data-fbopen],[data-mset],[data-goj]');
  if (!el) return;
  const ds = el.dataset, t = today();
  if (ds.meal) { const m = meals(t), c = S.checks[t] = S.checks[t] || {}, was = held(t); m[ds.meal] = { '': 'c', c: 'd', d: '' }[m[ds.meal] || '']; c.cuisine = !!(m.m && m.s && (m.m === 'c' || m.s === 'c')); const jal = autoJalons(); save(); render(); if (jal.length) toast('Jalon atteint : ' + jal[0].title + ' · sceau gagné'); else if (!was && held(t)) toast('Jour tenu · cap maintenu'); return; }
  if (ds.habit) { const c = S.checks[t] = S.checks[t] || {}; const was = held(t); c[ds.habit] = !c[ds.habit]; const got = awardSeals(), jal = autoJalons(); save(); render(); if (jal.length) toast('Jalon atteint : ' + jal[0].title + ' · sceau gagné'); else if (got.length) toast('Sceau gagné : ' + got[0].name); else if (!was && held(t)) toast('Jour tenu · cap maintenu'); return; }
  if (ds.task) { const x = findTask(ds.task); x.done = !x.done; x.doneAt = x.done ? new Date().toISOString() : null; touch(x); scheduleTask(x); save(); render(); return; }
  if (ds.step) { const [pid, sid] = ds.step.split('|'), p = findProj(pid), s = p.steps.find(z => z.id === sid); s.done = !s.done; s.doneAt = s.done ? new Date().toISOString() : null; const nx = nextStep(p); if (nx) touch(nx); save(); render(); if (s.done) toast(nx ? 'Suivante : ' + nx.title : 'Projet sans étape restante'); return; }
  if (ds.edit) return taskSheet(findTask(ds.edit));
  if (ds.open) { openProj = openProj === ds.open ? null : ds.open; if (route() !== 'projets') location.hash = '#projets'; else render(); return; }
  if (ds.tri) return triAction(ds.tri);
  if (ds.block) return unblock(ds.block);
  if ('newproj' in ds) return projectSheet(null);
  if (ds.sleep) return sleepSheet(findProj(ds.sleep), () => { openProj = null; });
  if ('recipe' in ds) return recipeSheet(+ds.recipe);
  if (ds.mset) { const [w, v] = ds.mset.split('|'), t = today(), was = held(t), cur = meals(t)[w]; setMeal(t, w, cur === v ? '' : v); const jal = autoJalons(); save(); render(); if (jal.length) toast('Jalon atteint : ' + jal[0].title + ' · sceau gagné'); else if (!was && held(t)) toast('Jour tenu · cap maintenu'); return; }
  if ('goj' in ds) { (S.ui = S.ui || {}).ctab = 'jour'; save(); }
  if (ds.ctab) { (S.ui = S.ui || {}).ctab = ds.ctab; save(); render(); scrollTo(0, 0); return; }
  if (ds.fbopen != null) { const x = S.recipes[+ds.fbopen]; if (x) openFeedback(x); return; }
  if (ds.cb) { const r = (S.cookbook || {})[ds.cb]; if (r) openRecipe(r, true); return; }
  if (ds.plus) { const [pid, sid] = ds.plus.split('|'), p = findProj(pid), st = p.steps.find(z => z.id === sid); st.count = (st.count || 0) + 1; let msg = st.title + ' : ' + st.count + '/' + st.target; if (st.count >= st.target) { st.done = true; st.doneAt = new Date().toISOString(); const id = 'j:' + st.id; if (!S.seals.some(z => z.id === id)) S.seals.push({ id, name: st.target + ' ' + st.title.toLowerCase(), glyph: String(st.target), at: st.doneAt }); msg = 'Atteint : ' + st.title + ' (sceau gagné)'; } save(); render(); toast(msg); return; }
  if ('yesterday' in ds) {
    const y = key(addD(new Date(), -1)), c = S.checks[y] = S.checks[y] || {};
    openSheet(`<h2>Oubli d’hier</h2><p class="sub">Coche seulement ce que tu as vraiment fait hier. Au-delà d’hier, on ne rattrape pas.</p><div class="grid2">${S.habits.map(h => `<button class="habit${c[h.id] ? ' on' : ''}" data-yh="${esc(h.id)}"><span class="box"></span><span>${esc(h.label)}</span></button>`).join('')}</div><div class="btns"><button class="btn gold" data-do="close">Fermer</button></div>`);
    document.querySelectorAll('#sheet [data-yh]').forEach(bt => bt.addEventListener('click', ev => { ev.stopPropagation(); c[bt.dataset.yh] = !c[bt.dataset.yh]; bt.classList.toggle('on', !!c[bt.dataset.yh]); const g = autoJalons(); save(); if (g.length) toast('Jalon atteint : ' + g[0].title); }));
    return;
  }
  if (ds.accompli) { const p = findProj(ds.accompli); return openSheet(`<h2>${esc(p.name)} accompli ?</h2><div style="display:flex;gap:14px;align-items:center">${wax(p.seal[1], true, true)}<div><b>Sceau : ${esc(p.seal[0])}</b><p class="sub">Appose-le seulement si l’engagement est vraiment tenu.</p></div></div><label class="f">Nom du sceau<input id="sn" value="${esc(p.seal[0])}"></label><div class="btns"><button class="btn gold" data-do="seal">Apposer le sceau</button><button class="btn" data-do="close">Pas encore</button></div>`, () => { p.seal = [val('sn') || p.seal[0], p.seal[1]]; p.sealed = new Date().toISOString(); p.status = 'archive'; openProj = null; save(); closeSheet(); location.hash = '#bord'; toast('Sceau apposé : ' + p.seal[0]); }); }
  if (ds.archive) { findProj(ds.archive).status = 'archive'; openProj = null; save(); render(); toast('Archivé'); return; }
  if (ds.delstep) { const [pid, sid] = ds.delstep.split('|'), p = findProj(pid); p.steps = p.steps.filter(z => z.id !== sid); save(); render(); return; }
  if (ds.wake) { const p = findProj(ds.wake); p.status = 'actif'; p.wake = null; p.steps.forEach(touch); scheduleWake(p); save(); render(); toast(p.name + ' est réveillé'); return; }
  if (ds.wakedate) return sleepSheet(findProj(ds.wakedate));
  if (ds.retri) { const i = S.envies.findIndex(z => z.id === ds.retri); S.inbox.push({ id: uid(), text: S.envies[i].text, created: new Date().toISOString() }); S.envies.splice(i, 1); save(); render(); toast('Renvoyé au tri'); return; }
  if (ds.delenvie) { S.envies = S.envies.filter(z => z.id !== ds.delenvie); save(); render(); return; }
  if (ds.delnote) { S.notes = S.notes.filter(z => z.id !== ds.delnote); save(); render(); return; }
  if (ds.shop) { const x = S.shop.find(z => z.id === ds.shop); x.done = !x.done; save(); render(); return; }
  if (ds.delshop) { S.shop = S.shop.filter(z => z.id !== ds.delshop); save(); render(); return; }
  if ('sync' in ds) return sync(true);
  if ('clearshop' in ds) { S.shop = S.shop.filter(z => !z.done); save(); render(); return; }
  if ('saverelay' in ds) { S.settings.relayUrl = val('relayUrl'); S.settings.relayToken = val('relayToken'); save(); toast('Relais enregistré'); if (native) pushRelay(true); else { location.hash = '#tableau'; loadDashboard(true); } return; }
  if ('pushrelay' in ds) return pushRelay(true);
  if ('dbreload' in ds) return loadDashboard(true);
  if ('copyreport' in ds) { navigator.clipboard.writeText(val('report')).then(() => toast('Compte rendu copié')); return; }
  if ('mailreport' in ds) { S.settings.temoin = val('temoin'); save(); location.href = 'mailto:' + encodeURIComponent(S.settings.temoin) + '?subject=' + encodeURIComponent('Ma semaine — Compas') + '&body=' + encodeURIComponent(val('report')); return; }
  if ('savesheet' in ds) { let v = val('sheetId'); const m = v.match(/\/d\/([A-Za-z0-9_-]+)/); if (m) v = m[1]; S.settings.sheetId = v; save(); toast('Tableur enregistré'); sync(true); return; }
  if ('point' in ds) { S.settings.point = !S.settings.point; save(); schedulePoint(); render(); return; }
  if ('prayer' in ds) return prayerSheet();
  if ('ticket' in ds) return openSheet(`<h2>Ticket de caisse</h2><p class="sub">Pour que je saisisse tes prix : dans Google Drive, touche « + », puis « Scanner », photographie le ticket et enregistre-le dans le dossier « Compas — tickets de caisse ». Je le lirai le vendredi.</p><div class="btns"><a class="btn gold" href="${TICKETS}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center">Ouvrir le dossier</a><button class="btn" data-do="close">Fermer</button></div>`);
  if ('exact' in ds) { try { await LN.changeExactNotificationSetting(); } catch (er) { toast('Réglage indisponible sur ce téléphone'); } return; }
  if ('export' in ds) { const txt = JSON.stringify(S); try { await navigator.clipboard.writeText(txt); toast('Sauvegarde copiée'); } catch (er) { openSheet(`<h2>Sauvegarde</h2><textarea readonly>${esc(txt)}</textarea><button class="btn" data-do="close">Fermer</button>`); } return; }
  if ('import' in ds) return openSheet(`<h2>Restaurer</h2><p class="sub">Colle une sauvegarde. Elle remplace les données actuelles.</p><textarea id="imp" autofocus></textarea><div class="btns"><button class="btn gold" data-do="imp">Restaurer</button><button class="btn" data-do="close">Annuler</button></div>`, () => { try { const n = JSON.parse(val('imp')); if (n.v !== 1) throw 0; S = n; save(); closeSheet(); render(); toast('Restauré'); } catch (er) { toast('Sauvegarde illisible'); } });
  if ('update' in ds) return checkUpdate();
});
document.addEventListener('click', e => {
  const z = e.target.closest('[data-zoom]'); if (!z) return; e.preventDefault(); e.stopPropagation();
  const works = monthLib().filter(x => x.type === 'oeuvre'), w = z.dataset.zoom === 'today' ? ofDay().w : works[+z.dataset.zoom]; if (!w) return;
  const d = document.createElement('div'); d.className = 'zoom';
  d.innerHTML = `<img src="${esc(w.image.replace('width=900', 'width=2000'))}" alt="${esc(w.titre)}" onerror="this.src='${esc(w.image)}'"><p>${esc(w.titre)}<small>${esc(w.auteur)}</small></p><p class="sub" style="font-size:13px;color:var(--mute)">${esc(w.texte)}</p>`;
  d.addEventListener('click', () => d.remove()); document.body.appendChild(d);
}, true);
$('#halo').addEventListener('click', () => {
  const list = (S.news || []).slice(-Math.max(S.unseen, 1)), g = {};
  list.forEach(x => (g[x.k] = g[x.k] || []).push(x));
  openSheet(`<h2>Ajouté par Claude</h2><p class="sub">Ce que Claude a déposé depuis ta dernière visite (courses du tableur, tâches).</p>${Object.keys(g).map(k => `<div class="dayh">${esc(k)} (${g[k].length})</div>${g[k].map(x => `<div class="sub" style="padding:4px 0">${esc(x.t)}${x.d ? ' · ' + esc(frDay(x.d, { weekday: 'short', day: 'numeric', month: 'short' })) : ''}</div>`).join('')}`).join('') || '<p class="sub">Détail indisponible pour les ajouts plus anciens.</p>'}
  <div class="btns"><button class="btn gold" data-do="seen">Vu</button>${g.Courses ? '<button class="btn" data-do="goshop">Voir les courses</button>' : ''}</div>`, a => { S.unseen = 0; S.news = S.news.slice(-60); save(); closeSheet(); if (a === 'goshop') location.hash = '#courses'; render(); });
});
$('#fab').addEventListener('click', captureSheet);
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.dataset.addstep) { const v = f.s.value.trim(); if (!v) return; const p = findProj(f.dataset.addstep), n = new Date().toISOString(); p.steps.push({ id: uid(), title: v, done: false, created: n, touched: n }); save(); f.s.value = ''; f.s.blur(); render(); }
  if ('addshop' in f.dataset) { const v = f.a.value.trim(); if (!v) return; S.shop.push({ id: uid(), name: v, qty: '', aisle: '', day: today(), done: false }); save(); f.a.value = ''; f.a.blur(); render(); }
});

/* ---------- démarrage ---------- */
wakeDue();
render();
initNotif();
S.tasks.forEach(t => { if (t.remindAt && !t.done) scheduleTask(t); });
S.projects.forEach(scheduleWake);
sync(false); setTimeout(() => { pullCmds(); pushRelay(false); sendJournal(false); }, 4000);
addEventListener('online', () => sync(false));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { wakeDue(); render(); sync(false); pullCmds(); sendJournal(false); } });
if (!native && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();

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
  S.tasks.filter(x => x.due && x.due >= lim && x.due < t).forEach(x => { if (x.done && (x.doneAt || '').slice(0, 10) <= x.due) kept++; else if (x.done) late++; else open++; });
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
function closeSheet() { $('#overlay').hidden = true; $('#sheet').innerHTML = ''; sheetSubmit = null; }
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
    if (Notification.permission === 'granted') setTimeout(() => { try { new Notification(title, { body, icon: 'icon-192.png' }); } catch (e) {} }, ms);
  }
}
async function cancelNotif(id) { if (LN) { try { await LN.cancel({ notifications: [{ id }] }); } catch (e) {} } }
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
    if (rowsR.length) S.recipes = rowsR.filter(r => r.jour && (r.lien || r.etapes)).map(r => ({ jour: r.jour, repas: r.repas || '', titre: r.titre || '', lien: r.lien || '', note: r.note || '', duree: r.duree || '', ingredients: r.ingredients || '', etapes: r.etapes || '', reussi: r.reussi || '', piege: r.piege || '', conserver: r.conserver || '', anecdote: r.anecdote || '' }));
    S.lastSync = new Date().toISOString();
    if (added) { S.unseen = (S.unseen || 0) + added; if (manual) toast(added + ' ajout' + (added > 1 ? 's' : '') + ' de Claude'); }
    else if (manual) toast('À jour');
    save(); render();
  } catch (e) { if (manual) toast('Synchronisation impossible (' + e.message + ')'); }
  syncing = false;
}

/* ---------- vues ---------- */
const ROSE = '<svg class="rose" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="25" stroke-opacity=".5"/><path d="M32 4 37 27 60 32 37 37 32 60 27 37 4 32 27 27Z"/><path d="M32 18 34 30 46 32 34 34 32 46 30 34 18 32 30 30Z" stroke-opacity=".7"/></svg>';
function vToday() {
  const t = today(), doy = Math.floor((parse(t) - parse(t.slice(0, 4) + '-01-01')) / DAY), ck = S.checks[t] || {};
  const od = ofDay();
  const due = S.tasks.filter(x => !x.done && x.due && x.due <= t).sort((a, b) => (a.due + (a.remindAt || '')).localeCompare(b.due + (b.remindAt || '')));
  const loose = S.tasks.filter(x => !x.done && !x.due).slice(0, 3);
  const doneToday = S.tasks.filter(x => x.done && (x.doneAt || '').slice(0, 10) === t);
  const steps = active().map(p => [p, nextAction(p)]).filter(([, s]) => s);
  return `
  <div class="muse">${od.w && od.w.image ? `<img class="muse-hero" src="${esc(od.w.image)}" alt="${esc(od.w.titre)}" data-zoom="today" onerror="this.remove()">` : ''}<div>${od.w ? `<span class="wt">${esc(od.w.titre)} · ${esc(od.w.auteur.split(',')[0])}</span>` : ''}<div class="line">${esc(od.line)}</div><q>${esc(od.q[0])}</q><cite>${esc(od.q[1])}</cite><span class="rule">Rule of the day: ${esc(od.r[0])}</span><a class="sub" href="#biblio" style="display:inline-block;margin-top:8px;color:var(--gold)">Bibliothèque du mois →</a></div></div>
  <section class="sec"><div class="sec-h">Fondations<small>${Object.values(ck).filter(Boolean).length}/${S.habits.length}</small></div>
    <div class="grid2">${S.habits.map(h => `<button class="habit${ck[h.id] ? ' on' : ''}" ${h.prayer ? 'data-prayer' : `data-habit="${esc(h.id)}"`} aria-pressed="${!!ck[h.id]}"><span class="box"></span><span>${esc(h.label)}${h.prayer ? '<small class="sub" style="display:block">Toucher pour la lire</small>' : ''}${h.hint ? `<small class="sub" style="display:block">${esc(h.hint)}</small>` : ''}</span></button>`).join('')}</div><button class="linkish" data-yesterday>Oubli d’hier ?</button></section>
  <section class="sec"><div class="sec-h">À faire</div>
    ${due.concat(loose).concat(doneToday).map(taskRow).join('') || '<div class="empty">Rien d’échu aujourd’hui.</div>'}</section>
  <section class="sec"><div class="sec-h">Prochaines étapes</div>
    ${steps.map(([p, s]) => `<div class="card"><div class="row"><button class="chk" data-step="${p.id}|${s.id}" aria-label="Étape faite"><span class="box"></span></button><div class="grow" data-open="${p.id}"><span class="t">${esc(s.title)}</span><span class="sub">${esc(p.name)} · sert : ${esc(p.sert)}</span></div></div></div>`).join('') || '<div class="empty">Aucun projet actif.</div>'}</section>`;
}
function cuisineCard() {
  const r = (S.recipes || []).filter(x => x.jour === today());
  if (!r.length) return '<div class="empty">Pas de recette prévue aujourd’hui.</div>';
  const an = r.map(x => x.anecdote).filter(Boolean)[0];
  return `${an ? `<div class="muse anec"><div><span class="wt">Histoire du jour</span><p>${esc(an)}</p></div></div>` : ''}<section class="sec"><div class="sec-h">Recettes du jour</div><div class="recipes">${r.map(x => {
    const i = S.recipes.indexOf(x), inner = `<span class="lbl">${esc(x.repas)}${x.duree ? ' · ' + esc(x.duree) : ''}</span><b>${esc(x.titre)}</b>${x.note ? `<span class="sub">${esc(x.note)}</span>` : ''}<span class="go">Ouvrir la recette →</span>`;
    return x.etapes ? `<button class="recipe" data-recipe="${i}">${inner}</button>` : `<a class="recipe" href="${esc(x.lien)}" target="_blank" rel="noopener">${inner}</a>`;
  }).join('')}</div></section>`;
}
const lines = t => String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
function recipeSheet(i) {
  const x = S.recipes[i]; if (!x) return;
  const k = 'r:' + x.jour + ':' + x.repas, st = (S.rdone = S.rdone || {})[k] = (S.rdone || {})[k] || {};
  const steps = lines(x.etapes).map((t0, j) => {
    const tm = t0.match(/⏱\s*(\d+)\s*min(?:\s*\[([^\]]+)\])?/), min = tm ? +tm[1] : 0;
    const alerts = tm && tm[2] ? tm[2].split(';').map(a => a.match(/^\s*(\d+)\s*:\s*(.+?)\s*$/)).filter(Boolean).map(a => [+a[1], a[2]]) : [];
    const t = t0.replace(/\s*\[[^\]]*\]/, ''), m = t.match(/^([^:]{2,40})\s:\s(.*)$/);
    return `<div class="rstep${st['s' + j] ? ' done' : ''}" data-rstep="${j}"><span class="n">${j + 1}</span><div>${m ? `<b>${esc(m[1])}</b> ${esc(m[2])}` : esc(t)}${alerts.length ? `<ul class="ralerts">${alerts.map(a => `<li>à ${a[0]} min : ${esc(a[1])}</li>`).join('')}</ul>` : ''}${min ? ` <button class="btn small" data-timer="${min}" data-tj="${j}" data-alerts="${esc(JSON.stringify(alerts))}" data-tlabel="${esc((m ? m[1] : x.titre))}">Minuteur ${min} min</button>` : ''}</div></div>`;
  }).join('');
  const ing = lines(x.ingredients).map((t, j) => `<label class="ring"><input type="checkbox" data-ring="${j}" ${st['i' + j] ? 'checked' : ''}> ${esc(t)}</label>`).join('');
  openSheet(`<div class="recipe-full"><span class="kicker">${esc(x.repas)}${x.duree ? ' · ' + esc(x.duree) : ''}</span><h2>${esc(x.titre)}</h2>
  ${ing ? `<div class="dayh">Sortir et peser</div><div class="rings">${ing}</div>` : ''}
  <div class="dayh">Étapes</div><div class="rsteps">${steps}</div>
  ${x.reussi ? `<div class="rbox ok"><b>C’est réussi si</b> ${esc(x.reussi)}</div>` : ''}${x.piege ? `<div class="rbox ko"><b>Piège</b> ${esc(x.piege)}</div>` : ''}${x.conserver ? `<div class="rbox"><b>À garder</b> ${esc(x.conserver)}</div>` : ''}
  <div class="btns"><button class="btn gold" data-do="close">Fermer</button>${x.lien ? `<a class="btn" href="${esc(x.lien)}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center">Diapositive</a>` : ''}</div></div>`);
  const sh = $('#sheet');
  sh.querySelectorAll('[data-rstep]').forEach(el => el.addEventListener('click', e => { if (e.target.closest('[data-timer]')) return; const j = el.dataset.rstep; st['s' + j] = !st['s' + j]; el.classList.toggle('done', st['s' + j]); save(); }));
  sh.querySelectorAll('[data-ring]').forEach(el => el.addEventListener('change', () => { st['i' + el.dataset.ring] = el.checked; save(); }));
  const tick = () => sh.querySelectorAll('[data-timer]').forEach(el => {
    const t0 = st['t' + el.dataset.tj]; if (!t0) return; const n = +el.dataset.timer, left = Math.round((t0 + n * 60000 - Date.now()) / 1000);
    el.disabled = true; el.textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} restantes` : 'Terminé';
    const al = JSON.parse(el.dataset.alerts || '[]'), lis = el.parentNode.querySelectorAll('.ralerts li'); al.forEach((a, k) => lis[k] && lis[k].classList.toggle('past', Date.now() >= t0 + a[0] * 60000));
  });
  sh.querySelectorAll('[data-timer]').forEach(el => el.addEventListener('click', e => {
    e.stopPropagation(); const n = +el.dataset.timer, t0 = Date.now(), base = 9000 + (+el.dataset.tj) * 20;
    st['t' + el.dataset.tj] = t0; save();
    notifyAt(base, 'Minuteur : ' + el.dataset.tlabel, n + ' min écoulées', new Date(t0 + n * 60000), 'cloche');
    JSON.parse(el.dataset.alerts || '[]').forEach((a, k) => notifyAt(base + 1 + k, a[1], 'À ' + a[0] + ' min (' + el.dataset.tlabel + ')', new Date(t0 + a[0] * 60000), 'cloche'));
    tick();
  }));
  tick(); clearInterval(window.__rt); window.__rt = setInterval(() => { if (!document.body.contains(sh) || !sh.querySelector('[data-timer]')) return clearInterval(window.__rt); tick(); }, 1000);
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
  <div class="card"><span class="t" style="font-family:Cinzel,serif;font-size:22px">${esc(g.name)}</span><span class="sub">${g.r.kept} jour${g.r.kept > 1 ? 's' : ''} tenu${g.r.kept > 1 ? 's' : ''} sur ${Math.max(g.r.tot, 7)} comptés (${Math.round(g.r.rate * 100)} %)${g.next ? ' · ' + esc(g.next) + ' à ' + g.need + ' %' : ''}</span>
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
    + `<button class="btn soft" data-newproj>Nouveau projet</button>`;
}
function stepRow(p, s) {
  if (s.kind === 'jalon' || s.kind === 'compteur') {
    const [a, b] = stepProgress(s);
    return `<div class="row"><span class="kind">${s.kind === 'jalon' ? '◷' : '#'}</span><div class="grow"><span class="t">${esc(s.title)}</span><span class="sub">${esc(kindLbl(s))}</span><div class="bar"><i style="width:${Math.round(a / b * 100)}%"></i></div></div>${s.kind === 'compteur' ? `<button class="btn small" data-plus="${p.id}|${s.id}">+1</button>` : ''}</div>`;
  }
  return `<div class="row"><button class="chk" data-step="${p.id}|${s.id}" aria-label="Étape faite"><span class="box"></span></button><div class="grow"><span class="t">${esc(s.title)}</span></div></div>`;
}
function projCard(p) {
  const s = nextAction(p), tracked = p.steps.filter(x => !x.done && x.kind && x.kind !== 'action'), done = p.steps.filter(x => x.done).length, open = openProj === p.id;
  return `<div class="proj" id="p-${p.id}"><div class="row">${wax(p.seal[1], false)}<div class="grow" data-open="${p.id}"><h3>${esc(p.name)}</h3><span class="sub">sert : ${esc(p.sert)}</span></div><span class="sub">${done}/${p.steps.length}</span></div>
  <div class="bar"><i style="width:${p.steps.length ? Math.round(done / p.steps.length * 100) : 0}%"></i></div>
  ${s ? `<div class="next"><span class="lbl">Prochaine action</span>${stepRow(p, s)}</div>` : ''}${tracked.length ? `<div class="next"><span class="lbl">En cours</span>${tracked.map(x => stepRow(p, x)).join('')}</div>` : ''}${!s && !tracked.length ? '<div class="cl">Plus d’étape : ajoute la suivante, ou archive le projet.</div>' : ''}
  <button class="btn small" data-open="${p.id}">${open ? 'Replier' : 'Voir l’arborescence'}</button>
  ${open ? `<div class="tree">${p.steps.map(x => `<div class="row${x.done ? ' done' : ''}">${!x.kind || x.kind === 'action' ? `<button class="chk" data-step="${p.id}|${x.id}" aria-label="Basculer"><span class="box${x.done ? ' on' : ''}"></span></button>` : `<span class="kind">${x.kind === 'jalon' ? '◷' : '#'}</span>`}<span class="t" style="font-weight:400;font-size:15px">${esc(x.title)}${x.kind && !x.done ? ` <small class="sub">· ${esc(kindLbl(x))}</small>` : ''}</span><button class="chip" data-delstep="${p.id}|${x.id}" aria-label="Supprimer l’étape">×</button></div>`).join('')}</div>
  <form class="btns" data-addstep="${p.id}"><input name="s" placeholder="Ajouter une étape" style="flex:1 1 200px"><button class="btn small">Ajouter</button></form>
  <div class="btns"><button class="btn small" data-sleep="${p.id}">Mettre en sommeil</button><button class="btn small" data-accompli="${p.id}">Accompli : apposer le sceau</button><button class="btn small" data-archive="${p.id}">Archiver</button></div>` : ''}</div>`;
}
let openProj = null;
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
  S.shop.forEach(x => { if (x.done && x.day && x.day < t) return; const k = !x.day ? 'zz' : x.day < t ? '00' : x.day; (g[k] = g[k] || []).push(x); });
  const name = k => k === 'zz' ? 'Sans date' : k === '00' ? 'Restés d’avant' : k === t ? 'Aujourd’hui' : frDay(k);
  const ord = (a, b) => (AISLE[(a.aisle || '').toLowerCase()] || 9) - (AISLE[(b.aisle || '').toLowerCase()] || 9) || a.name.localeCompare(b.name);
  const keys = Object.keys(g).sort(), now = keys.filter(k => k <= t || k === 'zz'), later = keys.filter(k => !now.includes(k));
  const block = k => `<section class="sec"><div class="sec-h">${esc(name(k))}<small>${g[k].filter(x => !x.done).length} restants</small></div>${g[k].sort(ord).map(x => `<div class="card${x.done ? ' done' : ''}"><div class="row"><button class="chk" data-shop="${x.id}" aria-label="Pris"><span class="box${x.done ? ' on' : ''}"></span></button><div class="grow"><span class="t">${esc(x.name)}${x.qty ? ' · ' + esc(x.qty) : ''}</span><span class="sub">${esc([x.aisle, x.price ? x.price + ' €' : '', x.note].filter(Boolean).join(' · '))}</span></div><button class="chip" data-delshop="${x.id}" aria-label="Supprimer">×</button></div></div>`).join('')}</section>`;
  return `${cuisineCard()}<div class="sec-h" style="margin-top:22px">Courses</div>${now.map(block).join('') || '<div class="empty">Rien à acheter aujourd’hui.</div>'}
  ${later.length ? `<details class="sec"><summary class="btn small" style="list-style:none;display:inline-flex;align-items:center">Les jours suivants (${later.reduce((n, k) => n + g[k].filter(x => !x.done).length, 0)} articles)</summary>${later.map(block).join('')}</details>` : ''}
  <button class="btn soft" data-ticket>Photographier un ticket de caisse</button>
  <form class="btns" data-addshop><input name="a" placeholder="Article et quantité" style="flex:1 1 200px"><button class="btn small">Ajouter</button></form>
  <div class="btns"><button class="btn small" data-sync>Synchroniser</button><button class="btn small" data-clearshop>Retirer les articles pris</button></div>
  <p class="sub">${S.lastSync ? 'Dernière synchronisation : ' + esc(new Date(S.lastSync).toLocaleString('fr-FR')) : 'Pas encore synchronisé.'}</p>`;
}
function vReglages() {
  return `<label class="f">Identifiant du tableur de Claude<input id="sheetId" value="${esc(S.settings.sheetId)}" placeholder="Collé depuis l'adresse du tableur"></label>
  <div class="btns"><button class="btn soft" data-savesheet>Enregistrer</button><button class="btn" data-sync>Synchroniser</button></div>
  <button class="habit${S.settings.point ? ' on' : ''}" data-point aria-pressed="${!!S.settings.point}"><span class="box"></span><span>Rappel quotidien du point de 18 h 45</span></button>
  ${native ? `<div class="btns"><button class="btn small" data-exact>Autoriser les rappels à l'heure exacte</button></div>` : '<p class="sub">Sur le PC, les rappels ne sonnent que si la page est ouverte.</p>'}
  <div class="sec-h">Relais vers Claude</div>
  <p class="sub">Envoie ton avancement (fondations, projets, tâches) vers ton tableur privé, que Claude lit à la demande et que le tableau de bord du PC affiche. Envoi automatique après chaque changement, quand il y a du réseau.</p>
  <label class="f">Adresse du relais<input id="relayUrl" value="${esc(S.settings.relayUrl || '')}" placeholder="https://script.google.com/macros/s/…/exec"></label>
  <label class="f">Jeton<input id="relayToken" value="${esc(S.settings.relayToken || '')}"></label>
  <div class="btns"><button class="btn soft" data-saverelay>Enregistrer</button><button class="btn" data-pushrelay>Envoyer maintenant</button></div>
  <p class="sub">${S.relayAt ? 'Dernier envoi : ' + esc(new Date(S.relayAt).toLocaleString('fr-FR')) : 'Jamais envoyé.'}</p>
  <div class="sec-h">Sauvegarde</div>
  <p class="sub">Tes données vivent sur cet appareil. Copie la sauvegarde de temps en temps (dans une note, un mail à toi-même).</p>
  <div class="btns"><button class="btn small" data-export>Copier la sauvegarde</button><button class="btn small" data-import>Restaurer une sauvegarde</button></div>
  <div class="sec-h">Version</div><p class="sub" id="ver">Compas V1</p><div class="btns"><button class="btn small" data-update>Chercher une mise à jour</button></div>`;
}

/* ---------- relais d'état (Claude et tableau de bord du PC) ---------- */
function snapshot() {
  const t = today(), g = grade(), c = chain(), m = miles(), pr = promises(), r7 = regularity(7);
  const days = []; for (let i = 59; i >= 0; i--) { const k = key(addD(new Date(), -i)); if (k < startKey()) continue; const d = S.checks[k] || {}; days.push([k].concat(S.habits.map(h => d[h.id] ? 1 : 0), [nChecks(k), held(k) ? 'oui' : 'non'])); }
  const synthese = [['clé', 'valeur'], ['mise à jour', new Date().toISOString()], ['grade', g.name], ['régularité 28 j', Math.round(g.r.rate * 100) + ' %'], ['jours tenus (7 j)', r7.kept + '/' + Math.max(r7.tot, 1)], ['cap (jours sans double manquement)', c.n], ['milles', m], ['port', port(m).here[1]], ['sceaux', S.seals.length], ['tâches datées tenues (28 j)', pr.kept + ' à temps, ' + pr.late + ' en retard, ' + pr.open + ' non faites'], ['fondations du jour', nChecks(t) + '/' + S.habits.length]];
  const projets = [['projet', 'statut', 'étape', 'type', 'fait', 'progression', 'fait le']];
  S.projects.forEach(p => p.steps.forEach(st => { const pg = stepProgress(st); projets.push([p.name, p.status, st.title, st.kind || 'action', st.done ? 'oui' : 'non', pg ? pg[0] + '/' + pg[1] : '', (st.doneAt || '').slice(0, 10)]); }));
  const taches = [['titre', 'échéance', 'fait', 'fait le', 'en retard']].concat(S.tasks.slice(-80).map(x => [x.title, x.due || '', x.done ? 'oui' : 'non', (x.doneAt || '').slice(0, 10), !x.done && x.due && x.due < t ? 'oui' : '']));
  const etat = { at: new Date().toISOString(), habits: S.habits, checks: Object.fromEntries(Object.entries(S.checks).filter(([k]) => k >= key(addD(new Date(), -120)))), projects: S.projects, tasks: S.tasks.slice(-150), seals: S.seals, created: S.created, sleep: (S.sleep || []).slice(-60), synthese };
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
  dbLoading = false; if (route() === 'tableau') render();
}
function vTableau() {
  if (!S.settings.relayUrl) return `<div class="empty">Renseigne l’adresse et le jeton du relais dans Réglages (les mêmes que sur le téléphone).</div>`;
  if (!DB) { try { DB = JSON.parse(localStorage.getItem('compas.db') || 'null'); } catch (e) {} }
  loadDashboard(false);
  if (!DB) return '<div class="empty">Chargement de l’état du téléphone…</div>';
  const t = today(), H = DB.habits || [], C = DB.checks || {}, syn = Object.fromEntries((DB.synthese || []).slice(1));
  const days = []; for (let i = 41; i >= 0; i--) days.push(key(addD(new Date(), -i)));
  const startK = (DB.created || '').slice(0, 10) || days[0];
  const cell = (k, h) => k < startK ? 'pre' : (C[k] || {})[h] ? 'on' : k === t ? 'now' : 'off';
  const heat = `<div class="heat"><div class="hrow head"><span></span>${days.map((k, i) => `<i title="${k}">${i % 7 === 0 ? k.slice(8) : ''}</i>`).join('')}</div>${H.map(h => `<div class="hrow"><span>${esc(h.label)}</span>${days.map(k => `<i class="${cell(k, h.id)}" title="${k}"></i>`).join('')}</div>`).join('')}<div class="hrow"><span><b>Jour tenu</b></span>${days.map(k => { const n = Object.values(C[k] || {}).filter(Boolean).length; return `<i class="${k < startK ? 'pre' : n >= FLOOR ? 'held' : k === t ? 'now' : 'off'}" title="${k} : ${n}"></i>`; }).join('')}</div></div>`;
  let hist = 0; for (let i = 0; i <= 14; i++) { if (key(addD(new Date(), -i)) >= startK) hist++; }
  const rate = id => { let n = 0, d = 0; for (let i = 0; i < 14; i++) { const k = key(addD(new Date(), -i)); if (k < startK) break; d++; if ((C[k] || {})[id]) n++; } return d ? n / d : 0; };
  const cnt = (id, w) => { let n = 0; for (let i = 0; i < w; i++) if ((C[key(addD(new Date(), -i))] || {})[id]) n++; return n; };
  const proj = (DB.projects || []).filter(p => p.status === 'actif').map(p => {
    const rows = p.steps.map(st => {
      let pg = '', proj = '';
      if (st.kind === 'jalon') { const c = Math.min(cnt(st.habit, st.window), st.need), r = rate(st.habit); pg = `${c}/${st.need}`; if (!st.done && hist < 5) proj = 'projection dans ' + (5 - hist) + ' jour' + (5 - hist > 1 ? 's' : '') + ' (pas assez de recul)'; else if (!st.done) proj = r * st.window >= st.need ? `à ce rythme (${Math.round(r * 100)} %) : vers le ${frDay(key(addD(new Date(), Math.ceil((st.need - c) / Math.max(r, .01)))), { day: 'numeric', month: 'long' })}` : `à ce rythme (${Math.round(r * 100)} %), pas atteignable : il faut ${Math.ceil(st.need / st.window * 100)} %`; }
      else if (st.kind === 'compteur') pg = `${Math.min(st.count || 0, st.target)}/${st.target}`;
      return `<tr class="${st.done ? 'done' : ''}"><td>${st.done ? '✓' : st.kind === 'jalon' ? '◷' : st.kind === 'compteur' ? '#' : '○'}</td><td>${esc(st.title)}</td><td>${pg}</td><td class="sub">${st.done ? 'fait le ' + esc((st.doneAt || '').slice(0, 10)) : esc(proj)}</td></tr>`;
    }).join('');
    const d = p.steps.filter(x => x.done).length;
    return `<div class="card dbp"><div class="row"><h3 class="grow" style="margin:0">${esc(p.name)}</h3><span class="sub">${d}/${p.steps.length}</span></div><div class="bar"><i style="width:${p.steps.length ? Math.round(d / p.steps.length * 100) : 0}%"></i></div><table class="dbt">${rows}</table></div>`;
  }).join('');
  const late = (DB.tasks || []).filter(x => !x.done && x.due && x.due < t);
  const dec = Math.ceil((parse('2027-05-04') - parse(t)) / DAY), ins = Math.ceil((parse('2027-02-28') - parse(t)) / DAY);
  const kpi = (l, v, s2) => `<div class="kpi"><span class="lbl">${l}</span><b>${esc(String(v))}</b>${s2 ? `<span class="sub">${esc(s2)}</span>` : ''}</div>`;
  return `<p class="sub">État du téléphone au ${esc(new Date(DB.at).toLocaleString('fr-FR'))} · <button class="linkish" data-dbreload>Actualiser</button></p>
  <div class="kpis">${kpi('Grade', syn['grade'] || '—', 'régularité 28 j : ' + (syn['régularité 28 j'] || '—'))}${kpi('Cap', syn['cap (jours sans double manquement)'] ?? '—', 'jours sans deux manquements')}${kpi('Cette semaine', syn['jours tenus (7 j)'] || '—', 'jours tenus')}${kpi('Voyage', (syn['milles'] || 0) + ' milles', syn['port'] || '')}${kpi('DEC', dec + ' jours', 'écrits du 4 mai · inscription : ' + ins + ' j')}</div>
  <section class="sec"><div class="sec-h">Fondations, 6 dernières semaines</div>${heat}</section>
  <section class="sec"><div class="sec-h">Projets actifs</div><div class="dbgrid">${proj}</div></section>
  <section class="sec"><div class="sec-h">Tâches en retard<small>${late.length}</small></div>${late.map(x => `<div class="card"><span class="t">${esc(x.title)}</span><span class="sub">prévue le ${esc(x.due)}</span></div>`).join('') || '<div class="empty">Aucune.</div>'}</section>
  <section class="sec"><div class="sec-h">Engagements</div><p class="sub">${esc(syn['tâches datées tenues (28 j)'] || '')}</p></section>`;
}

/* ---------- rendu et navigation ---------- */
const ROUTES = { aujourdhui: ['Aujourd’hui', vToday], trier: ['Trier', vTri], projets: ['Projets', vProjets], sommeil: ['En sommeil', vSommeil], courses: ['Cuisine', vCourses], bord: ['Livre de bord', vBord], biblio: ['Bibliothèque', vBiblio], reglages: ['Réglages', vReglages], tableau: ['Tableau de bord', vTableau] };
function route() { const def = !native && innerWidth >= 900 && S.settings.relayUrl ? 'tableau' : 'aujourdhui'; const r = (location.hash || '#' + def).slice(1); return ROUTES[r] ? r : def; }
function render() {
  const r = route(), [title, fn] = ROUTES[r];
  if (document.activeElement && document.activeElement.closest && document.activeElement.closest('#view') && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) { render.later = true; return; }
  $('#title').textContent = title;
  $('#kicker').textContent = frDay(today());
  $('#view').innerHTML = fn();
  document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.r === r));
  const n = triCount(); $('#triCount').textContent = n ? '· ' + n : '';
  const h = $('#halo'); h.hidden = !S.unseen; $('#haloTxt').textContent = S.unseen + ' de Claude';
  $('#fab').hidden = r === 'reglages';
  if (r === 'trier') bindSwipe();
  if (r === 'reglages') loadVersion();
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
  const el = e.target.closest('[data-prayer],[data-ticket],[data-habit],[data-task],[data-step],[data-edit],[data-open],[data-tri],[data-block],[data-newproj],[data-sleep],[data-archive],[data-delstep],[data-wake],[data-wakedate],[data-retri],[data-delenvie],[data-delnote],[data-shop],[data-delshop],[data-sync],[data-clearshop],[data-savesheet],[data-exact],[data-export],[data-import],[data-update],[data-point],[data-accompli],[data-recipe],[data-plus],[data-yesterday],[data-saverelay],[data-pushrelay],[data-dbreload]');
  if (!el) return;
  const ds = el.dataset, t = today();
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
sync(false); setTimeout(() => pushRelay(false), 4000);
addEventListener('online', () => sync(false));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { wakeDue(); render(); sync(false); } });
if (!native && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();

/* Compas — relais (à coller dans script.google.com, puis Déployer > Application Web).
   - Le téléphone envoie son état : écrit dans le tableur privé « Compas — état (privé) » (lu par Claude et le PC).
   - Le PC envoie des modifications (projets, étapes, tâches) : mises en file dans l'onglet « Commandes »,
     appliquées par le téléphone à sa prochaine ouverture. */
const TOKEN = 'TOKEN_ICI';

function book_() {
  const p = PropertiesService.getScriptProperties();
  let id = p.getProperty('SID');
  if (!id) { id = SpreadsheetApp.create('Compas — état (privé)').getId(); p.setProperty('SID', id); }
  return SpreadsheetApp.openById(id);
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function put_(ss, name, rows) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clearContents();
  if (rows && rows.length) {
    const w = Math.max.apply(null, rows.map(r => r.length));
    sh.getRange(1, 1, rows.length, w).setValues(rows.map(r => r.concat(Array(w - r.length).fill(''))));
  }
}
function queue_(ss) {
  let sh = ss.getSheetByName('Commandes');
  if (!sh) { sh = ss.insertSheet('Commandes'); sh.appendRow(['id', 'reçue', 'commande', 'statut']); }
  return sh;
}
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.token !== TOKEN) return out_({ ok: false, error: 'jeton' });
  const ss = book_();
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (d.type === 'cmd') {
      const sh = queue_(ss), known = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(r => r[0]);
      (d.cmds || []).forEach(c => { if (known.indexOf(c.id) < 0) sh.appendRow([c.id, new Date().toISOString(), JSON.stringify(c.op), 'attente']); });
      return out_({ ok: true, queued: (d.cmds || []).length });
    }
    if (d.type === 'ack') {
      const sh = queue_(ss), v = sh.getDataRange().getValues();
      for (let i = 1; i < v.length; i++) if ((d.ids || []).indexOf(v[i][0]) >= 0) sh.getRange(i + 1, 4).setValue('appliquée');
      return out_({ ok: true });
    }
    if (d.type === 'journal') return out_(journal_(d.entries || []));
    if (!d.synthese) return out_({ ok: false, error: 'type' });
    put_(ss, 'Synthese', d.synthese);
    put_(ss, 'Jours', d.jours);
    put_(ss, 'Projets', d.projets);
    put_(ss, 'Taches', d.taches);
    const raw = JSON.stringify(d.etat || {}), parts = [];
    for (let i = 0; i < raw.length; i += 45000) parts.push([raw.slice(i, i + 45000)]);
    put_(ss, 'Brut', parts.length ? parts : [['']]);
    const first = ss.getSheets()[0]; if (first.getName() === 'Feuille 1' || first.getName() === 'Sheet1') ss.deleteSheet(first);
    return out_({ ok: true, at: new Date().toISOString() });
  } finally { lock.releaseLock(); }
}
function doGet(e) {
  const q = e.parameter || {};
  if (q.token !== TOKEN) return out_({ ok: false, error: 'jeton' });
  const ss = book_();
  if (q.cmds) {
    const sh = ss.getSheetByName('Commandes'); if (!sh) return out_({ ok: true, cmds: [] });
    const v = sh.getDataRange().getValues().slice(1).filter(r => r[3] === 'attente');
    return out_({ ok: true, cmds: v.map(r => ({ id: r[0], op: JSON.parse(r[2]) })) });
  }
  const sh = ss.getSheetByName('Brut');
  const raw = sh ? sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(r => r[0]).join('') : '';
  return out_({ ok: true, etat: raw ? JSON.parse(raw) : null, version: 3 });
}

// Journal de cuisine : écrit dans « Suivi des recettes » › Journal.
// Si une ligne a la même date et le même repas (ex. « Samedi midi »), on la complète ; sinon on ajoute une ligne.
const JOURNAL_ID = '1CL88ZT-p2YzpRmSjXDcrXb7VfPtONS-b0tIRuLbvoG0';
function journal_(entries) {
  const sh = SpreadsheetApp.openById(JOURNAL_ID).getSheetByName('Journal');
  const tz = Session.getScriptTimeZone(), v = sh.getDataRange().getValues();
  const day = x => x instanceof Date ? Utilities.formatDate(x, tz, 'yyyy-MM-dd') : String(x).trim();
  let n = 0;
  entries.forEach(e => {
    const fb = [e.temps === '' || e.temps == null ? '' : Number(e.temps), Number(e.reussite) || '', e.refaire || '', e.notes || ''];
    let row = -1;
    for (let i = 1; i < v.length; i++) if (day(v[i][0]) === e.date && String(v[i][4]).toLowerCase() === String(e.repas).toLowerCase()) { row = i + 1; break; }
    if (row > 0) { sh.getRange(row, 7, 1, 4).setValues([fb]); if (!v[row - 1][3]) sh.getRange(row, 4).setValue(e.recette || ''); }
    else { sh.appendRow(["'" + e.date, '', '', e.recette || '', e.repas || ''].concat(['']).concat(fb)); v.push([e.date, '', '', e.recette, e.repas]); }
    n++;
  });
  return { ok: true, written: n };
}

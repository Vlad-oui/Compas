/* Compas — relais d'état (à coller dans script.google.com, puis Déployer > Application Web).
   Reçoit l'état envoyé par l'application et l'écrit dans un tableur privé « Compas — état (privé) »,
   que Claude lit à la demande et que le tableau de bord du PC relit. */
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
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.token !== TOKEN) return out_({ ok: false, error: 'jeton' });
  const ss = book_();
  put_(ss, 'Synthese', d.synthese);
  put_(ss, 'Jours', d.jours);
  put_(ss, 'Projets', d.projets);
  put_(ss, 'Taches', d.taches);
  const raw = JSON.stringify(d.etat || {}), parts = [];
  for (let i = 0; i < raw.length; i += 45000) parts.push([raw.slice(i, i + 45000)]);
  put_(ss, 'Brut', parts.length ? parts : [['']]);
  const first = ss.getSheets()[0]; if (first.getName() === 'Feuille 1' || first.getName() === 'Sheet1') ss.deleteSheet(first);
  return out_({ ok: true, at: new Date().toISOString() });
}
function doGet(e) {
  if ((e.parameter || {}).token !== TOKEN) return out_({ ok: false, error: 'jeton' });
  const sh = book_().getSheetByName('Brut');
  const raw = sh ? sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(r => r[0]).join('') : '';
  return out_({ ok: true, etat: raw ? JSON.parse(raw) : null });
}

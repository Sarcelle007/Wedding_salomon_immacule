// Livre d'or de Salomon & Immaculée : à coller dans Google Sheets (Extensions > Apps Script)
const FEUILLE = 'Voeux';

function feuille_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(FEUILLE);
  if (!s) { s = ss.insertSheet(FEUILLE); s.appendRow(['Date', 'Nom', 'Message']); }
  return s;
}
function norm_(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function estMarie_(nom) {
  const n = norm_(nom);
  return n.indexOf('salomon') > -1 && n.indexOf('immaculee') > -1;
}
function sortie_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Réception d'un vœu envoyé depuis le site
function doPost(e) {
  const verrou = LockService.getScriptLock();
  verrou.tryLock(10000);
  try {
    const p = e.parameter || {};
    if (p.site) return sortie_({ ok: false });            // champ piège anti-robots
    const nom = String(p.nom || '').trim().slice(0, 80);
    const message = String(p.message || '').trim().slice(0, 600);
    if (!nom || !message) return sortie_({ ok: false });
    feuille_().appendRow([new Date(), nom, message]);
    return sortie_({ ok: true });
  } finally {
    verrou.releaseLock();
  }
}

// Lecture des vœux : seulement si le nom des mariés est donné
function doGet(e) {
  const p = e.parameter || {};
  if (p.action !== 'lire' || !estMarie_(p.nom)) return sortie_({ ok: false });
  const lignes = feuille_().getDataRange().getValues().slice(1).reverse().map(function (r) {
    return {
      date: Utilities.formatDate(new Date(r[0]), 'Africa/Lubumbashi', 'dd/MM/yyyy HH:mm'),
      nom: r[1],
      message: r[2]
    };
  });
  return sortie_({ ok: true, voeux: lignes });
}

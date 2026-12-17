/**
 * EXTRACTION COMPLÈTE D'UN OU PLUSIEURS DRIVE → feuille "Export" (Chemin / Nom / Type / Lien)
 * Version PAR TRANCHES : pause à 5 min, reprise automatique là où on s'était arrêté.
 * >>> MODIFIÉ : multi-dossiers (ROOT_FOLDER_IDS) + reprise même après erreur
 *     + journal des dossiers inaccessibles (onglet _export_skips). <<<
 *
 * Format de sortie (inchangé, lu par Recherche_GEM_TV) :
 *   | Chemin | Nom | Type | Lien |   Type = "Dossier (racine)" | "Dossier" | "Fichier"
 *
 * MISE EN PLACE :
 *  1. https://script.google.com -> colle ce code -> Enregistre.
 *  2. testAcces()          -> vérifie l'accès à TOUS les dossiers racine.
 *  3. demarrerExport()     -> extraction NEUVE des deux drives (se relance seule).
 *  4. exportDrive()        -> REPREND un export interrompu (sans repartir de zéro).
 *  5. etatExport()         -> affiche où en est l'export (file restante, compteurs, skips).
 *  6. reinitialiserExport()-> remet tout à zéro.
 *  7. installerEnvoiHebdo()-> (une seule fois) extraction + e-mail .xlsx chaque lundi matin.
 */
 
// ====== À PERSONNALISER ======
// Ajoute autant de dossiers racine que tu veux, séparés par des virgules.
const ROOT_FOLDER_IDS = [
  '1qDVkgIRe9wfkwm9f4sL1kRQQUNJXLzYq' // After-sales information
 
];
const SPREADSHEET_URL = ''; // laisse vide pour créer un classeur automatiquement
const OUTPUT_SHEET_NAME = 'Export';
const CSV_FILE_NAME = 'Recherche_GEM_TV_catalogue.csv';
const XLSX_FILE_NAME = 'Export_GEM_TV_Drive.xlsx';
const BUDGET_MS = 5 * 60 * 1000; // durée max d'une tranche (5 min)
const FLUSH_EVERY = 1500;        // écrit dans la feuille tous les N lignes
const ENVOYER_EMAIL = true;
const EMAIL_DESTINATAIRE = 'jerome.leconte@fnacdarty.com, thomas.crastres@darty.fr,';
// =============================
 
const FEUILLE_QUEUE = '_export_queue';
const FEUILLE_SKIPS = '_export_skips';
 
/**
 * Traite UNE tranche (≤ 5 min) puis se relance si besoin.
 * File : {t:'F',id,path} ouvrir dossier · {t:'SF',tok,path} sous-dossiers · {t:'FF',tok,path} fichiers
 */
function exportDrive() {
  const DEBUT = Date.now();
  const props = PropertiesService.getScriptProperties();
  supprimerTriggers_('_continuerExport');
 
  const ss = getSpreadsheet_();
  const shOut = getOutputSheet_(ss);
  const shQueue = getFeuilleCachee_(ss, FEUILLE_QUEUE);
  const shSkip = getFeuilleCachee_(ss, FEUILLE_SKIPS);
 
  try {
    // Démarrage d'une nouvelle extraction si aucune n'est en cours
    const enCours = props.getProperty('export_enCours') === 'true';
    if (!enCours) {
      shOut.clearContents();
      shOut.getRange(1, 1, 1, 4).setValues([['Chemin', 'Nom', 'Type', 'Lien']]);
      shOut.setFrozenRows(1);
      shSkip.clearContents();
      shSkip.getRange(1, 1, 1, 2).setValues([['Chemin sauté', 'Raison']]);
 
      // Une racine + une entrée de file PAR dossier de ROOT_FOLDER_IDS.
      const filesInitiale = [];
      let ligne = 2;
      ROOT_FOLDER_IDS.forEach(function (id) {
        id = String(id).trim();
        if (!id) return;
        let root;
        try { root = DriveApp.getFolderById(id); }
        catch (e) { journaliserSkip_(shSkip, '(racine) ' + id, e.message); return; }
        const rootName = root.getName();
        shOut.getRange(ligne++, 1, 1, 4).setValues([['', rootName, 'Dossier (racine)', root.getUrl()]]);
        filesInitiale.push({ t: 'F', id: id, path: rootName });
      });
      ecrireQueue_(shQueue, filesInitiale);
 
      props.setProperty('export_enCours', 'true');
      props.setProperty('export_nbFichiers', '0');
      props.setProperty('export_nbDossiers', '0');
    }
 
    const queue = lireQueue_(shQueue);
    let buffer = [];
    let nbF = 0, nbD = 0;
 
    const budgetDepasse = function () { return (Date.now() - DEBUT) >= BUDGET_MS; };
 
    while (queue.length > 0 && !budgetDepasse()) {
      const item = queue.shift();
 
      if (item.t === 'F') {
        let folder;
        try { folder = DriveApp.getFolderById(item.id); }
        catch (e) { journaliserSkip_(shSkip, item.path, 'Dossier inaccessible : ' + e.message); continue; }
        queue.push({ t: 'SF', tok: folder.getFolders().getContinuationToken(), path: item.path });
        queue.push({ t: 'FF', tok: folder.getFiles().getContinuationToken(), path: item.path });
 
      } else if (item.t === 'SF') {
        let it;
        try { it = DriveApp.continueFolderIterator(item.tok); }
        catch (e) { journaliserSkip_(shSkip, item.path, 'Jeton sous-dossier invalide : ' + e.message); continue; }
        while (it.hasNext()) {
          if (budgetDepasse()) { queue.unshift({ t: 'SF', tok: it.getContinuationToken(), path: item.path }); break; }
          const sf = it.next();
          buffer.push([item.path, sf.getName(), 'Dossier', sf.getUrl()]);
          nbD++;
          queue.push({ t: 'F', id: sf.getId(), path: item.path + '/' + sf.getName() });
        }
 
      } else if (item.t === 'FF') {
        let it;
        try { it = DriveApp.continueFileIterator(item.tok); }
        catch (e) { journaliserSkip_(shSkip, item.path, 'Jeton fichier invalide : ' + e.message); continue; }
        while (it.hasNext()) {
          if (budgetDepasse()) { queue.unshift({ t: 'FF', tok: it.getContinuationToken(), path: item.path }); break; }
          const f = it.next();
          buffer.push([item.path, f.getName(), 'Fichier', f.getUrl()]);
          nbF++;
        }
      }
 
      if (buffer.length >= FLUSH_EVERY) { flush_(shOut, buffer); buffer = []; }
    }
 
    if (buffer.length) flush_(shOut, buffer);
    ecrireQueue_(shQueue, queue);
 
    nbF += parseInt(props.getProperty('export_nbFichiers') || '0', 10);
    nbD += parseInt(props.getProperty('export_nbDossiers') || '0', 10);
    props.setProperty('export_nbFichiers', String(nbF));
    props.setProperty('export_nbDossiers', String(nbD));
 
    if (queue.length > 0) {
      planifierContinuation_();
      Logger.log('Tranche OK. Reste ' + queue.length + ' en file. Cumul : '
        + nbD + ' dossier(s), ' + nbF + ' fichier(s). Reprise auto dans 1 min.');
      return;
    }
 
    // Terminé
    props.setProperty('export_enCours', 'false');
    props.deleteProperty('export_nbFichiers');
    props.deleteProperty('export_nbDossiers');
    planifierPublication_(); // envoi sur le hub, voir en bas du fichier
    const nbSkips = Math.max(0, shSkip.getLastRow() - 1);
    Logger.log('✅ TERMINÉ : ' + nbD + ' dossier(s), ' + nbF + ' fichier(s), '
      + nbSkips + ' dossier(s) sauté(s). Classeur : ' + ss.getUrl());
    if (ENVOYER_EMAIL) envoyerResultat_(ss, shOut, nbD, nbF, nbSkips);
 
  } catch (err) {
    // La chaîne ne doit JAMAIS casser : on reprogramme une reprise même en cas d'erreur.
    Logger.log('⚠️ Erreur pendant la tranche : ' + err.message + ' — reprise programmée dans 2 min.');
    ScriptApp.newTrigger('_continuerExport').timeBased().after(2 * 60 * 1000).create();
  }
}
 
/** Relancée par le déclencheur de reprise (ne pas exécuter à la main). */
function _continuerExport() { exportDrive(); }
 
/** Extraction NEUVE (repart de zéro) puis enchaîne les tranches. */
function demarrerExport() {
  reinitialiserExport();
  exportDrive();
}
 
/* ===================== ENVOI HEBDOMADAIRE ===================== */
 
/** À lancer UNE fois à la main : extraction + e-mail chaque lundi entre 6h et 7h. */
function installerEnvoiHebdo() {
  supprimerTriggers_('demarrerExport');
  ScriptApp.newTrigger('demarrerExport')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(6)
    .inTimezone('Europe/Paris')
    .create();
  Logger.log('Envoi hebdomadaire installé : chaque lundi vers 6h.');
}
 
/** Arrête l'envoi du lundi. */
function desinstallerEnvoiHebdo() {
  supprimerTriggers_('demarrerExport');
  Logger.log('Envoi hebdomadaire désactivé.');
}
 
/** E-mail de fin d'extraction, avec le classeur en .xlsx en pièce jointe. */
function envoyerResultat_(ss, shOut, nbD, nbF, nbSkips) {
  const message = {
    to: EMAIL_DESTINATAIRE,
    subject: 'Extraction Drive terminée : ' + nbD + ' dossiers, ' + nbF + ' fichiers'
  };
  let note = '';
  try {
    // L'onglet "Export" doit être le premier du classeur
    ss.setActiveSheet(shOut);
    ss.moveActiveSheet(1);
    SpreadsheetApp.flush();
    const reponse = UrlFetchApp.fetch(
      'https://docs.google.com/spreadsheets/d/' + ss.getId() + '/export?format=xlsx',
      { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } });
    const blob = reponse.getBlob().setName(XLSX_FILE_NAME);
    if (blob.getBytes().length > 20 * 1024 * 1024) {
      note = '<p>Fichier trop lourd pour être joint : utilisez le lien.</p>';
    } else {
      message.attachments = [blob];
    }
  } catch (e) {
    note = '<p>Pièce jointe non générée : ' + e.message + '</p>';
  }
  message.htmlBody = '<p>Extraction terminée.</p><p>' + nbD + ' dossier(s) · ' + nbF + ' fichier(s) · '
    + nbSkips + ' dossier(s) sauté(s) (voir onglet "' + FEUILLE_SKIPS + '").</p>'
    + note + '<p>Classeur : <a href="' + ss.getUrl() + '">ouvrir</a>.</p>';
  MailApp.sendEmail(message);
}
 
/* ===================== ÉCRITURE ===================== */
 
function flush_(shOut, buffer) {
  if (!buffer.length) return;
  shOut.getRange(shOut.getLastRow() + 1, 1, buffer.length, 4).setValues(buffer);
}
 
function journaliserSkip_(shSkip, chemin, raison) {
  Logger.log('SKIP : ' + chemin + ' — ' + raison);
  shSkip.getRange(shSkip.getLastRow() + 1, 1, 1, 2).setValues([[chemin, raison]]);
}
 
/* ===================== SPREADSHEET / FEUILLES ===================== */
 
function getSpreadsheet_() {
  if (SPREADSHEET_URL) return SpreadsheetApp.openByUrl(SPREADSHEET_URL);
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('export_ss_id');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) { /* recréé ci-dessous */ } }
  const ss = SpreadsheetApp.create('Export_GEM_TV_Drive');
  props.setProperty('export_ss_id', ss.getId());
  Logger.log('Nouveau classeur créé : ' + ss.getUrl());
  return ss;
}
 
function getOutputSheet_(ss) {
  let sh = ss.getSheetByName(OUTPUT_SHEET_NAME);
  if (!sh) sh = ss.insertSheet(OUTPUT_SHEET_NAME);
  return sh;
}
 
function getFeuilleCachee_(ss, nom) {
  let sh = ss.getSheetByName(nom);
  if (!sh) { sh = ss.insertSheet(nom); sh.hideSheet(); }
  return sh;
}
 
/* ===================== FILE D'ATTENTE ===================== */
 
function lireQueue_(sh) {
  const last = sh.getLastRow();
  if (last < 1) return [];
  const vals = sh.getRange(1, 1, last, 1).getValues();
  const out = [];
  for (let i = 0; i < vals.length; i++) {
    if (vals[i][0]) { try { out.push(JSON.parse(vals[i][0])); } catch (e) { /* ignore */ } }
  }
  return out;
}
 
function ecrireQueue_(sh, arr) {
  sh.clearContents();
  if (!arr.length) return;
  const data = arr.map(function (x) { return [JSON.stringify(x)]; });
  sh.getRange(1, 1, data.length, 1).setValues(data);
}
 
/* ===================== DÉCLENCHEURS ===================== */
 
function planifierContinuation_() {
  supprimerTriggers_('_continuerExport');
  ScriptApp.newTrigger('_continuerExport').timeBased().after(60 * 1000).create();
}
 
function supprimerTriggers_(handler) {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === handler) ScriptApp.deleteTrigger(t);
  });
}
 
/* ===================== OUTILS À LANCER À LA MAIN ===================== */
 
/** Remet l'extraction à zéro (état, file, compteurs). */
function reinitialiserExport() {
  const props = PropertiesService.getScriptProperties();
  ['export_enCours', 'export_nbFichiers', 'export_nbDossiers'].forEach(function (k) { props.deleteProperty(k); });
  supprimerTriggers_('_continuerExport');
  const ss = getSpreadsheet_();
  [FEUILLE_QUEUE, FEUILLE_SKIPS].forEach(function (n) {
    const q = ss.getSheetByName(n); if (q) ss.deleteSheet(q);
  });
  Logger.log('Extraction réinitialisée.');
}
 
/** Où en est l'export : file restante, compteurs, nb de dossiers sautés. */
function etatExport() {
  const props = PropertiesService.getScriptProperties();
  const ss = getSpreadsheet_();
  const q = ss.getSheetByName(FEUILLE_QUEUE);
  const s = ss.getSheetByName(FEUILLE_SKIPS);
  const reste = q ? q.getLastRow() : 0;
  const skips = s ? Math.max(0, s.getLastRow() - 1) : 0;
  const enCours = props.getProperty('export_enCours');
  Logger.log('enCours=' + enCours + ' · file restante=' + reste
    + ' · dossiers=' + (props.getProperty('export_nbDossiers') || '?')
    + ' · fichiers=' + (props.getProperty('export_nbFichiers') || '?')
    + ' · dossiers sautés=' + skips
    + (reste > 0 ? '  -> lance exportDrive() pour reprendre.' : '  -> terminé.'));
}
 
/** Test d'accès à TOUS les dossiers racine + au classeur. */
function testAcces() {
  ROOT_FOLDER_IDS.forEach(function (id) {
    id = String(id).trim();
    if (!id) return;
    try {
      const root = DriveApp.getFolderById(id);
      Logger.log('Racine OK : ' + root.getName() + ' (' + id + ')');
    } catch (e) { Logger.log('ERREUR racine ' + id + ' : ' + e.message); }
  });
  try {
    const ss = getSpreadsheet_();
    Logger.log('Classeur OK : ' + ss.getName() + ' -> ' + ss.getUrl());
  } catch (e) { Logger.log('ERREUR classeur : ' + e.message); }
}
 
/** (Option) Génère/actualise un CSV dans le Drive à partir de la feuille "Export". */
function exporterCsvDansDrive() {
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName(OUTPUT_SHEET_NAME);
  if (!sh) { Logger.log('Feuille "' + OUTPUT_SHEET_NAME + '" introuvable.'); return; }
  const values = sh.getDataRange().getValues();
  const csv = values.map(function (row) {
    return row.map(function (c) {
      let s = (c === null || c === undefined) ? '' : String(c);
      if (/[",\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
      return s;
    }).join(',');
  }).join('\r\n');
  const existing = DriveApp.getFilesByName(CSV_FILE_NAME);
  let file;
  if (existing.hasNext()) { file = existing.next(); file.setContent('﻿' + csv); }
  else { file = DriveApp.createFile(Utilities.newBlob('﻿' + csv, 'text/csv', CSV_FILE_NAME)); }
  Logger.log('CSV écrit : ' + file.getUrl());
  return file.getUrl();
}
  /** Redemande les autorisations manquantes et renvoie le dernier export par mail. */
function renvoyerDernierExport() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  const ss = getSpreadsheet_();
  const sh = getOutputSheet_(ss);
  const lignes = sh.getDataRange().getValues();
  const nbD = lignes.filter(function (r) { return r[2] === 'Dossier'; }).length;
  const nbF = lignes.filter(function (r) { return r[2] === 'Fichier'; }).length;
  const skips = ss.getSheetByName(FEUILLE_SKIPS);
  envoyerResultat_(ss, sh, nbD, nbF, skips ? Math.max(0, skips.getLastRow() - 1) : 0);
}

/* ===================== PUBLICATION AUTOMATIQUE SUR LE HUB ===================== */

// Hub mis à jour AUTOMATIQUEMENT après chaque extraction : 'test', 'officiel' ou 'les_deux'
const CIBLE_AUTO = 'test';
const HUB_TEST = 'savvyfnacdarty/dreame-test';
const HUB_OFFICIEL = 'savvyfnacdarty/HUB_drive_constructeurs';
const CIBLES = { test: [HUB_TEST], officiel: [HUB_OFFICIEL], les_deux: [HUB_TEST, HUB_OFFICIEL] };
const CHEMIN_HUB = 'dreame_sav/Export_GEM_TV_Drive.xlsx';
const DOSSIER_BULLETINS = 'After-sales information/TIPS/Technical notification2';
const BAISSE_MAX = 0.20; // au-delà de 20 % de baisse, rien n'est publié

/** Lance la publication dans une exécution séparée (la tranche d'export a déjà consommé son temps). */
function planifierPublication_() {
  try {
    supprimerTriggers_('publierExport');
    ScriptApp.newTrigger('publierExport').timeBased().after(60 * 1000).create();
  } catch (e) { Logger.log('Publication non programmée : ' + e.message); }
}

/* À lancer à la main depuis le menu des fonctions, pour publier l'export actuel. */
function publierSurHubTest() { publierVers_(CIBLES.test); }
function publierSurHubOfficiel() { publierVers_(CIBLES.officiel); }
function publierSurLesDeuxHubs() { publierVers_(CIBLES.les_deux); }

/** Publication automatique, lancée par le script à la fin de l'extraction. */
function publierExport() {
  supprimerTriggers_('publierExport');
  publierVers_(CIBLES[CIBLE_AUTO]);
}

/** Contrôle l'export puis l'envoie sur les dépôts GitHub demandés. */
function publierVers_(depots) {
  const lignesMail = [];
  let ok = true;
  try {
    if (!depots) throw new Error('CIBLE_AUTO doit valoir test, officiel ou les_deux.');
    const props = PropertiesService.getScriptProperties();
    const jeton = String(props.getProperty('GITHUB_TOKEN') || '').trim();
    if (!jeton) throw new Error('Propriété de script GITHUB_TOKEN absente.');

    const comptes = controlerExport_();
    lignesMail.push(comptes.lignes + ' lignes, ' + comptes.bulletins + ' bulletins de service, '
      + comptes.sautes + ' dossier(s) sauté(s).');

    const octets = telechargerXlsx_();
    depots.forEach(function (depot) {
      try {
        lignesMail.push(depot + ' : ' + envoyerGitHub_(depot, octets, jeton));
      } catch (e) { ok = false; lignesMail.push(depot + ' : échec. ' + e.message); }
    });
    // La référence du prochain contrôle n'est mise à jour qu'après un envoi réussi partout
    if (ok) {
      props.setProperty('pub_lignes', String(comptes.lignes));
      props.setProperty('pub_bulletins', String(comptes.bulletins));
    }
  } catch (e) {
    ok = false;
    lignesMail.push('Rien n\'a été publié : ' + e.message);
  }
  Logger.log(lignesMail.join('\n'));
  const bilan = { ok: ok, lignes: lignesMail.slice() };
  if (ENVOYER_EMAIL) {
    MailApp.sendEmail(EMAIL_DESTINATAIRE,
      'Hub Dreame : ' + (ok ? 'documentation publiée' : 'PUBLICATION EN ÉCHEC'),
      lignesMail.join('\n') + '\n\nClasseur : ' + getSpreadsheet_().getUrl());
  }
  return bilan;
}

/* ---------- Appel depuis la page admin du hub (application Web) ---------- */

/** Reçoit { cle, cible } et publie le dernier export. Sans la bonne clé, rien ne se passe. */
function doPost(e) {
  let bilan;
  try {
    const demande = JSON.parse(e.postData.contents);
    const cle = PropertiesService.getScriptProperties().getProperty('CLE_ADMIN');
    if (!cle || demande.cle !== cle) throw new Error('Clé refusée.');
    if (['test', 'officiel', 'les_deux'].indexOf(demande.cible) < 0) throw new Error('Cible inconnue.');
    const verrou = LockService.getScriptLock();
    if (!verrou.tryLock(5000)) throw new Error('Une publication est déjà en cours.');
    try { bilan = publierVers_(CIBLES[demande.cible]); }
    finally { verrou.releaseLock(); }
  } catch (err) { bilan = { ok: false, lignes: [err.message] }; }
  return ContentService.createTextOutput(JSON.stringify(bilan)).setMimeType(ContentService.MimeType.JSON);
}

/** À lancer UNE fois : crée la clé partagée avec la page admin et l'affiche dans le journal. */
function creerCleAdmin() {
  const cle = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('CLE_ADMIN', cle);
  Logger.log('Clé à copier dans Firestore (hubSecrets/github, champ dreameCle) : ' + cle);
}

/** Mêmes contrôles que la carte « Export Drive » de la page admin. */
function controlerExport_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('export_enCours') === 'true') throw new Error('L\'extraction n\'est pas terminée.');
  const ss = getSpreadsheet_();
  const queue = ss.getSheetByName(FEUILLE_QUEUE);
  if (queue && queue.getLastRow() > 0) throw new Error('La file d\'attente n\'est pas vide.');

  const feuille = ss.getSheetByName(OUTPUT_SHEET_NAME);
  const valeurs = feuille.getDataRange().getValues();
  if (valeurs[0].slice(0, 4).join('|') !== 'Chemin|Nom|Type|Lien') throw new Error('Colonnes inattendues.');
  const lignes = valeurs.slice(1);
  const bulletins = lignes.filter(function (l) { return l[0] === DOSSIER_BULLETINS && l[2] === 'Fichier'; }).length;

  // Référence : dernière publication réussie (au départ, le fichier du hub : 7210 lignes, 114 bulletins)
  const avant = {
    lignes: Number(props.getProperty('pub_lignes') || 7210),
    bulletins: Number(props.getProperty('pub_bulletins') || 114)
  };
  if (!bulletins || lignes.length < avant.lignes * (1 - BAISSE_MAX) || bulletins < avant.bulletins * (1 - BAISSE_MAX)) {
    throw new Error('Forte baisse : ' + lignes.length + ' lignes (avant ' + avant.lignes + '), '
      + bulletins + ' bulletins (avant ' + avant.bulletins + '). Si c\'est voulu, publier depuis la page admin.');
  }

  // L'onglet « Export » doit être le premier du classeur
  ss.setActiveSheet(feuille);
  ss.moveActiveSheet(1);
  const skips = ss.getSheetByName(FEUILLE_SKIPS);
  return { lignes: lignes.length, bulletins: bulletins, sautes: skips ? Math.max(0, skips.getLastRow() - 1) : 0 };
}

function telechargerXlsx_() {
  SpreadsheetApp.flush();
  const url = 'https://docs.google.com/spreadsheets/d/' + getSpreadsheet_().getId() + '/export?format=xlsx';
  const rep = UrlFetchApp.fetch(url, {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });
  const octets = rep.getContent();
  // Un .xlsx est une archive zip : elle commence par « PK »
  if (rep.getResponseCode() !== 200 || octets[0] !== 80 || octets[1] !== 75) {
    throw new Error('Téléchargement du classeur impossible (code ' + rep.getResponseCode() + ').');
  }
  return octets;
}

function envoyerGitHub_(depot, octets, jeton) {
  const url = 'https://api.github.com/repos/' + depot + '/contents/'
    + CHEMIN_HUB.split('/').map(encodeURIComponent).join('/');
  const entetes = { Authorization: 'Bearer ' + jeton, Accept: 'application/vnd.github+json' };

  const lu = UrlFetchApp.fetch(url + '?ref=main', {
    headers: { Authorization: 'Bearer ' + jeton, Accept: 'application/vnd.github.object+json' },
    muteHttpExceptions: true
  });
  const code = lu.getResponseCode();
  if (code !== 200 && code !== 404) throw new Error('GitHub a répondu ' + code + ' à la lecture.');

  const corps = {
    message: 'Export_GEM_TV_Drive_' + Utilities.formatDate(new Date(), 'Europe/Paris', 'ddMMyyyy') + ' (script Drive)',
    content: Utilities.base64Encode(octets),
    branch: 'main'
  };
  if (code === 200) corps.sha = JSON.parse(lu.getContentText()).sha;

  const ecrit = UrlFetchApp.fetch(url, {
    method: 'put', headers: entetes, contentType: 'application/json',
    payload: JSON.stringify(corps), muteHttpExceptions: true
  });
  const retour = ecrit.getResponseCode();
  if (retour !== 200 && retour !== 201) throw new Error('GitHub a répondu ' + retour + ' à l\'envoi.');
  return 'envoyé.';
}

/** Vérifie que GITHUB_TOKEN peut écrire sur les deux hubs, sans rien publier. */
function verifierJeton() {
  const jeton = String(PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN') || '').trim();
  if (!jeton) { Logger.log('❌ GITHUB_TOKEN absent des propriétés du script.'); return; }
  CIBLES.les_deux.forEach(function (depot) {
    // Crée un objet isolé, sans commit : GitHub ne l'accepte qu'avec le droit d'écriture
    const code = UrlFetchApp.fetch('https://api.github.com/repos/' + depot + '/git/blobs', {
      method: 'post',
      headers: { Authorization: 'Bearer ' + jeton, Accept: 'application/vnd.github+json' },
      contentType: 'application/json',
      payload: JSON.stringify({ content: 'test' }),
      muteHttpExceptions: true
    }).getResponseCode();
    Logger.log(depot + ' : ' + (code === 201 ? '✅ OK' : '❌ refusé (code ' + code + ')'));
  });
}

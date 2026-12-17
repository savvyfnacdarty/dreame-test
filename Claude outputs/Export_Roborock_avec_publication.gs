/**
 * EXTRACTION COMPLÈTE D'UN OU PLUSIEURS DRIVE → feuille "Export"
 * (Chemin / Nom / Type / Lien / Dernière modification)
 * Version PAR TRANCHES : pause à 5 min, reprise automatique là où on s'était arrêté.
 *
 * >>> MODIFIÉ pour Roborock - Docs RR - FNAC DARTY :
 *     - ROOT_FOLDER_IDS pointe sur le dossier "Docs RR-FnacDarty"
 *     - SPREADSHEET_URL pointe sur le classeur "FRoborock - Docs RR - FNAC DARTY - Suivi ajout"
 *     - Colonne "Dernière modification" pour chaque fichier/dossier
 *     - SUIT LES RACCOURCIS (liens partagés) : la plupart des dossiers de ce Drive
 *       sont en fait des "raccourcis" vers des dossiers situés ailleurs (partagés par
 *       d'autres personnes). Le script détecte ces raccourcis et va scanner le
 *       VRAI dossier cible, récursivement, comme s'il s'agissait d'un sous-dossier normal.
 *     - Protection anti-boucle : un même dossier cible n'est scanné qu'une seule fois
 *       même s'il est référencé par plusieurs raccourcis différents.
 * <<<
 *
 * ⚠️ PRÉREQUIS OBLIGATOIRE (une seule fois) :
 *   Dans l'éditeur Apps Script → icône "+" à côté de "Services" (menu de gauche)
 *   → choisir "Drive API" → Ajouter.
 *   (Sans ça, la résolution des raccourcis échouera et ils seront journalisés
 *    dans l'onglet "_export_skips" au lieu d'être suivis.)
 *
 * Format de sortie :
 *   | Chemin | Nom | Type | Lien | Dernière modification |
 *   Type = "Dossier (racine)" | "Dossier" | "Dossier (raccourci)"
 *        | "Fichier" | "Fichier (raccourci)" | "Raccourci (illisible)"
 *
 * MISE EN PLACE :
 *  1. https://script.google.com -> colle ce code -> Enregistre.
 *  2. Active le service avancé "Drive API" (voir ci-dessus).
 *  3. testAcces()          -> vérifie l'accès à TOUS les dossiers racine + au classeur.
 *  4. demarrerExport()     -> extraction NEUVE (se relance seule).
 *  5. exportDrive()        -> REPREND un export interrompu (sans repartir de zéro).
 *  6. etatExport()         -> affiche où en est l'export (file restante, compteurs, skips).
 *  7. reinitialiserExport()-> remet tout à zéro.
 */

// ====== À PERSONNALISER ======
// Ajoute autant de dossiers racine que tu veux, séparés par des virgules.
const ROOT_FOLDER_IDS = [
  '1W6HBx7DTpXM9C2B4xmXZ-xwf-qx3_B7p' // Docs RR-FnacDarty (Roborock - Docs RR - FNAC DARTY)
];
const SPREADSHEET_URL = 'https://docs.google.com/spreadsheets/d/1jBBZH4GZyToWW8RRwzK4dQ2L6n598d60-DSceXgW8tU/edit';
const OUTPUT_SHEET_NAME = 'Export';
const CSV_FILE_NAME = 'Roborock_RR_FnacDarty_catalogue.csv';
const BUDGET_MS = 5 * 60 * 1000; // durée max d'une tranche (5 min)
const FLUSH_EVERY = 1500;        // écrit dans la feuille tous les N lignes
const ENVOYER_EMAIL = true;
const EMAIL_DESTINATAIRE = 'jerome.leconte@fnacdarty.com'; // <- vérifie que c'est bien la bonne adresse
// =============================

const FEUILLE_QUEUE = '_export_queue';
const FEUILLE_SKIPS = '_export_skips';
const FEUILLE_VISITE = '_export_visited';

const MIME_RACCOURCI = 'application/vnd.google-apps.shortcut';
const MIME_DOSSIER = 'application/vnd.google-apps.folder';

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
  const shVisit = getFeuilleCachee_(ss, FEUILLE_VISITE);

  // Suivi des dossiers déjà pris en charge (évite les boucles et les doublons
  // quand plusieurs raccourcis pointent vers le même dossier réel).
  const visites = chargerVisites_(shVisit);
  const nouvellesVisites = [];
  const estNouveauDossier_ = function (id) {
    if (!id || visites[id]) return false;
    visites[id] = true;
    nouvellesVisites.push(id);
    return true;
  };

  try {
    // Démarrage d'une nouvelle extraction si aucune n'est en cours
    const enCours = props.getProperty('export_enCours') === 'true';
    if (!enCours) {
      shOut.clearContents();
      shOut.getRange(1, 1, 1, 5).setValues([['Chemin', 'Nom', 'Type', 'Lien', 'Dernière modification']]);
      shOut.setFrozenRows(1);
      shSkip.clearContents();
      shSkip.getRange(1, 1, 1, 2).setValues([['Chemin sauté', 'Raison']]);
      shVisit.clearContents();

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
        shOut.getRange(ligne++, 1, 1, 5).setValues([['', rootName, 'Dossier (racine)', root.getUrl(), formaterDate_(root.getLastUpdated())]]);
        estNouveauDossier_(id); // marque les racines comme déjà visitées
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
        // Vrais sous-dossiers (pas des raccourcis)
        let it;
        try { it = DriveApp.continueFolderIterator(item.tok); }
        catch (e) { journaliserSkip_(shSkip, item.path, 'Jeton sous-dossier invalide : ' + e.message); continue; }
        while (it.hasNext()) {
          if (budgetDepasse()) { queue.unshift({ t: 'SF', tok: it.getContinuationToken(), path: item.path }); break; }
          const sf = it.next();
          buffer.push([item.path, sf.getName(), 'Dossier', sf.getUrl(), formaterDate_(sf.getLastUpdated())]);
          nbD++;
          if (estNouveauDossier_(sf.getId())) {
            queue.push({ t: 'F', id: sf.getId(), path: item.path + '/' + sf.getName() });
          }
        }

      } else if (item.t === 'FF') {
        // Fichiers ET raccourcis (les raccourcis vers dossiers apparaissent ici,
        // pas dans getFolders() — DriveApp les traite comme des "fichiers").
        let it;
        try { it = DriveApp.continueFileIterator(item.tok); }
        catch (e) { journaliserSkip_(shSkip, item.path, 'Jeton fichier invalide : ' + e.message); continue; }
        while (it.hasNext()) {
          if (budgetDepasse()) { queue.unshift({ t: 'FF', tok: it.getContinuationToken(), path: item.path }); break; }
          const f = it.next();

          if (f.getMimeType() === MIME_RACCOURCI) {
            const cible = resoudreRaccourci_(f.getId());
            if (!cible) {
              buffer.push([item.path, f.getName(), 'Raccourci (illisible)', f.getUrl(), formaterDate_(f.getLastUpdated())]);
              journaliserSkip_(shSkip, item.path + '/' + f.getName(), 'Raccourci non résolu (Drive API activée ? droits d\'accès ?)');
              continue;
            }
            if (cible.targetMimeType === MIME_DOSSIER) {
              buffer.push([item.path, f.getName(), 'Dossier (raccourci)', 'https://drive.google.com/drive/folders/' + cible.targetId, formaterDate_(f.getLastUpdated())]);
              nbD++;
              if (estNouveauDossier_(cible.targetId)) {
                queue.push({ t: 'F', id: cible.targetId, path: item.path + '/' + f.getName() });
              }
            } else {
              buffer.push([item.path, f.getName(), 'Fichier (raccourci)', 'https://drive.google.com/file/d/' + cible.targetId + '/view', formaterDate_(f.getLastUpdated())]);
              nbF++;
            }
            continue;
          }

          buffer.push([item.path, f.getName(), 'Fichier', f.getUrl(), formaterDate_(f.getLastUpdated())]);
          nbF++;
        }
      }

      if (buffer.length >= FLUSH_EVERY) { flush_(shOut, buffer); buffer = []; }
    }

    if (buffer.length) flush_(shOut, buffer);
    ecrireQueue_(shQueue, queue);
    ecrireVisites_(shVisit, nouvellesVisites);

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
      + nbSkips + ' dossier(s)/raccourci(s) sauté(s). Classeur : ' + ss.getUrl());
    if (ENVOYER_EMAIL) {
      MailApp.sendEmail({
        to: EMAIL_DESTINATAIRE,
        subject: 'Extraction Drive terminée : ' + nbD + ' dossiers, ' + nbF + ' fichiers',
        htmlBody: '<p>Extraction terminée.</p><p>' + nbD + ' dossier(s) · ' + nbF + ' fichier(s) · '
          + nbSkips + ' dossier(s)/raccourci(s) sauté(s) (voir onglet "' + FEUILLE_SKIPS + '").</p>'
          + '<p>Classeur : <a href="' + ss.getUrl() + '">ouvrir</a>.</p>'
      });
    }

  } catch (err) {
    // La chaîne ne doit JAMAIS casser : on reprogramme une reprise même en cas d'erreur.
    Logger.log('⚠️ Erreur pendant la tranche : ' + err.message + ' — reprise programmée dans 2 min.');
    ecrireVisites_(shVisit, nouvellesVisites); // ne pas perdre le suivi anti-boucle déjà accumulé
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

/* ===================== RACCOURCIS ===================== */

/**
 * Résout un raccourci Drive vers sa cible réelle (dossier ou fichier).
 * Nécessite le service avancé "Drive API" (Services -> Drive API -> Ajouter).
 * Retourne { targetId, targetMimeType } ou null si non résolvable.
 */
function resoudreRaccourci_(fileId) {
  try {
    const meta = Drive.Files.get(fileId, {
      fields: 'shortcutDetails(targetId,targetMimeType)',
      supportsAllDrives: true
    });
    if (!meta || !meta.shortcutDetails || !meta.shortcutDetails.targetId) return null;
    return {
      targetId: meta.shortcutDetails.targetId,
      targetMimeType: meta.shortcutDetails.targetMimeType
    };
  } catch (e) {
    Logger.log('Résolution raccourci échouée (' + fileId + ') : ' + e.message);
    return null;
  }
}

/* ===================== ÉCRITURE ===================== */

function flush_(shOut, buffer) {
  if (!buffer.length) return;
  shOut.getRange(shOut.getLastRow() + 1, 1, buffer.length, 5).setValues(buffer);
}

function journaliserSkip_(shSkip, chemin, raison) {
  Logger.log('SKIP : ' + chemin + ' — ' + raison);
  shSkip.getRange(shSkip.getLastRow() + 1, 1, 1, 2).setValues([[chemin, raison]]);
}

/** Formate une date Drive (getLastUpdated()) en texte lisible pour la feuille. */
function formaterDate_(date) {
  if (!date) return '';
  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm');
}

/* ===================== SUIVI ANTI-BOUCLE (dossiers déjà visités) ===================== */

function chargerVisites_(sh) {
  const last = sh.getLastRow();
  const set = {};
  if (last < 1) return set;
  const vals = sh.getRange(1, 1, last, 1).getValues();
  for (let i = 0; i < vals.length; i++) { if (vals[i][0]) set[vals[i][0]] = true; }
  return set;
}

function ecrireVisites_(sh, nouvellesVisites) {
  if (!nouvellesVisites.length) return;
  const rows = nouvellesVisites.map(function (id) { return [id]; });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 1).setValues(rows);
}

/* ===================== SPREADSHEET / FEUILLES ===================== */

function getSpreadsheet_() {
  if (SPREADSHEET_URL) return SpreadsheetApp.openByUrl(SPREADSHEET_URL);
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('export_ss_id');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) { /* recréé ci-dessous */ } }
  const ss = SpreadsheetApp.create('Export GEM_TV Drive');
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
  [FEUILLE_QUEUE, FEUILLE_SKIPS, FEUILLE_VISITE].forEach(function (n) {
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
  const v = ss.getSheetByName(FEUILLE_VISITE);
  const reste = q ? q.getLastRow() : 0;
  const skips = s ? Math.max(0, s.getLastRow() - 1) : 0;
  const visites = v ? v.getLastRow() : 0;
  const enCours = props.getProperty('export_enCours');
  Logger.log('enCours=' + enCours + ' · file restante=' + reste
    + ' · dossiers=' + (props.getProperty('export_nbDossiers') || '?')
    + ' · fichiers=' + (props.getProperty('export_nbFichiers') || '?')
    + ' · dossiers sautés=' + skips
    + ' · dossiers uniques scannés=' + visites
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
  try {
    Drive.Files.get('root', { fields: 'id' });
    Logger.log('Service avancé "Drive API" OK.');
  } catch (e) {
    Logger.log('⚠️ Service avancé "Drive API" NON activé ou inaccessible : ' + e.message
      + ' -> Services (+) -> Drive API -> Ajouter, dans l\'éditeur Apps Script.');
  }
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

/* ===================== PUBLICATION AUTOMATIQUE SUR LE HUB ===================== */

// Hub mis à jour AUTOMATIQUEMENT après chaque extraction : 'test', 'officiel' ou 'les_deux'
const CIBLE_AUTO = 'test';
const HUB_TEST = 'savvyfnacdarty/dreame-test';
const HUB_OFFICIEL = 'savvyfnacdarty/HUB_drive_constructeurs';
const CIBLES = { test: [HUB_TEST], officiel: [HUB_OFFICIEL], les_deux: [HUB_TEST, HUB_OFFICIEL] };
const CHEMIN_HUB = 'Roborock/FRoborock - Docs RR - FNAC DARTY - Suivi ajout.xlsx';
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
    lignesMail.push(comptes.dossiers + ' dossiers produit, ' + comptes.fichiers + ' fichiers, '
      + comptes.sautes + ' élément(s) sauté(s).');

    const octets = telechargerXlsx_();
    depots.forEach(function (depot) {
      try {
        lignesMail.push(depot + ' : ' + envoyerGitHub_(depot, octets, jeton));
      } catch (e) { ok = false; lignesMail.push(depot + ' : échec. ' + e.message); }
    });
    // La référence du prochain contrôle n'est mise à jour qu'après un envoi réussi partout
    if (ok) {
      props.setProperty('pub_dossiers', String(comptes.dossiers));
      props.setProperty('pub_fichiers', String(comptes.fichiers));
    }
  } catch (e) {
    ok = false;
    lignesMail.push('Rien n\'a été publié : ' + e.message);
  }
  Logger.log(lignesMail.join('\n'));
  const bilan = { ok: ok, lignes: lignesMail.slice() };
  if (ENVOYER_EMAIL) {
    MailApp.sendEmail(EMAIL_DESTINATAIRE,
      'Hub Roborock : ' + (ok ? 'documentation publiée' : 'PUBLICATION EN ÉCHEC'),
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
  Logger.log('Clé à copier dans Firestore (hubSecrets/github, champ roborockCle) : ' + cle);
}

/** Mêmes contrôles que la carte « Documentation Drive » de la page admin. */
function controlerExport_() {
  if (PropertiesService.getScriptProperties().getProperty('export_enCours') === 'true') {
    throw new Error('L\'extraction n\'est pas terminée.');
  }
  const ss = getSpreadsheet_();
  const queue = ss.getSheetByName(FEUILLE_QUEUE);
  if (queue && queue.getLastRow() > 0) throw new Error('La file d\'attente n\'est pas vide.');

  const valeurs = ss.getSheetByName(OUTPUT_SHEET_NAME).getDataRange().getValues();
  if (valeurs[0].slice(0, 4).join('|') !== 'Chemin|Nom|Type|Lien') throw new Error('Colonnes inattendues.');
  const lignes = valeurs.slice(1);
  const racine = lignes.filter(function (l) { return l[2] === 'Dossier (racine)'; }).map(function (l) { return String(l[1]); })[0] || '';
  if (!/docs rr/i.test(racine)) throw new Error('Dossier racine inattendu : « ' + racine + ' ».');

  const produits = {};
  let fichiers = 0;
  lignes.forEach(function (l) {
    const type = String(l[2]);
    if (l[0] === racine && type.indexOf('Dossier') === 0) produits[l[1]] = true;
    if (type.indexOf('Fichier') === 0) fichiers++;
  });
  const dossiers = Object.keys(produits).length;

  // Référence : dernière publication réussie (au départ, le fichier du hub : 31 dossiers, 306 fichiers)
  const props = PropertiesService.getScriptProperties();
  const avant = {
    dossiers: Number(props.getProperty('pub_dossiers') || 31),
    fichiers: Number(props.getProperty('pub_fichiers') || 306)
  };
  if (dossiers < avant.dossiers * (1 - BAISSE_MAX) || fichiers < avant.fichiers * (1 - BAISSE_MAX)) {
    throw new Error('Forte baisse : ' + dossiers + ' dossiers (avant ' + avant.dossiers + '), '
      + fichiers + ' fichiers (avant ' + avant.fichiers + '). Si c\'est voulu, publier depuis la page admin.');
  }

  const skips = ss.getSheetByName(FEUILLE_SKIPS);
  return { dossiers: dossiers, fichiers: fichiers, sautes: skips ? Math.max(0, skips.getLastRow() - 1) : 0 };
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

  const lu = UrlFetchApp.fetch(url + '?ref=main', { headers: entetes, muteHttpExceptions: true });
  const code = lu.getResponseCode();
  if (code !== 200 && code !== 404) throw new Error('GitHub a répondu ' + code + ' à la lecture.');

  const corps = {
    message: 'Roborock_docs_' + Utilities.formatDate(new Date(), 'Europe/Paris', 'ddMMyyyy') + ' (script Drive)',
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

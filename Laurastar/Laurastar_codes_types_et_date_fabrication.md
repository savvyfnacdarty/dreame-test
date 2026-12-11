# Laurastar : codes types à 3 chiffres, références et date de fabrication

_Récapitulatif du 11/12/2026, préparé pour l'atelier SAV et pour intégration dans le HUB Drive Constructeurs (page Laurastar)._

## 1. À quoi sert le code à 3 chiffres

Sur la plaque signalétique des centrales et tables Laurastar figure un **type à 3 chiffres** (ex. `756`, `530`). Ce même nombre se retrouve :

- à la fin de la **référence produit** : `000.MMCC.TTT` ;
- à la fin des **références de pièces détachées** : `XXX.YYYY.NNN`, où `NNN` = modèle ou famille d'origine de la pièce (ex. `498.0004.501` = pièce apparue sur le type 501).

C'est donc la clé qui relie l'appareil sur l'établi à la bonne documentation.

## 2. Lire une référence produit `000.MMCC.TTT`

| Partie | Sens | Exemples |
|---|---|---|
| `000` | préfixe produit (parfois `002`, vu sur un IGGI White : `002.0303.600`) | |
| `MM` | marché | `01` site Laurastar, `03` France / Darty, `06` USA, `07` Australie |
| `CC` | coloris / pack | `0301.520` Black, `0342.520` Silky Beige |
| `TTT` | **type** (le code à 3 chiffres) | `520`, `756`, `810` |

Vérification officielle : sur laurastar.com, la référence est dans l'adresse de la page produit, par ex. `https://www.laurastar.com/laurastar-lift-plus-blue-sky/000-0105-530.html` → type 530.

Attention : dans les exports atelier, la colonne **REF TECH** est saisie à la main et souvent fausse. Se fier à **REF FOUR** et au **CODIC**. Le CODIC `9999999` est générique et ne permet pas d'identifier le modèle.

## 3. Lire la date de fabrication (n° de série)

Le n° de série Laurastar fait **12 chiffres** : `AAMMJJ` + 6 chiffres.

| N° de série | Lecture |
|---|---|
| `230516474183` | fabriqué le **16/05/2023** |
| `240110123456` | fabriqué le **10/01/2024** |

Règle de rangement de la doc pièces, pour les gammes **LIFT** et **S PURE** :

- n° de série **≤ 230731** (fabriqué jusqu'au 31 juillet 2023) → dossiers « *up to July 2023 / Serial up to 230731* » ;
- n° de série **≥ 230801** (fabriqué à partir du 1er août 2023) → dossiers « *from August 2023 / Serial 230801 and up* ».

Les pièces ne sont pas les mêmes avant et après cette date : il faut toujours vérifier le n° de série avant de commander.

Exceptions constatées : l'**IGGI** a un n° de série qui ne suit pas ce format (ex. `0098187`), et certains dossiers atelier ont un n° de série vide, mal saisi ou remplacé par la référence produit.

## 4. Table des types

Sources : **Export atelier** = confirmé par les dossiers SAV (réf. fournisseur + CODIC, ateliers test et Tours, 0 contradiction) · **Doc officielle** = paquet SAV Laurastar · **Site** = laurastar.com · **À confirmer** = manuel public ou déduit des pièces.

### LIFT

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **500** | LIFT Original rouge (1re génération) |  | 3698211 | Doc officielle Laurastar (SAV) | Doc Mayday « LIFT avec référence 500-501-505-510-511 » rattachée aux CODIC 3698211 et 8844216. |
| **501** | LIFT Original Red | 000.0104.501 | 3698211 | Export atelier (réf. fournisseur + CODIC) | Vu en atelier : « LIFT RED EU/501 ». Page officielle Laurastar en 501. [Page laurastar.com](https://www.laurastar.com/laurastar-lift-original-red/000-0104-501.html) |
| **505** | LIFT Original taupe |  |  | Doc officielle Laurastar (SAV) |  |
| **510** | LIFT Original blanc |  |  | Doc officielle Laurastar (SAV) |  |
| **511** | LIFT Pure White (Ultimate White) | 000.0303.511 | 8844216 | Export atelier (réf. fournisseur + CODIC) | Vu en atelier avec 000.0303.511 / TYPE 511. [Page laurastar.com](https://www.laurastar.com/laurastar-lift-pure-white/000-0103-511.html) |
| **512** | LIFT Plus Pure White (LIFT+ ancienne génération) | 000.0303.512 | 4221826 | Export atelier (réf. fournisseur + CODIC) |  |
| **515** | LIFT+ Fuchsia / Pinky Pop | 000.0639.515, 000.1739.515 |  | Doc officielle Laurastar (SAV) | [Page laurastar.com](https://www.laurastar.com/laurastar-lift-plus-pinky-pop/000-0139-515.html) |
| **520** | LIFT+ Ultimate Black / Silky Beige / Citrus / Purple (même châssis) | 000.0301.520, 000.0342.520, 000.0601.520, 000.0607.520, 000.0640.520 | 4075692, 8280622 | Export atelier (réf. fournisseur + CODIC) | Type le plus fréquent en atelier avec le 530. [Page laurastar.com](https://www.laurastar.com/laurastar-lift-plus-ultimate-black/000-0101-520.html) |
| **521** | LIFT Ultimate Black (LIFT+ ancienne génération) | 000.0301.521 | 4221940 | Export atelier (réf. fournisseur + CODIC) |  |
| **523** | LIFT Plus Swiss Edition |  | 4215443 | Export atelier (réf. fournisseur + CODIC) | Vu en atelier : « MODEL 523 » et « TYPE 523 » (et non 530). |
| **525** | LIFT+ Platinum (et nombreuses pièces communes LIFT) | 000.0608.525, 000.1708.525 | 4272617 | Doc officielle Laurastar (SAV) |  |
| **526** | LIFT+ (variante, vu chez un revendeur australien) |  |  | Manuel public (à confirmer) |  |
| **530** | LIFT Plus Blue Sky | 000.0305.530 | 4640519 | Export atelier (réf. fournisseur + CODIC) | Type le plus fréquent en atelier. [Page laurastar.com](https://www.laurastar.com/laurastar-lift-plus-blue-sky/000-0105-530.html) |
| **535** | LIFT Xtra Aluminium / LIFT Germanier Edition | 000.0345.535, 000.0148.535 | 4640500 | Export atelier (réf. fournisseur + CODIC) | [Page laurastar.com](https://www.laurastar.com/laurastar-lift-xtra-aluminium/000-0145-535.html) |
| **536** | LIFT Xtra Pink (selon année) |  |  | Site laurastar.com |  |
| **540** | LIFT Xtra Titan / Midnight Blue | 000.0325.540, 000.0354.540 | 4648293, 8280614 | Export atelier (réf. fournisseur + CODIC) | [Page laurastar.com](https://www.laurastar.com/laurastar-lift-xtra-midnight-blue/000-0154-540.html) |
| **542** | LIFT Xtra Pink (selon année) |  |  | Site laurastar.com |  |
| **545** | LIFT Xtra 1980 | 000.0336.545 | 4960661 | Export atelier (réf. fournisseur + CODIC) | [Page laurastar.com](https://www.laurastar.com/laurastar-lift-xtra-1980/000-0136-545.html) |

### S PURE

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **756** | Laurastar S / S4a / S4e / S PURE (même type) | 000.0333.756, 000.0353.756 | 4985060, 3223515, 2018160 | Export atelier (réf. fournisseur + CODIC) | S PURE = 4985060, S4A = 3223515. Magic S4 (2018160) vu en 756 et en 765 selon les dossiers. [Page laurastar.com](https://www.laurastar.com/laurastar-s/000-0103-756.html) |
| **769** | S PLUS / S PURE Plus | 000.0303.769, 000.0333.769 | 4705521, 7869576 | Export atelier (réf. fournisseur + CODIC) | S PLUS = 4705521, S PURE PLUS = 7869576. |
| **779** | S PURE XTRA / S XTRA | 000.0333.779 | 7097549, 4837100 | Export atelier (réf. fournisseur + CODIC) | S PURE XTRA = 7097549, S XTRA = 4837100. [Page laurastar.com](https://www.laurastar.com/laurastar-s-xtra/000-0103-779.html) |

### SMART

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **800** | SMART U (connectée) / SMART Germanier Edition | 000.0301.800, 000.0148.800; Smart U 000-0101-800, Smart Germanier 000-0148-800 | 4385373 | Export atelier (réf. fournisseur + CODIC) |  |
| **805** | SMART M (connecté) | 000.2301.805, 000.0301.805; Smart M 000-0101-805, Smart M édition limitée 000-2101-805 | 4705483, 4372816 | Export atelier (réf. fournisseur + CODIC) |  |
| **810** | SMART i (connecté) | 000.0303.810 | 4366565 | Export atelier (réf. fournisseur + CODIC) | Type SMART le plus fréquent en atelier. [Page laurastar.com](https://www.laurastar.com/laurastar-smart-i/000-0103-810.html) |
| **815** | SMART 1980 | 000.0336.815; Smart 1980 000-0136-815 | 4961331 | Export atelier (réf. fournisseur + CODIC) |  |
| **820** | SMART D | 000.0303.820 |  | Site laurastar.com |  |

### GO

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **784** | GO | 000.0304.784 | 8813132 | Export atelier (réf. fournisseur + CODIC) |  |
| **785** | GO+ |  |  | Export atelier (réf. fournisseur + CODIC) |  |

### IZZI

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **580** | IZZI | 000.0302.580 | 7085630 | Export atelier (réf. fournisseur + CODIC) | [Page laurastar.com](https://www.laurastar.com/izzi/000-0102-580.html) |
| **585** | IZZI « Laurastar by BOSS » (et pièces IZZI PLUS) | 000.0149.585; IZZI by BOSS 000-0149-585 |  | Site laurastar.com |  |

### IGGI

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **600** | IGGI (blanc / rouge) | 000.0303.600, 002.0303.600; IGGI Intense Red 000-0104-600, IGGI by BOSS 000-0149-600 | 4863046, 4863038, 4961323, 4961340 | Export atelier (réf. fournisseur + CODIC) | CODIC rouge et 2e série relevés dans Mayday. Atelier de Tours : IGGI White 4961323 = réf. 002.0303.600. Le n° de série IGGI n'a pas le format date AAMMJJ. [Page laurastar.com](https://www.laurastar.com/iggi-pure-white/000-0103-600.html) |

### AURA

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **610** | AURA (et pièces AURA PLUS) | 000.0103.610 |  | Site laurastar.com | [Page laurastar.com](https://www.laurastar.com/laurastar-aura/000-0103-610.html) |

### Chariots

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **890** | Chariots Steam / IZZI |  |  | Déduit des réf. pièces (à confirmer) |  |

### Toutes gammes

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **850** | Outillage SAV |  |  | Déduit des réf. pièces (à confirmer) |  |

### Hors production

| Type | Modèle | Réf. produit | CODIC Darty | Source | Remarque |
|---|---|---|---|---|---|
| **703** | Premium 356 |  |  | Site laurastar.com |  |
| **704** | Premium N |  |  | Site laurastar.com |  |
| **706** | Magic (ancienne génération) |  | 0419001 | Export atelier (réf. fournisseur + CODIC) |  |
| **710** | Pro Ecolinda |  |  | Site laurastar.com |  |
| **712** | Steamax |  |  | Site laurastar.com |  |
| **713** | Steamy |  |  | Site laurastar.com |  |
| **717** | Magic (ancienne génération) |  |  | Site laurastar.com |  |
| **722** | Sprint SX025 |  |  | Site laurastar.com |  |
| **723** | Magic Evolution |  | 1514601 | Manuel public (à confirmer) | CODIC vu à l'atelier de Tours (type non relevé sur la plaque). |
| **724** | Steamup |  | 1577921 | Site laurastar.com | CODIC relevé dans Mayday. |
| **725** | Premium Evolution |  |  | Manuel public (à confirmer) |  |
| **728** | Magic Evolution II |  | 1686526 | Export atelier (réf. fournisseur + CODIC) |  |
| **729** | Premium Evolution II |  |  | Manuel public (à confirmer) |  |
| **730** | First |  |  | Manuel public (à confirmer) |  |
| **731** | First G1 |  |  | Doc officielle Laurastar (SAV) |  |
| **735** | Steamax G2 |  |  | Doc officielle Laurastar (SAV) |  |
| **740** | Steamup iG5 |  | 2074559 | Doc officielle Laurastar (SAV) | CODIC relevé dans Mayday. |
| **741** | Evolution G5 / i-G5 |  | 2579340 | Doc officielle Laurastar (SAV) | CODIC relevé dans Mayday. |
| **742** | Laurastar G7 |  |  | Doc officielle Laurastar (SAV) |  |
| **745** | Steamup G4 |  |  | Doc officielle Laurastar (SAV) |  |
| **746** | Evolution G4 |  | 3223507 | Doc officielle Laurastar (SAV) | CODIC relevé dans Mayday. |
| **750** | Magic i-S5 / S5a (et pièces communes gamme S) |  | 2074583 | Export atelier (réf. fournisseur + CODIC) |  |
| **751** | Laurastar 30 |  |  | Doc officielle Laurastar (SAV) |  |
| **755** | Magic S4 |  |  | Doc officielle Laurastar (SAV) |  |
| **760** | Premium S3 / Magic S3 |  |  | Doc officielle Laurastar (SAV) |  |
| **765** | Magic i-S6 / S6a |  | 3134849 | Export atelier (réf. fournisseur + CODIC) |  |
| **766** | Magic X1 / X1a |  |  | Doc officielle Laurastar (SAV) |  |
| **767** | F1a |  |  | Doc officielle Laurastar (SAV) |  |
| **768** | Magic i-F1 |  |  | Export atelier (réf. fournisseur + CODIC) | Vu en atelier : « MODEL 768 EX-F1 EU ». |
| **770** | Pulse |  | 8860602 | Export atelier (réf. fournisseur + CODIC) |  |
| **771** | Pulse Silver |  |  | Manuel public (à confirmer) |  |
| **772** | Pulse (Anniversary) |  | 8860602 | Export atelier (réf. fournisseur + CODIC) | Même CODIC que le 770 : vérifier le type sur la plaque. |
| **775** | S7 / S7a |  | 3414604 | Export atelier (réf. fournisseur + CODIC) |  |
| **776** | S7e |  |  | Doc officielle Laurastar (SAV) |  |
| **777** | X2 / X2a |  |  | Doc officielle Laurastar (SAV) |  |
| **778** | F2 / F2a |  |  | Doc officielle Laurastar (SAV) |  |
| **780** | Premium Evolution |  |  | Site laurastar.com |  |

### Codes non identifiés

- **720** : vu sur des tables en atelier, introuvable dans la doc Laurastar, le web, Mayday et les exports. Photo de plaque attendue.

## 5. Intégration dans le HUB (page Laurastar)

Proposition de fonctionnement pour la page `laurastar.html` (une version d'essai complète existe : `laurastar_test.html`, fournie à part ; elle n'a pas été publiée sur GitHub).

1. **Table des codes** : intégrer le JSON du § 6 dans la page.
2. **Recherche** : avant de filtrer, transformer chaque mot tapé :
   - `000.XXXX.YYY` ou `002.XXXX.YYY` → code `YYY` ;
   - 7 chiffres (CODIC) → code dont la liste CODIC contient ce nombre ;
   - 3 chiffres → afficher une **fiche code** (modèle, gamme, réfs, CODIC, lien laurastar.com) et garder les docs dont le nom ou le chemin contient ce nombre isolé, ou dont les réf. pièces finissent par `.YYY` ;
   - 12 chiffres, ou 6 chiffres formant une date AAMMJJ valide → afficher « fabriqué le JJ/MM/20AA », ne pas l'utiliser comme mot-clé, et masquer les docs de l'autre période (chemins contenant `up to July 2023` / `230731` ou `from August 2023` / `230801`).
3. **Bouton « Table des codes à 3 chiffres »** : affiche le tableau ; un clic sur une ligne lance la recherche du code.
4. **Lien direct** : lire `?q=` dans l'URL (ex. `laurastar.html?q=756`), pratique pour la formation.
5. **Recherche par réf. de pièce** (`498.0004.501`) : nécessite la liste des réf. contenues dans chaque PDF (extraite avec `pdftotext`). Dans la version d'essai, elle est rattachée aux fichiers de l'export SharePoint par nom de fichier, ou par dossier quand le nom SharePoint est tronqué (`SPAREP~1.PDF`, `merged.pdf`).

Remarque : plusieurs PDF du SharePoint SAVVY ont des noms tronqués (format 8.3) ou génériques (`merged.pdf`), ce qui les rend difficiles à trouver par le nom. La recherche par code et par n° de série les retrouve quand même via leur dossier.

## 6. Données au format JSON

Format : `"type": [modèle, gamme, source, réfs produit (séparées par des espaces), CODIC (séparés par des espaces), remarque]`.

```json
{
  "500": ["LIFT Original rouge (1re génération)", "LIFT", "doc", "", "3698211", "Doc Mayday « LIFT avec référence 500-501-505-510-511 » rattachée aux CODIC 3698211 et 8844216."],
  "501": ["LIFT Original Red", "LIFT", "flux", "000.0104.501", "3698211", "Vu en atelier : « LIFT RED EU/501 ». Page officielle Laurastar en 501."],
  "505": ["LIFT Original taupe", "LIFT", "doc", "", "", ""],
  "510": ["LIFT Original blanc", "LIFT", "doc", "", "", ""],
  "511": ["LIFT Pure White (Ultimate White)", "LIFT", "flux", "000.0303.511", "8844216", "Vu en atelier avec 000.0303.511 / TYPE 511."],
  "512": ["LIFT Plus Pure White (LIFT+ ancienne génération)", "LIFT", "flux", "000.0303.512", "4221826", ""],
  "515": ["LIFT+ Fuchsia / Pinky Pop", "LIFT", "doc", "000.0639.515 000.1739.515", "", ""],
  "520": ["LIFT+ Ultimate Black / Silky Beige / Citrus / Purple (même châssis)", "LIFT", "flux", "000.0301.520 000.0342.520 000.0601.520 000.0607.520 000.0640.520", "4075692 8280622", "Type le plus fréquent en atelier avec le 530."],
  "521": ["LIFT Ultimate Black (LIFT+ ancienne génération)", "LIFT", "flux", "000.0301.521", "4221940", ""],
  "523": ["LIFT Plus Swiss Edition", "LIFT", "flux", "", "4215443", "Vu en atelier : « MODEL 523 » et « TYPE 523 » (et non 530)."],
  "525": ["LIFT+ Platinum (et nombreuses pièces communes LIFT)", "LIFT", "doc", "000.0608.525 000.1708.525", "4272617", ""],
  "526": ["LIFT+ (variante, vu chez un revendeur australien)", "LIFT", "web", "", "", ""],
  "530": ["LIFT Plus Blue Sky", "LIFT", "flux", "000.0305.530", "4640519", "Type le plus fréquent en atelier."],
  "535": ["LIFT Xtra Aluminium / LIFT Germanier Edition", "LIFT", "flux", "000.0345.535 000.0148.535", "4640500", ""],
  "536": ["LIFT Xtra Pink (selon année)", "LIFT", "site", "", "", ""],
  "540": ["LIFT Xtra Titan / Midnight Blue", "LIFT", "flux", "000.0325.540 000.0354.540", "4648293 8280614", ""],
  "542": ["LIFT Xtra Pink (selon année)", "LIFT", "site", "", "", ""],
  "545": ["LIFT Xtra 1980", "LIFT", "flux", "000.0336.545", "4960661", ""],
  "580": ["IZZI", "IZZI", "flux", "000.0302.580", "7085630", ""],
  "585": ["IZZI « Laurastar by BOSS » (et pièces IZZI PLUS)", "IZZI", "site", "000.0149.585", "", ""],
  "600": ["IGGI (blanc / rouge)", "IGGI", "flux", "000.0303.600 002.0303.600", "4863046 4863038 4961323 4961340", "CODIC rouge et 2e série relevés dans Mayday. Atelier de Tours : IGGI White 4961323 = réf. 002.0303.600. Le n° de série IGGI n'a pas le format date AAMMJJ."],
  "610": ["AURA (et pièces AURA PLUS)", "AURA", "site", "000.0103.610", "", ""],
  "703": ["Premium 356", "Hors production", "site", "", "", ""],
  "704": ["Premium N", "Hors production", "site", "", "", ""],
  "706": ["Magic (ancienne génération)", "Hors production", "flux", "", "0419001", ""],
  "710": ["Pro Ecolinda", "Hors production", "site", "", "", ""],
  "712": ["Steamax", "Hors production", "site", "", "", ""],
  "713": ["Steamy", "Hors production", "site", "", "", ""],
  "717": ["Magic (ancienne génération)", "Hors production", "site", "", "", ""],
  "722": ["Sprint SX025", "Hors production", "site", "", "", ""],
  "723": ["Magic Evolution", "Hors production", "web", "", "1514601", "CODIC vu à l'atelier de Tours (type non relevé sur la plaque)."],
  "724": ["Steamup", "Hors production", "site", "", "1577921", "CODIC relevé dans Mayday."],
  "725": ["Premium Evolution", "Hors production", "web", "", "", ""],
  "728": ["Magic Evolution II", "Hors production", "flux", "", "1686526", ""],
  "729": ["Premium Evolution II", "Hors production", "web", "", "", ""],
  "730": ["First", "Hors production", "web", "", "", ""],
  "731": ["First G1", "Hors production", "doc", "", "", ""],
  "735": ["Steamax G2", "Hors production", "doc", "", "", ""],
  "740": ["Steamup iG5", "Hors production", "doc", "", "2074559", "CODIC relevé dans Mayday."],
  "741": ["Evolution G5 / i-G5", "Hors production", "doc", "", "2579340", "CODIC relevé dans Mayday."],
  "742": ["Laurastar G7", "Hors production", "doc", "", "", ""],
  "745": ["Steamup G4", "Hors production", "doc", "", "", ""],
  "746": ["Evolution G4", "Hors production", "doc", "", "3223507", "CODIC relevé dans Mayday."],
  "750": ["Magic i-S5 / S5a (et pièces communes gamme S)", "Hors production", "flux", "", "2074583", ""],
  "751": ["Laurastar 30", "Hors production", "doc", "", "", ""],
  "755": ["Magic S4", "Hors production", "doc", "", "", ""],
  "756": ["Laurastar S / S4a / S4e / S PURE (même type)", "S PURE", "flux", "000.0333.756 000.0353.756", "4985060 3223515 2018160", "S PURE = 4985060, S4A = 3223515. Magic S4 (2018160) vu en 756 et en 765 selon les dossiers."],
  "760": ["Premium S3 / Magic S3", "Hors production", "doc", "", "", ""],
  "765": ["Magic i-S6 / S6a", "Hors production", "flux", "", "3134849", ""],
  "766": ["Magic X1 / X1a", "Hors production", "doc", "", "", ""],
  "767": ["F1a", "Hors production", "doc", "", "", ""],
  "768": ["Magic i-F1", "Hors production", "flux", "", "", "Vu en atelier : « MODEL 768 EX-F1 EU »."],
  "769": ["S PLUS / S PURE Plus", "S PURE", "flux", "000.0303.769 000.0333.769", "4705521 7869576", "S PLUS = 4705521, S PURE PLUS = 7869576."],
  "770": ["Pulse", "Hors production", "flux", "", "8860602", ""],
  "771": ["Pulse Silver", "Hors production", "web", "", "", ""],
  "772": ["Pulse (Anniversary)", "Hors production", "flux", "", "8860602", "Même CODIC que le 770 : vérifier le type sur la plaque."],
  "775": ["S7 / S7a", "Hors production", "flux", "", "3414604", ""],
  "776": ["S7e", "Hors production", "doc", "", "", ""],
  "777": ["X2 / X2a", "Hors production", "doc", "", "", ""],
  "778": ["F2 / F2a", "Hors production", "doc", "", "", ""],
  "779": ["S PURE XTRA / S XTRA", "S PURE", "flux", "000.0333.779", "7097549 4837100", "S PURE XTRA = 7097549, S XTRA = 4837100."],
  "780": ["Premium Evolution", "Hors production", "site", "", "", ""],
  "784": ["GO", "GO", "flux", "000.0304.784", "8813132", ""],
  "785": ["GO+", "GO", "flux", "", "", ""],
  "800": ["SMART U (connectée) / SMART Germanier Edition", "SMART", "flux", "000.0301.800 000.0148.800", "4385373", ""],
  "805": ["SMART M (connecté)", "SMART", "flux", "000.2301.805 000.0301.805", "4705483 4372816", ""],
  "810": ["SMART i (connecté)", "SMART", "flux", "000.0303.810", "4366565", "Type SMART le plus fréquent en atelier."],
  "815": ["SMART 1980", "SMART", "flux", "000.0336.815", "4961331", ""],
  "820": ["SMART D", "SMART", "site", "000.0303.820", "", ""],
  "850": ["Outillage SAV", "Toutes gammes", "pièces", "", "", ""],
  "890": ["Chariots Steam / IZZI", "Chariots", "pièces", "", "", ""]
}
```

Liens laurastar.com par type (à préfixer par `https://www.laurastar.com/` et suffixer par `.html`) :

```json
{
  "501": "laurastar-lift-original-red/000-0104-501",
  "511": "laurastar-lift-pure-white/000-0103-511",
  "515": "laurastar-lift-plus-pinky-pop/000-0139-515",
  "520": "laurastar-lift-plus-ultimate-black/000-0101-520",
  "530": "laurastar-lift-plus-blue-sky/000-0105-530",
  "535": "laurastar-lift-xtra-aluminium/000-0145-535",
  "540": "laurastar-lift-xtra-midnight-blue/000-0154-540",
  "545": "laurastar-lift-xtra-1980/000-0136-545",
  "580": "izzi/000-0102-580",
  "600": "iggi-pure-white/000-0103-600",
  "610": "laurastar-aura/000-0103-610",
  "756": "laurastar-s/000-0103-756",
  "779": "laurastar-s-xtra/000-0103-779",
  "810": "laurastar-smart-i/000-0103-810"
}
```

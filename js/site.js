/* =====================================================================
   JUMEAUX FACTORY · Moteur du site
   Rubriques, fiche produit (choix de viandes, sauces,
   suppléments), panier, commande WhatsApp ou par téléphone, horaires.
   Aucune dépendance, aucun cookie : le panier reste dans le navigateur.
   ===================================================================== */
(function () {
  'use strict';

  const T = window.GRILLHOUSE;
  const F = T.formule || { seul: 'Seul', menu: 'En menu', court: 'en menu' };
  const CHOIX = T.choix || {};
  const R = T.reglages;
  const apercu = !!R.apercu && !/[?&]essai\b/.test(location.search);
  const parWhatsApp = !!R.whatsapp;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const parId = Object.fromEntries(T.produits.map(p => [p.id, p]));
  const catParId = Object.fromEntries(T.categories.map(c => [c.id, c]));
  const CLE_PANIER = 'grillhouse.panier.v1';
  const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Utilitaires ---------- */
  const fmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
  const euros = n => fmt.format(n);
  const arrondi = n => Math.round(n * 100) / 100;
  const prixDe = (p, formule) => arrondi(((formule === 'menu' ? p.menu : p.prix) || 0) / (R.diviseurPrix || 1));
  const echap = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Phrases : un prix, une quantité ou un « : » ne passe jamais seul à la ligne */
  const phrase = s => echap(s).replace(/ ([:;!?€%])/g, '\u00a0$1').replace(/(\+) (\d)/g, '$1\u00a0$2').replace(/(\d) (g|cl|€|steaks?|tenders|viandes?)(?![\p{L}])/gu, '$1\u00a0$2');
  const icone = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const lire = (cle, defaut) => { try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } };
  const suivre = nom => { if (window.mesure) window.mesure(nom); };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };

  /* La photo d'un plat, sinon celle de son rayon */
  const photoDe = p => p.photo || catParId[p.cat].photo;
  /* Photos des plats (assets/img/plats/<nom>-420.webp…) et leurs dimensions, pour réserver la place avant le chargement */
  const PLATS = {"assiette-kebab":[385,420],"assiette-kofte":[420,220],"assiette":[420,297],"bouteille":[147,420],"bowl-ble":[420,369],"bowl-frites":[372,420],"bubble-tea":[323,420],"burger-180":[420,366],"burger-big-m":[420,351],"burger-cheese":[420,341],"burger-country":[252,420],"burger-double-cheese":[420,305],"burger-supreme":[420,389],"canette":[225,420],"cornet-gaufre":[208,420],"gaufre":[288,420],"jalapenos":[420,273],"kebab":[386,420],"lahmacun":[420,420],"menu-jumeaux":[420,293],"nuggets":[420,288],"riz-crousty":[420,372],"salade-poulet":[420,345],"salade-thon":[420,420],"sandwich-curry":[420,189],"sandwich-kefta":[420,305],"soupe-lentilles":[420,420],"soupe-poulet":[420,270],"tacos":[420,374],"tarte-daim":[420,272],"tenders":[420,261],"tiramisu":[279,420],"wrap-poulet":[367,420]};
  /* Photos prises de très près, coupées d'un côté : elles se posent contre ce bord */
  const BORDS = { 'burger-country': 'gauche', tacos: 'pleine', 'salade-poulet': 'droite' };
  /* Plats aussi fournis en 1200 px, pour les photos qui prennent toute la largeur */
  const GRANDS = new Set(['menu-jumeaux', 'riz-crousty', 'kebab', 'tacos', 'assiette', 'cornet-gaufre', 'burger-cheese', 'burger-double-cheese', 'burger-country', 'burger-180', 'burger-big-m', 'burger-supreme']);
  function detour(cle, { alt = '', lazy = true, cls = '', sizes = '(min-width: 768px) 240px, 45vw' } = {}) {
    const plat = cle.slice(2), base = `assets/img/plats/${plat}`, [w, h] = PLATS[plat];
    /* Le nombre du fichier est son grand côté : pour une photo en hauteur (bouteille, bubble tea), on annonce sa vraie largeur */
    const srcset = [160, 420, 600, 840, ...(GRANDS.has(plat) ? [1200] : [])].map(t => `${base}-${t}.webp ${Math.round(w * t / 420)}w`).join(', ');
    return `<img class="${cls}" src="${base}-420.webp" srcset="${srcset}" sizes="${sizes}" width="${w}" height="${h}" alt="${echap(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`;
  }

  /* « + 2 € », « + 1,50 € » */
  const euroRond = n => (Number.isInteger(n) ? `${n}\u00a0€` : euros(n));

  /* ---------- Horaires (heure de Paris) ---------- */
  function maintenantParis() {
    const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    return { date: d, jour: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
  }
  const enMinutes = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const enHeure = min => { if (min === 1440) return 'minuit'; const h = Math.floor(min / 60) % 24, m = min % 60; return `${h}h${String(m).padStart(2, '0')}`; };
  const heureCourte = min => enHeure(min).replace(/h00$/, 'h');
  const creneaux = jour => (R.horaires[jour] || []).map(([a, b]) => [enMinutes(a), enMinutes(b)]);

  function statut() {
    const { jour, minutes } = maintenantParis();
    for (const [a, b] of creneaux(jour)) if (minutes >= a && minutes < b) return { ouvert: true, fermeA: b };
    for (let i = 0; i < 8; i++) {
      const j = (jour + i) % 7;
      for (const [a] of creneaux(j)) if (i > 0 || a > minutes) return { ouvert: false, jourOffset: i, jour: j, ouvreA: a };
    }
    return { ouvert: false };
  }
  function texteStatut(s) {
    if (s.ouvert) return `Ouvert · jusqu’à ${heureCourte(s.fermeA)}`;
    if (s.ouvreA == null) return 'Fermé';
    const quand = s.jourOffset === 0 ? '' : s.jourOffset === 1 ? 'demain ' : JOURS[s.jour].toLowerCase() + ' ';
    return `Fermé · ouvre ${quand}à ${heureCourte(s.ouvreA)}`;
  }
  function majStatut() {
    const s = statut();
    const [etat, suite] = texteStatut(s).split(' · ');
    $$('[data-statut]').forEach(el => { el.textContent = suite ? `${etat}${s.ouvert ? ' ' : ', '}${suite}` : etat; });
    return s;
  }

  /* Créneaux de retrait proposés */
  function creneauxRetrait() {
    const s = statut();
    const { jour, minutes } = maintenantParis();
    const pas = 15, delai = R.delaiPreparation || 20;
    const liste = [];
    const ajouterJour = (offset, j, depuis) => {
      for (const [a, b] of creneaux(j)) {
        let t = Math.max(a + delai, depuis + delai);
        t = Math.ceil(t / pas) * pas;
        for (; t <= b; t += pas) {
          const prefixe = offset === 0 ? '' : offset === 1 ? 'Demain ' : JOURS[j] + ' ';
          liste.push(prefixe + enHeure(t));
        }
      }
    };
    // Retrait immédiat possible seulement si la commande est prête avant la fermeture
    const immediat = s.ouvert && minutes + delai <= s.fermeA;
    if (immediat) {
      liste.push(`Dès que possible (vers ${enHeure(Math.ceil((minutes + delai) / 5) * 5)})`);
      ajouterJour(0, jour, minutes + 10);
    } else {
      for (let i = 0; i < 8 && !liste.length; i++) ajouterJour(i, (jour + i) % 7, i === 0 ? minutes : 0);
    }
    liste.differe = !immediat;
    return liste;
  }
  /* « Demain 11h15 » devient « demain à partir de 11h15 » */
  const premierRetrait = v => minuscule(v).replace(/(\d{1,2}h\d{2})$/, 'à partir de $1');
  const auPlusTot = v => /^Dès que possible/.test(v);
  /* L'heure choisie tient-elle encore ? (le panier peut rester ouvert longtemps) */
  function retraitPossible(v, options) {
    if (options.includes(v)) return true;
    const m = /^(\d{1,2})h(\d{2})$/.exec(v);
    return !!m && !options.differe && Number(m[1]) * 60 + Number(m[2]) >= maintenantParis().minutes + (R.delaiPreparation || 20);
  }

  /* ---------- Rubriques : un appui sur une photo et on y est ---------- */
  function rendreRayons() {
    $('[data-rayons]').innerHTML = T.categories.map(c =>
      `<a class="rayon" href="#${c.id}">${detour(c.photo, { alt: '', sizes: '(min-width: 768px) 170px, 34vw' })}<span>${echap(c.nom)}</span></a>`).join('');
  }

  // Plat sans rien à choisir : il part directement au panier
  const ajoutDirect = p => !(p.choix && p.choix.length);
  /* Choix d'une fiche : liste (un ou plusieurs choix), suppléments payants, champ libre */
  const nomChoix = v => (typeof v === 'string' ? v : v.nom);
  const prixUnite = (g, nom) => {
    const it = (g.liste || []).find(v => nomChoix(v) === nom);
    return (it && typeof it === 'object' && it.prix) || g.prix || 0;
  };
  const prixChoix = (p, choix) => arrondi(Object.entries(choix || {}).reduce((t, [id, vals]) => {
    const g = CHOIX[id];
    return g && g.texte == null ? t + vals.reduce((s, v) => s + prixUnite(g, v), 0) : t;
  }, 0));
  const minuscule = t => t.charAt(0).toLowerCase() + t.slice(1);
  const rangerChoix = g => (g.dabord ? [...g.dabord, ...g.liste.filter(v => !g.dabord.includes(nomChoix(v)))] : g.liste);
  function blocChoix(id) {
    const g = CHOIX[id];
    if (!g) return '';
    const n = g.nombre || 1;
    if (g.texte != null) {
      return `<div class="champ"><label for="ch-${id}">${echap(g.titre)} <small>(${g.facultatif ? 'si vous voulez' : 'à remplir'})</small></label><input class="saisie" id="ch-${id}" name="ch-${id}" placeholder="${echap(g.texte)}" maxlength="60" autocomplete="off"${g.facultatif ? '' : ` required aria-describedby="err-${id}"`}>${g.facultatif ? '' : `<p class="erreur" id="err-${id}" hidden>Indiquez ${echap(minuscule(g.titre))}.</p>`}</div>`;
    }
    /* Entre « nombre » et « max » choix (ex. 1 ou 2 sauces) */
    const plage = !g.facultatif && g.max > n;
    const multiple = g.facultatif || n > 1 || plage;
    /* Combien en choisir, seulement si le titre ne le dit pas déjà (« Vos 2 viandes ») */
    const aide = g.aide || (g.facultatif ? `si vous voulez${g.prix ? `, + ${euros(g.prix)}` : ''}`
      : plage ? `${n} ${g.max - n === 1 ? 'ou' : 'à'} ${g.max}` : n > 1 && !g.titre.includes(n) ? `choisissez-en ${n}` : '');
    const max = g.facultatif ? (g.max || g.liste.length) : plage ? g.max : n;
    /* Un seul supplément : une case à cocher, sans titre */
    const seul = g.facultatif && g.liste.length === 1;
    return `<fieldset class="champ${seul ? ' champ-seul' : ''}" data-groupe="${id}" data-nombre="${g.facultatif ? 0 : n}" data-max="${max}">
          <legend${seul ? ' class="sr"' : ''}>${echap(g.titre)}${aide ? ` <small>(${aide})</small>` : ''}${g.facultatif ? '' : `<span class="fait-coche" hidden>${icone('check')}<span class="sr">choisi</span></span>`}</legend>
          ${g.facultatif ? '' : `<p class="erreur" id="err-${id}" hidden>${g.erreur ? echap(g.erreur) : n > 1 ? `Choisissez ${n} ${echap((g.etiquette || 'choix').toLowerCase())}.` : `Choisissez ${echap(minuscule(g.titre))}.`}</p>`}
          <div class="choix${g.liste.some(v => nomChoix(v).length > 22) ? ' choix-longs' : ''}">${rangerChoix(g).map(v => {
            const nom = nomChoix(v), px = typeof v === 'object' ? v.prix : 0;
            return `<label class="option"${g.dabord && !g.dabord.includes(nom) ? ' hidden' : ''}><input type="${multiple ? 'checkbox' : 'radio'}" name="ch-${id}" value="${echap(nom)}"><span>${echap(nom)}${px ? ` <b class="prix">+ ${euros(px)}</b>` : ''}</span></label>`;
          }).join('')}${g.autre ? `<label class="option"><input type="${multiple ? 'checkbox' : 'radio'}" name="ch-${id}" value="Autre"><span>Autre</span></label>` : ''}${g.dabord ? `<button class="autres-choix" type="button" data-autres-choix>${echap(g.autres)}</button>` : ''}</div>
          ${plage && g.maxAtteint ? `<p class="aide-max" aria-live="polite" data-texte="${echap(g.maxAtteint)}"></p>` : ''}
          ${g.autre ? `<input class="saisie saisie-autre" name="ch-${id}-autre" aria-label="${echap(g.titre)} : laquelle ?" placeholder="${echap(g.autre)}" maxlength="40" autocomplete="off" aria-describedby="err-${id}-autre" hidden><p class="erreur" id="err-${id}-autre" hidden>${echap(g.autre)}.</p>` : ''}
        </fieldset>${g.suite ? `<div class="suite" data-suite="${id}"></div>` : ''}`;
  }
  /* Choix d'un plat, plus ceux du plat pris dans une formule (ex. Menu Jumeaux avec Le Mix : ses 2 viandes) */
  const choixDe = (p, choix) => (p.choix || []).flatMap(id => {
    const suite = (CHOIX[id] || {}).suite;
    return suite ? [id, ...((choix || {})[id] || []).flatMap(v => suite[v] || [])] : [id];
  });

  /* Petite photo d'un plat ; sans photo à lui, le nom de sa rubrique */
  const vignette = (p, sizes) => (p.photo ? detour(p.photo, { alt: '', cls: 'plat-photo', sizes }) : `<b class="mini-ardoise" aria-hidden="true">${echap(catParId[p.cat].mot || catParId[p.cat].nom)}</b>`);

  /* Le bouton d'un plat dit ce qu'on prend et son prix : « Ajouter 7,00 € », « 2 viandes 9,00 € » */
  const boutonPlat = (p, mot = p.mot || 'Ajouter', formule = 'seul', deuxLignes = false) => `<button class="ajouter${deuxLignes ? ' deux-lignes' : ''}" type="button" data-prendre="${p.id}" data-formule="${formule}" aria-label="${echap(mot)} ${euros(prixDe(p, formule))} : ${echap(p.nom)}"><span>${echap(mot)}</span> <span class="prix">${euros(prixDe(p, formule))}</span></button>`;
  /* Un seul bouton, ou un par taille (nuggets x4 et x8), ou « seul » et « en menu » (wraps, bowls) */
  const boutonsPlat = (plats, deuxLignes) => (plats.length > 1 ? plats.map(p => boutonPlat(p, p.lot[1], 'seul', true)).join('')
    : plats[0].menu ? boutonPlat(plats[0], F.seul, 'seul', true) + boutonPlat(plats[0], F.menu, 'menu', true) : boutonPlat(plats[0], undefined, 'seul', deuxLignes));
  const nomPlat = p => (p.lot ? p.lot[0] : p.court || p.nom);
  const descPlat = p => (p.lot && (T.lots || {})[p.lot[0]]) || p.desc;

  /* Tous les plats en photo ont la même forme : la photo, le nom, ce qu'il y a dedans, le bouton */
  function cartePlat(plats) {
    const [p] = plats, bord = BORDS[p.photo.slice(2)];
    return `<article class="plat" data-carte-plat>
      <div class="plat-image"${bord ? ` data-bord="${bord}"` : ''}>${detour(p.photo, { alt: '', cls: 'plat-photo', sizes: '(min-width: 1024px) 380px, (min-width: 600px) 46vw, 92vw' })}</div>
      <div class="plat-texte"><h2 class="plat-nom">${echap(nomPlat(p))}</h2><p>${phrase(descPlat(p))}</p></div>
      <div class="plat-boutons">${boutonsPlat(plats)}</div>
    </article>`;
  }
  /* Sans photo : une ligne, le bouton à droite */
  const lignePlat = p => `<article class="plat-ligne" data-carte-plat>
      <div class="plat-texte"><h2 class="plat-nom">${echap(nomPlat(p))}</h2><p>${phrase(p.desc)}</p></div>
      <div class="plat-boutons">${boutonsPlat([p], true)}</div>
    </article>`;

  function rendreRubrique(c) {
    const plats = T.produits.filter(p => p.cat === c.id), groupes = new Map();
    plats.filter(p => p.photo).forEach(p => { const cle = p.lot ? p.lot[0] : p.id; groupes.set(cle, [...(groupes.get(cle) || []), p]); });
    const lignes = plats.filter(p => !p.photo), n = groupes.size;
    $('[data-rubrique]').innerHTML = `<div class="wrap">
      <h1 class="rubrique-titre" id="titre-rubrique" tabindex="-1">${echap(c.nom)}</h1>
      ${c.note ? `<p class="rubrique-note script">${phrase(c.note)}</p>` : ''}
      <div class="plats plats-${n === 1 ? 'un' : n % 3 ? 'deux' : 'trois'}">${[...groupes.values()].map(cartePlat).join('')}</div>
      ${lignes.length ? `<div class="plats-lignes">${lignes.map(lignePlat).join('')}</div>` : ''}
    </div>`;
  }

  /* L'adresse dit où l'on est : #burgers affiche les burgers, le reste l'accueil.
     Le bouton « retour » du téléphone revient donc aux rubriques. */
  const TITRE = document.title;
  const rubriqueVoulue = () => { const id = location.hash.slice(1); return catParId[id] ? id : ''; };
  let rubrique = '';
  function suivreAdresse(premiere) {
    const id = rubriqueVoulue();
    if (id === rubrique) return;
    rubrique = id;
    const c = catParId[id], zone = $('[data-rubrique]');
    document.body.classList.toggle('en-rubrique', !!c);
    $$('[data-accueil]').forEach(e => { e.hidden = !!c; });
    $('[data-retour-carte]').hidden = !c;
    zone.hidden = !c;
    document.title = c ? `${c.nom} · ${R.nom}` : TITRE;
    $$('.rayon').forEach(a => { if (a.hash === '#' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (c) {
      rendreRubrique(c);
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (premiere !== true) $('#titre-rubrique').focus({ preventScroll: true });
      suivre('rubrique-' + id);
    } else {
      zone.innerHTML = '';
      const but = document.getElementById(location.hash.slice(1)) || $('#carte');
      but.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
    surDefilement();
  }
  window.addEventListener('hashchange', suivreAdresse);
  /* Retour aux rubriques, d'où que l'on soit */
  function versCarte() {
    if (location.hash === '#carte') $('#carte').scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth' });
    else location.hash = 'carte';
  }

  /* Un plat : tout de suite au panier, ou sa fiche s'il y a quelque chose à choisir */
  function prendre(b) {
    const p = parId[b.dataset.prendre], formule = b.dataset.formule || 'seul';
    if (!ajoutDirect(p)) return ouvrirFiche(p.id, formule);
    ajouterAuPanier(p.id, { ...ligneVide, formule });
    versPanier($('.plat-photo', b.closest('[data-carte-plat]')));
    toast(`${p.nom}${formule === 'menu' ? ' ' + F.court : ''} ajouté`);
  }
  $('[data-rubrique]').addEventListener('click', e => {
    const b = e.target.closest('[data-prendre]');
    if (b) return prendre(b);
    /* Ailleurs sur le plat : la même chose que son bouton. S'il y en a plusieurs, ou rien à choisir, on montre où appuyer */
    const plat = e.target.closest('[data-carte-plat]');
    if (!plat) return;
    const boutons = $$('[data-prendre]', plat);
    if (boutons.length === 1 && !ajoutDirect(parId[boutons[0].dataset.prendre])) return prendre(boutons[0]);
    const zone = $('.plat-boutons', plat);
    zone.classList.remove('ici'); void zone.offsetWidth; zone.classList.add('ici');
  });

  /* ---------- Horaires affichés ---------- */
  /* Les mêmes heures tous les jours : une phrase. Sinon, un jour par ligne */
  function rendreHoraires() {
    const auj = maintenantParis().jour;
    const texte = j => creneaux(j).map(([a, b]) => `de ${heureCourte(a)} à ${heureCourte(b)}`).join(' et ') || 'fermé';
    const memes = [1, 2, 3, 4, 5, 6].every(j => texte(j) === texte(0));
    $('[data-horaires]').innerHTML = memes ? `Ouvert tous les jours, ${texte(0)}`
      : [1, 2, 3, 4, 5, 6, 0].map(j => `<span${j === auj ? ' class="aujourdhui"' : ''}>${JOURS[j]} : ${texte(j)}</span>`).join('<br>');
  }

  /* ---------- Fiche produit ---------- */
  const fiche = $('#fiche');
  const ficheForm = $('[data-fiche-form]');
  let ficheProduit = null, ficheFormule = 'seul', ficheLigne = null;

  /* « ligne » : un plat déjà au panier, qu'on veut modifier */
  function ouvrirFiche(id, formule = 'seul', ligne = null) {
    const p = parId[id]; if (!p) return;
    ficheProduit = p;
    questionsPassees = new Set();
    ficheFormule = p.menu ? formule : 'seul';
    ficheLigne = ligne;
    const nom = p.nom + (ficheFormule === 'menu' ? ` ${F.court}` : '');
    ficheForm.innerHTML = `
      <button class="rond fiche-fermer" type="button" data-fermer-fiche aria-label="Fermer">${icone('fermer')}</button>
      <div class="fiche-defile">
      ${p.photo ? `<div class="fiche-visuel"${BORDS[p.photo.slice(2)] ? ` data-bord="${BORDS[p.photo.slice(2)]}"` : ''}>${detour(p.photo, { alt: '', lazy: false, cls: 'fiche-photo', sizes: '(min-width: 640px) 400px, 88vw' })}</div>` : ''}
      <div class="fiche-corps">
        <div class="fiche-nom${nom.length > 22 ? ' long' : ''}"><h2 id="fiche-titre">${echap(nom)}</h2></div>
        ${p.desc ? `<p class="desc">${phrase(p.desc)}</p>` : ''}
        ${(p.choix || []).map(blocChoix).join('')}
      </div>
      </div>
      <div class="fiche-pied">
        <div class="quantite" role="group" aria-label="Quantité">
          <button type="button" data-qte="-1" aria-label="Retirer un">−</button>
          <output name="qte" aria-live="polite">1</output>
          <button type="button" data-qte="1" aria-label="Ajouter un">+</button>
        </div>
        <button class="btn btn-faim" type="submit"><span data-fiche-etape></span> <span class="prix" data-fiche-total></span></button>
      </div>`;
    if (ligne) remplirFiche(ligne);
    majFiche();
    ouvrirDialog(fiche);
  }

  /* On retrouve ses choix tels qu'on les avait faits */
  function remplirFiche(l) {
    const cocher = () => Object.entries(l.choix || {}).forEach(([id, valeurs]) => {
      const cases = $$(`input[name="ch-${id}"]`, ficheForm);
      valeurs.forEach(v => {
        const c = cases.find(x => x.value === v);
        const autre = ficheForm.querySelector(`[name="ch-${id}-autre"]`);
        if (c) c.checked = true;
        else if (autre && cases.length) { cases[cases.length - 1].checked = true; autre.value = v; }
        if (c && c.closest('.option').hidden) montrerAutres($('[data-autres-choix]', c.closest('.choix')));
      });
    });
    cocher();
    majFiche();
    cocher();   // les questions en plus (les 2 viandes du Mix) viennent d'apparaître
    $('output[name="qte"]', ficheForm).textContent = l.qte;
  }

  function lireChoix() {
    const f = ficheForm, val = n => ((f.querySelector(`[name="${n}"]`) || {}).value || '').trim();
    const lireUn = id => (CHOIX[id] && CHOIX[id].texte != null ? [val('ch-' + id)].filter(Boolean)
      : $$(`input[name="ch-${id}"]:checked`, f).map(c => (c.value === 'Autre' && val(`ch-${id}-autre`) ? val(`ch-${id}-autre`) : c.value)));
    const directs = Object.fromEntries((ficheProduit.choix || []).map(id => [id, lireUn(id)]));
    return Object.fromEntries(choixDe(ficheProduit, directs).map(id => [id, directs[id] || lireUn(id)]).filter(([, v]) => v.length));
  }

  function lireFiche() {
    const f = ficheForm;
    return {
      ...ligneVide,
      formule: ficheFormule,
      choix: lireChoix(),
      qte: Number(f.querySelector('output[name="qte"]').textContent) || 1,
    };
  }

  function majFiche() {
    /* Formule : les choix du plat retenu s'affichent juste dessous */
    $$('[data-suite]', ficheForm).forEach(z => {
      const pris = (ficheForm.querySelector(`input[name="ch-${z.dataset.suite}"]:checked`) || {}).value || '';
      if (z.dataset.pour === pris) return;
      z.dataset.pour = pris;
      z.innerHTML = (CHOIX[z.dataset.suite].suite[pris] || []).map(blocChoix).join('');
      if (z.firstElementChild) z.scrollIntoView({ block: 'nearest', behavior: mouvementReduit ? 'auto' : 'smooth' });
    });
    /* Choix impossibles ensemble (ex. pas de glace avec le milkshake) : décochés et grisés */
    const exclus = new Set((ficheProduit.choix || []).filter(id => Object.entries((CHOIX[id] || {}).sauf || {})
      .some(([autre, valeurs]) => $$(`input[name="ch-${autre}"]:checked`, ficheForm).some(c => valeurs.includes(c.value)))));
    exclus.forEach(id => $$(`input[name="ch-${id}"]`, ficheForm).forEach(c => { c.checked = false; }));
    const o = lireFiche();
    $('[data-fiche-total]', ficheForm).textContent = euros((prixDe(ficheProduit, o.formule) + prixChoix(ficheProduit, o.choix)) * o.qte);
    /* Choix multiples : on bloque les cases au-delà du nombre permis, et on efface l'erreur dès que c'est bon */
    $$('fieldset[data-groupe]', ficheForm).forEach(fs => {
      const autre = $('.saisie-autre', fs), caseAutre = $('input[value="Autre"]', fs);
      if (autre) {
        autre.hidden = !(caseAutre && caseAutre.checked);
        if (autre.hidden) verifierChamp(autre, true);
      }
      const cases = $$('input[type="checkbox"], input[type="radio"]', fs), coches = cases.filter(c => c.checked).length;
      const max = Number(fs.dataset.max), voulu = Number(fs.dataset.nombre);
      if (cases[0] && cases[0].type === 'checkbox') cases.forEach(c => { c.disabled = exclus.has(fs.dataset.groupe) || (!c.checked && coches >= max); });
      if (voulu && coches >= voulu) marquerGroupe(fs, true);
      /* Question réglée : une coche à côté du titre */
      const coche = $('.fait-coche', fs);
      if (coche) coche.hidden = !(voulu && coches >= voulu);
      /* Maximum atteint (ex. 2 sauces) : les autres boutons sont grisés, une phrase dit quoi faire */
      const aideMax = $('.aide-max', fs);
      if (aideMax) aideMax.textContent = coches >= max ? aideMax.dataset.texte : '';
    });
    $('[data-qte="-1"]', ficheForm).disabled = o.qte <= 1;
    /* Tant qu'il reste une question, le bouton du bas dit laquelle ; la quantité et « Ajouter » viennent après */
    const etape = etapeSuivante();
    $('[data-fiche-etape]', ficheForm).textContent = etape || (ficheLigne ? 'C’est bon' : 'Ajouter');
    $('.fiche-pied', ficheForm).classList.toggle('a-choisir', !!etape);
  }

  /* La première question sans réponse, en quelques mots : « Choisissez votre boisson », « Encore 1 viande » */
  function etapeSuivante() {
    for (const c of $$('fieldset[data-groupe], [required], .saisie-autre:not([hidden])', ficheForm)) {
      if (c.matches('input')) { if (!c.value.trim()) return c.placeholder || 'Écrivez votre choix'; continue; }
      const g = CHOIX[c.dataset.groupe], voulu = Number(c.dataset.nombre), manque = voulu - $$('input:checked', c).length;
      if (manque <= 0) continue;
      if (voulu === 1) return g.etape || `Choisissez ${minuscule(g.titre)}`;
      const mot = (g.etiquette || 'choix').toLowerCase();
      return manque === voulu ? `Choisissez ${voulu} ${mot}` : `Encore ${manque} ${manque > 1 ? mot : mot.replace(/s$/, '')}`;
    }
    return '';
  }

  /* La dernière question vient d'être réglée, d'un doigt : le plat part au panier tout seul.
     Pas quand on pouvait en prendre plus (1 ou 2 sauces), ni quand on modifie un plat du panier. */
  function toutEstChoisi(fs, champ) {
    const champs = $$('.fiche-corps .champ', ficheForm).filter(c => c.getClientRects().length);
    return !ficheLigne && champ.checked && champ.value !== 'Autre' && champs[champs.length - 1] === fs
      && Number(fs.dataset.nombre) > 0 && $$('input:checked', fs).length === Number(fs.dataset.max) && !etapeSuivante();
  }
  /* Fait monter une question en haut de la fiche */
  function montrerQuestion(champ) {
    const corps = $('.fiche-defile', ficheForm);
    if (!champ || !corps) return;
    const haut = champ.getBoundingClientRect().top - corps.getBoundingClientRect().top + corps.scrollTop - $('.fiche-nom', ficheForm).offsetHeight - 10;
    corps.scrollTo({ top: Math.max(0, haut), behavior: mouvementReduit ? 'auto' : 'smooth' });
  }
  /* Une question réglée : la fiche glisse toute seule jusqu'à la suivante (une seule fois par question) */
  let questionsPassees = new Set(), dernierToucher = 0;
  ficheForm.addEventListener('pointerdown', () => { dernierToucher = Date.now(); });
  ficheForm.addEventListener('change', e => {
    majFiche();
    const fs = e.target.closest('fieldset[data-groupe]');
    /* Au clavier ou avec un lecteur d'écran, la fiche ne bouge pas toute seule */
    if (!fs || !fiche.open || Date.now() - dernierToucher > 1500) return;
    if (toutEstChoisi(fs, e.target)) {
      const plat = ficheProduit;
      setTimeout(() => { if (fiche.open && ficheProduit === plat && toutEstChoisi(fs, e.target)) ficheForm.requestSubmit(); }, 260);
      return;
    }
    if (questionsPassees.has(fs.dataset.groupe) || e.target.value === 'Autre') return;
    /* Question réglée jusqu'au bout : le nombre maximum est choisi (ex. 2 viandes, 2 sauces) */
    if (!Number(fs.dataset.nombre) || $$('input:checked', fs).length !== Number(fs.dataset.max)) return;
    questionsPassees.add(fs.dataset.groupe);
    const champs = $$('.fiche-corps .champ', ficheForm).filter(c => c.getClientRects().length);
    const suivante = champs[champs.indexOf(fs) + 1];
    const corps = $('.fiche-defile', ficheForm);
    setTimeout(() => {
      if (suivante && document.contains(suivante) && suivante.getBoundingClientRect().top > corps.getBoundingClientRect().top + 80) montrerQuestion(suivante);
    }, 260);
  });
  function montrerAutres(bouton) {
    if (!bouton) return null;
    const caches = $$('.option[hidden]', bouton.parentElement);
    caches.forEach(o => { o.hidden = false; });
    bouton.remove();
    return caches[0];
  }
  ficheForm.addEventListener('click', e => {
    const b = e.target.closest('[data-qte]');
    if (b) {
      const out = $('output[name="qte"]', ficheForm);
      out.textContent = Math.min(20, Math.max(1, Number(out.textContent) + Number(b.dataset.qte)));
      majFiche();
    }
    if (e.target.closest('[data-fermer-fiche]')) fermerDialog(fiche);
    /* « Autres boissons » : le reste de la liste s'affiche, à la place du bouton */
    const autres = e.target.closest('[data-autres-choix]');
    if (autres) $('input', montrerAutres(autres)).focus({ preventScroll: true });
    /* Une sauce grisée touchée alors que le maximum est atteint : on montre la phrase qui explique quoi faire */
    const grise = e.target.closest('.option');
    const aideMax = grise && grise.querySelector('input:disabled') && $('.aide-max', grise.closest('fieldset'));
    if (aideMax && aideMax.textContent) aideMax.scrollIntoView({ block: 'nearest', behavior: mouvementReduit ? 'auto' : 'smooth' });
  });
  /* Affiche ou efface l'erreur d'un champ ; renvoie true si le champ est valide */
  function verifierChamp(champ, valide) {
    if (!champ) return true;
    const msg = document.getElementById(champ.getAttribute('aria-describedby'));
    champ.toggleAttribute('aria-invalid', !valide);
    if (!valide) champ.setAttribute('aria-invalid', 'true');
    if (msg) msg.hidden = valide;
    return valide;
  }
  function marquerGroupe(fs, valide) {
    const msg = document.getElementById('err-' + fs.dataset.groupe);
    if (msg) msg.hidden = valide;
    fs.classList.toggle('invalide', !valide);
    return valide;
  }
  ficheForm.addEventListener('input', e => {
    if (!e.target.matches('[required], .saisie-autre')) return;
    if (e.target.value.trim()) verifierChamp(e.target, true);
    majFiche();
  });

  ficheForm.addEventListener('submit', e => {
    e.preventDefault();
    /* Ce qui manque, dans l'ordre de la fiche. Un seul message à la fois : celui de la première question à régler */
    const manques = [];
    $$('[required]', ficheForm).forEach(c => { if (!c.value.trim()) manques.push({ el: c, marquer: v => verifierChamp(c, v) }); });
    $$('fieldset[data-groupe]', ficheForm).forEach(fs => {
      const voulu = Number(fs.dataset.nombre);
      if (voulu && $$('input:checked', fs).length < voulu) manques.push({ el: $('input', fs), marquer: v => marquerGroupe(fs, v) });
      const autre = $('.saisie-autre', fs);
      if (autre && !autre.hidden && !autre.value.trim()) manques.push({ el: autre, marquer: v => verifierChamp(autre, v) });
    });
    if (manques.length) {
      /* On montre la question, avec son message, en haut de la fiche */
      const premier = manques.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];
      premier.marquer(false);
      premier.el.focus({ preventScroll: true });
      montrerQuestion(premier.el.closest('.champ'));
      return;
    }
    const o = lireFiche();
    const photo = $('.fiche-photo', ficheForm);
    if (ficheLigne) {
      /* Le plat modifié reprend sa place dans le panier */
      const i = panier.indexOf(ficheLigne), k = cleLigne(ficheProduit.id, o);
      const pareil = panier.findIndex((l, j) => j !== i && l.k === k);
      if (pareil >= 0) { panier[pareil].qte = Math.min(20, panier[pareil].qte + o.qte); panier.splice(i, 1); }
      else if (i >= 0) panier[i] = { ...o, k, id: ficheProduit.id };
      sauver();
      return fermerDialog(fiche);
    }
    ajouterAuPanier(ficheProduit.id, o);
    if (!panierDlg.open && versPanier(photo)) photo.style.visibility = 'hidden';
    fermerDialog(fiche);
    toast(`${o.qte > 1 ? o.qte + ' × ' : ''}${ficheProduit.nom}${o.formule === 'menu' ? ' ' + F.court : ''} ajouté`);
  });

  /* ---------- Fenêtres ---------- */
  /* Chaque fenêtre retient d'où elle a été ouverte : une fiche peut s'ouvrir par-dessus le panier */
  const retourFocus = new Map();
  /* Le bouton « retour » du téléphone ferme la fenêtre du dessus au lieu de quitter le site :
     l'historique du navigateur compte une étape de plus par fenêtre ouverte */
  let etapes = (history.state && history.state.fenetres) || 0, recul = false, hauteur = 0, ensuite = null;
  const fenetres = () => [panierDlg, fiche].filter(d => d.open);
  function calerHistorique() {
    if (recul) return;
    const voulu = fenetres().length;
    if (etapes < voulu) {
      if (!etapes) hauteur = window.scrollY;
      history.scrollRestoration = 'manual';
      while (etapes < voulu) history.pushState({ fenetres: ++etapes }, '');
    } else if (etapes > voulu) { recul = true; history.go(voulu - etapes); etapes = voulu; }
  }
  window.addEventListener('popstate', () => {
    const apresFermeture = recul;
    if (recul) recul = false;
    else {
      etapes = (history.state && history.state.fenetres) || 0;
      fenetres().slice(etapes).reverse().forEach(fermerDialog);
    }
    if (!etapes && history.scrollRestoration === 'manual') {
      /* La page reste où elle était quand la fenêtre s'est ouverte */
      if (Math.abs(window.scrollY - hauteur) > 1) window.scrollTo({ top: hauteur, behavior: 'instant' });
      requestAnimationFrame(() => { if (!etapes) history.scrollRestoration = 'auto'; });
    }
    calerHistorique();
    if (apresFermeture && ensuite) { requestAnimationFrame(ensuite); ensuite = null; }
  });
  window.addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
  function ouvrirDialog(d) {
    if (d.open) return;
    retourFocus.set(d, document.activeElement);
    $('[data-toast]').classList.remove('visible');
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.body.style.setProperty('--barre', `${window.innerWidth - document.documentElement.clientWidth}px`);
    document.body.classList.add('verrou');
    calerHistorique();
  }
  function fermerDialog(d) {
    if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open');
  }
  const panierDlg = $('#panier');
  [fiche, panierDlg].forEach(d => {
    d.addEventListener('close', () => {
      if (!fiche.open && !panierDlg.open) document.body.classList.remove('verrou');
      calerHistorique();
      const origine = retourFocus.get(d), msg = $('[data-toast]');
      if (d.contains(msg)) document.body.append(msg);
      if (origine && document.contains(origine)) origine.focus({ preventScroll: true });
      else if (panierDlg.open) $('#panier-titre').focus({ preventScroll: true });
    });
    d.addEventListener('click', e => { if (e.target === d) fermerDialog(d); });
  });

  /* Téléphone : on tire la photo du plat vers le bas pour refermer la fiche */
  {
    let y0 = null, dy = 0, t0 = 0;
    const petitEcran = window.matchMedia('(max-width: 639px)');
    fiche.addEventListener('touchstart', e => {
      y0 = petitEcran.matches && e.touches.length === 1 && e.target.closest('.fiche-visuel') && !e.target.closest('button') ? e.touches[0].clientY : null;
      dy = 0; t0 = Date.now();
    }, { passive: true });
    fiche.addEventListener('touchmove', e => {
      if (y0 == null) return;
      const d = e.touches[0].clientY - y0;
      /* Vers le haut, ou plus bas dans la fiche : on la fait défiler, comme partout ailleurs */
      if (!dy && (d < 0 || $('.fiche-defile', ficheForm).scrollTop > 0)) { y0 = null; return; }
      if (e.cancelable) e.preventDefault();
      dy = Math.max(0, d);
      fiche.classList.add('tiree');
      fiche.style.transform = `translateY(${dy}px)`;
    }, { passive: false });
    const lacher = () => {
      if (y0 == null) return;
      y0 = null;
      void fiche.offsetHeight;
      fiche.classList.remove('tiree');
      fiche.style.transform = '';
      if (dy > 110 || (dy > 40 && dy / (Date.now() - t0) > .6)) fermerDialog(fiche);
    };
    fiche.addEventListener('touchend', lacher);
    fiche.addEventListener('touchcancel', () => { dy = 0; lacher(); });
  }

  /* La photo du plat ajouté file jusqu'au bouton du panier */
  function versPanier(img) {
    const cible = $$('.barre-panier .sac, .bouton-panier').find(b => b.getClientRects().length);
    if (mouvementReduit || !img || !cible || typeof img.animate !== 'function') return false;
    const a = img.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight) return false;
    const vol = new Image();
    vol.src = img.currentSrc || img.src; vol.alt = ''; vol.className = 'vol';
    vol.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(vol);
    /* Au-dessus de la fiche qui se referme, là où le navigateur le permet */
    if ('popover' in vol) { vol.popover = 'manual'; try { vol.showPopover(); } catch (e) { /* reste dans la page */ } }
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, k = Math.min(1, 30 / a.width);
    vol.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx * .45}px, ${dy * .45 - 46}px) scale(${(1 + k) / 2})`, opacity: 1, offset: .5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: .5 },
    ], { duration: 560, easing: 'cubic-bezier(.45, .05, .35, 1)' }).finished.catch(() => {}).then(() => vol.remove());
    return true;
  }

  /* ---------- Panier ---------- */
  let panier = lire(CLE_PANIER, []).filter(l => parId[l.id]);
  let commandeEnvoyee = false;
  let dernierRecap = { retrait: '', texte: '' };
  let dernierRetrait = '';
  const pageOuverteA = Date.now();

  const cleLigne = (id, o) => [id, o.formule, o.boisson, o.base, o.viandes, JSON.stringify(o.choix || {}), o.note].join('|');
  const ligneVide = { formule: 'seul', boisson: '', base: '', viandes: '', choix: {}, note: '', qte: 1 };
  function ajouterAuPanier(id, o) {
    const k = cleLigne(id, o);
    const existante = panier.find(l => l.k === k);
    if (existante) existante.qte = Math.min(20, existante.qte + o.qte);
    else panier.push({ k, id, formule: o.formule, boisson: o.boisson, base: o.base, viandes: o.viandes, choix: o.choix || {}, note: o.note, qte: o.qte });
    commandeEnvoyee = false;
    suivre('ajout-panier');
    sauver();
  }
  const prixLigne = l => arrondi((prixDe(parId[l.id], l.formule) + prixChoix(parId[l.id], l.choix)) * l.qte);
  const totalPanier = () => arrondi(panier.reduce((s, l) => s + prixLigne(l), 0));
  const nbArticles = () => panier.reduce((s, l) => s + l.qte, 0);

  function sauver() { ecrire(CLE_PANIER, panier); majCompteurs(); rendrePanier(); rendreReprise(); }

  function majCompteurs() {
    const n = nbArticles();
    $$('[data-compteur]').forEach(el => {
      if (el.textContent !== String(n)) { el.classList.remove('saut'); void el.offsetWidth; el.classList.add('saut'); }
      el.textContent = n;
      el.classList.toggle('zero', n === 0);
    });
    /* Panier rempli : un seul grand bouton, toujours au même endroit, avec le total */
    $$('[data-total-nav]').forEach(el => { el.textContent = n > 0 ? euros(totalPanier()) : ''; });
    $$('[data-mot-panier]').forEach(el => { el.textContent = n > 0 ? 'Voir mon panier' : 'Panier'; });
    document.body.classList.toggle('panier-plein', n > 0);
    $$('.bouton-panier').forEach(b => b.classList.toggle('plein', n > 0));
    $$('.barre-panier button, .bouton-panier').forEach(b => b.setAttribute('aria-label', n ? `Voir mon panier : ${n} article${n > 1 ? 's' : ''}, ${euros(totalPanier())}` : 'Panier'));
  }

  function detailLigne(l) {
    const d = [];
    const p = parId[l.id];
    if (l.formule === 'menu') d.push(`${F.menu}${l.boisson ? ' · ' + l.boisson : ''}`);
    else if (p.menu) d.push(F.seul);
    choixDe(p, l.choix).forEach(id => {
      const g = CHOIX[id], vals = (l.choix || {})[id];
      if (g && vals && vals.length) d.push(`${(vals.length > 1 && g.pluriel) || g.etiquette || g.titre} : ${vals.join(', ')}`);
    });
    if (l.base) d.push('Base : ' + l.base);
    if (l.viandes) d.push('Viande : ' + l.viandes);
    if (l.note) d.push('« ' + l.note + ' »');
    return d;
  }

  const cleJour = () => { const { date } = maintenantParis(); return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`; };
  const brouillon = { nom: '', retrait: '', remarque: '', jour: '', ...lire('grillhouse.client.v1', {}) };
  const garderBrouillon = () => { brouillon.jour = cleJour(); ecrire('grillhouse.client.v1', brouillon); };

  /* Remet la liste des heures à jour sans toucher au reste du panier. L'heure choisie est gardée tant qu'elle est possible. */
  function majRetrait() {
    const liste = $('#c-retrait', panierDlg);
    if (!liste) return;
    const options = creneauxRetrait(), choisie = liste.value;
    const garder = retraitPossible(choisie, options) ? choisie : options[0];
    if (!options.includes(garder)) options.splice(auPlusTot(options[0]) ? 1 : 0, 0, garder);
    liste.innerHTML = options.map(o => `<option${o === garder ? ' selected' : ''}>${echap(o)}</option>`).join('');
  }

  /* Le panier est réécrit à chaque changement : on remet le clavier là où il était */
  function rendrePanier() {
    const actif = document.activeElement, avant = actif && $('[data-panier-corps]').contains(actif) ? actif : null;
    const repere = !avant ? '' : avant.id ? `#${avant.id}`
      : avant.dataset.ligneQte ? `[data-ligne-qte="${avant.dataset.ligneQte}"][data-delta="${avant.dataset.delta}"]`
      : avant.dataset.ligneModif ? `[data-ligne-modif="${avant.dataset.ligneModif}"]` : '';
    ecrirePanier();
    if (!avant || document.contains(avant)) return;
    const suite = (repere && $(repere, panierDlg)) || $('#panier-titre');
    (suite.disabled ? $('[data-delta="-1"]', suite.parentElement) : suite).focus({ preventScroll: true });
  }

  function ecrirePanier() {
    const corps = $('[data-panier-corps]'), pied = $('[data-panier-pied]');
    if (commandeEnvoyee && !parWhatsApp) {
      corps.innerHTML = `<div class="envoye">
        <div class="envoye-icone envoye-tel">${icone('tel')}</div>
        <strong>Appelez-nous pour la passer</strong>
        <p>Votre commande est prête. Appelez le <b>${R.telephone}</b> et lisez-la : on la prépare pour <b>${echap(dernierRecap.retrait)}</b>.</p>
        <a class="btn btn-plein btn-appel" href="tel:${R.telephoneIntl}">${icone('tel')}Appeler le ${R.telephone}</a>
        <div class="recap" aria-label="Votre commande">${echap(dernierRecap.texte)}</div>
      </div>`;
      corps.scrollTop = 0;
      pied.innerHTML = `<button class="btn btn-plein" type="button" data-vider>${icone('check')}C’est commandé</button>
        <button class="lien-discret" type="button" data-retour style="justify-self:center">Revenir à ma commande</button>`;
      return;
    }
    if (commandeEnvoyee) {
      corps.innerHTML = `<div class="envoye">
        <div class="envoye-icone">${icone('whatsapp')}</div>
        <strong>Plus qu’une étape</strong>
        <p>Dans WhatsApp, appuyez sur <b>Envoyer</b> pour que votre commande nous arrive.</p>
        <p>${R.telephone ? `WhatsApp ne s’est pas ouvert ? Appelez-nous au <a href="tel:${R.telephoneIntl}"><b>${R.telephone}</b></a>.` : 'WhatsApp ne s’est pas ouvert ? Revenez à votre commande et appuyez à nouveau sur « Envoyer ».'}</p>
      </div>`;
      pied.innerHTML = `<button class="btn btn-plein" type="button" data-vider>${icone('check')}C’est envoyé</button>
        <button class="lien-discret" type="button" data-retour style="justify-self:center">Revenir à ma commande</button>`;
      return;
    }
    if (!panier.length) {
      corps.innerHTML = `${blocReprise('panier')}<div class="panier-vide"><img src="assets/img/plats/burger-double-cheese-420.webp" width="420" height="305" alt="" loading="lazy"><strong>Votre panier est vide</strong><a class="btn btn-faim" href="#carte" data-fermer-panier>Voir la carte</a></div>`;
      pied.innerHTML = R.uberEats ? `<p class="petit-texte">Envie d’être livré ? <a href="${R.uberEats}" target="_blank" rel="noopener">Commandez sur Uber Eats</a></p>`
        : `<p class="petit-texte">${R.telephone ? `${R.livraison ? `Livraison : ${euroRond(R.livraison.prixVille)} à ${R.livraison.ville}, ${euroRond(R.livraison.prixLoin)} ${R.livraison.loin}. Pour être livré, appelez` : 'Une question ? Appelez'} le <a href="tel:${R.telephoneIntl}">${R.telephone}</a>` : `À emporter au ${R.adresse}, ${R.ville}`}</p>`;
      return;
    }
    const s = statut();
    const options = creneauxRetrait();
    const retraitChoisi = brouillon.jour === cleJour() && options.includes(brouillon.retrait) ? brouillon.retrait : options[0];
    corps.innerHTML = `
      <ul class="lignes">${panier.map((l, i) => {
        const p = parId[l.id];
        return `<li class="ligne">
          <span class="ligne-img">${vignette(p, '62px')}</span>
          <div><div class="ligne-nom">${echap(p.nom)}</div>${detailLigne(l).map(t => `<div class="ligne-detail">${echap(t)}</div>`).join('')}</div>
          <div class="ligne-prix prix">${euros(prixLigne(l))}</div>
          <div class="ligne-actions">
            <div class="quantite petite" role="group" aria-label="Quantité de ${echap(p.nom)}">
              <button type="button" data-ligne-qte="${i}" data-delta="-1" aria-label="${l.qte > 1 ? 'Retirer un' : `Supprimer ${echap(p.nom)}`}">${l.qte > 1 ? '−' : icone('poubelle')}</button>
              <output>${l.qte}</output>
              <button type="button" data-ligne-qte="${i}" data-delta="1" aria-label="Ajouter un"${l.qte >= 20 ? ' disabled' : ''}>+</button>
            </div>
            ${ajoutDirect(p) ? '' : `<button class="lien-discret" type="button" data-ligne-modif="${i}" aria-label="Modifier ${echap(p.nom)}">Modifier</button>`}
          </div>
        </li>`;
      }).join('')}</ul>
      <a class="autre-plat" href="#carte" data-fermer-panier>${icone('plus')}Ajouter un autre plat</a>
      <form class="commande" data-commande novalidate>
        ${options.differe ? `<p class="alerte">${s.ouvert ? 'Il est trop tard pour ce soir.' : 'Nous sommes fermés.'} Commande prête <b>${echap(premierRetrait(options[0]))}</b>.</p>` : ''}
        <div class="champ"><label for="c-retrait">Vous venez à quelle heure ?</label>
          <select class="saisie" id="c-retrait" name="retrait">${options.map(o => `<option${o === retraitChoisi ? ' selected' : ''}>${echap(o)}</option>`).join('')}</select>
        </div>
        <div class="champ"><label for="c-nom">Votre prénom <small>(si vous voulez)</small></label><input class="saisie" id="c-nom" name="nom" autocomplete="given-name" maxlength="40" value="${echap(brouillon.nom)}"></div>
        <div class="piege" aria-hidden="true"><label for="c-site">Ne pas remplir</label><input id="c-site" name="site" tabindex="-1" autocomplete="off"></div>
        <div class="champ"><label for="c-remarque">Un mot pour la cuisine ? <small>(si vous voulez)</small></label><input class="saisie" id="c-remarque" name="remarque" maxlength="140" value="${echap(brouillon.remarque)}" placeholder="Ex. sans oignons"></div>
        <p class="erreur" id="err-envoi" role="alert" hidden></p>
      </form>
      ${suggestions()}
      ${parWhatsApp && R.telephone && !apercu ? `<p class="petit-texte sans-whatsapp">Vous n’avez pas WhatsApp ? Appelez le <a href="tel:${R.telephoneIntl}">${R.telephone}</a></p>` : ''}`;
    const total = `<div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>`;
    pied.innerHTML = `${parWhatsApp ? '' : total}
      ${economie() > 0 ? `<p class="economie">${icone('check')}Vous économisez <b>${euros(economie())}</b> par rapport à la livraison Uber Eats</p>` : ''}
      ${parWhatsApp ? `<button class="btn btn-whatsapp btn-plein" type="button" data-envoyer>${icone('whatsapp')}Envoyer ma commande<span class="prix">${euros(totalPanier())}</span></button>
      <p class="petit-texte">WhatsApp s’ouvre avec votre commande : appuyez sur <b>Envoyer</b>. Vous payez au comptoir.</p>`
      : `<button class="btn btn-plein" type="button" data-envoyer>${icone('tel')}Commander par téléphone</button>
      <p class="petit-texte">Votre commande s’affiche, prête à lire : vous appelez le ${R.telephone} et vous payez au comptoir.</p>`}`;
    /* APERÇU : pas de commande en ligne, seulement par téléphone (voir reglages.apercu) */
    if (apercu) pied.innerHTML = `${total}
      <p class="apercu-panier">Ce site est un aperçu : la commande en ligne n’est pas encore ouverte. Pour commander, appelez le <b>${R.telephone}</b>.</p>
      <a class="btn btn-plein" href="tel:${R.telephoneIntl}">${icone('tel')}Commander par téléphone</a>`;
  }

  /* Suggestions selon ce qu'il manque à la commande : boisson, dessert, accompagnement */
  const SUGGESTIONS = { boisson: ['boisson-33', 'bubble-tea'], dessert: ['tiramisu', 'tarte-daim'], accompagnement: [] };
  function suggestions() {
    const dans = new Set(panier.map(l => l.id));
    const rayons = new Set(panier.map(l => parId[l.id].cat));
    const enMenu = panier.some(l => l.formule === 'menu' || Object.keys(l.choix || {}).some(k => /boisson/i.test(k)));
    const manque = {
      boisson: !rayons.has('boissons') && !enMenu,
      dessert: !rayons.has('desserts'),
      accompagnement: false,
    };
    const dispo = type => SUGGESTIONS[type].filter(id => parId[id] && !dans.has(id));
    const liste = [];
    for (const type of ['boisson', 'dessert', 'accompagnement']) if (manque[type] && dispo(type).length) liste.push(dispo(type)[0]);
    for (const type of ['dessert', 'boisson', 'accompagnement']) if (manque[type]) for (const id of dispo(type)) if (liste.length < 3 && !liste.includes(id)) liste.push(id);
    if (!liste.length) return '';
    /* Le titre dit ce qui est proposé : boissons seules, desserts seuls, sinon « Un petit plus ? » */
    const types = new Set(liste.slice(0, 3).map(id => Object.keys(SUGGESTIONS).find(t => SUGGESTIONS[t].includes(id))));
    const titre = types.size === 1 && types.has('boisson') ? 'Une boisson avec ça ?' : types.size === 1 && types.has('dessert') ? 'Un petit dessert ?' : 'Un petit plus ?';
    return `<div class="suggestions"><h3>${titre}</h3><div class="suggestions-liste">${liste.slice(0, 3).map(id => {
      const p = parId[id];
      return `<button class="suggestion" type="button" data-suggestion="${id}" aria-label="Ajouter ${echap(p.nom)}, ${euros(prixDe(p))}">
        ${detour(photoDe(p), { alt: '', sizes: '48px' })}<span>${echap(p.nom)}</span><b class="prix">+ ${euros(prixDe(p))}</b></button>`;
    }).join('')}</div></div>`;
  }

  /* Économie par rapport à Uber Eats : seulement quand le site affiche les prix comptoir (diviseurPrix > 1) */
  const economie = () => (R.diviseurPrix || 1) > 1
    ? arrondi(panier.reduce((s, l) => s + ((l.formule === 'menu' ? parId[l.id].menu : parId[l.id].prix) || 0) * l.qte, 0) - totalPanier())
    : 0;

  /* ---------- « Comme la dernière fois » : la dernière commande envoyée, à recommander en un geste ---------- */
  const CLE_DERNIERE = 'grillhouse.derniere-commande.v1';
  const derniereCommande = () => {
    const d = lire(CLE_DERNIERE, null);
    if (!d || !Array.isArray(d.lignes)) return null;
    const lignes = d.lignes.filter(l => parId[l.id] && l.qte > 0);
    return lignes.length ? { date: d.date, lignes } : null;
  };
  function blocReprise(ou) {
    const d = derniereCommande();
    if (!d) return '';
    const total = arrondi(d.lignes.reduce((s, l) => s + prixLigne(l), 0));
    const noms = d.lignes.map(l => `${l.qte} × ${parId[l.id].nom}${l.formule === 'menu' ? ` (${F.court})` : ''}`);
    const resume = noms.slice(0, 2).join(', ') + (noms.length > 2 ? ` et ${noms.length - 2} autre${noms.length > 3 ? 's' : ''}` : '');
    return `<div class="reprise reprise-${ou}">
      <span class="reprise-img">${vignette(parId[d.lignes[0].id], '64px')}</span>
      <div class="reprise-texte"><b>Comme la dernière fois ?</b><span>${echap(resume)} · <span class="prix">${euros(total)}</span></span></div>
      <button class="btn btn-faim reprise-btn" type="button" data-recommander>Recommander</button>
    </div>`;
  }
  function rendreReprise() {
    const zone = $('[data-reprise]');
    if (!zone) return;
    const html = panier.length ? '' : blocReprise('carte');
    zone.innerHTML = html;
    zone.hidden = !html;
  }
  function recommander() {
    const d = derniereCommande();
    if (!d) return;
    d.lignes.forEach(l => ajouterAuPanier(l.id, { formule: l.formule, boisson: l.boisson || '', base: l.base || '', viandes: l.viandes || '', choix: l.choix || {}, note: l.note || '', qte: l.qte }));
    suivre('recommander');
    commandeEnvoyee = false;
    rendrePanier();
    ouvrirDialog(panierDlg);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-recommander]')) recommander(); });

  function messageWhatsApp(f) {
    const lignes = panier.map(l => {
      const p = parId[l.id];
      const d = detailLigne(l);
      return `• ${l.qte} × ${p.nom} — ${euros(prixLigne(l))}${d.length ? '\n   ' + d.join('\n   ') : ''}`;
    });
    return [
      `Bonjour ${R.nom}, je souhaite commander à emporter :`,
      '',
      ...lignes,
      '',
      `Total : ${euros(totalPanier())}`,
      `Retrait : ${f.retrait}`,
      f.nom ? `Prénom : ${f.nom}` : '',
      f.remarque ? `Remarque : ${f.remarque}` : '',
      '',
      'Paiement au comptoir. Merci !',
    ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n').replace(/\n{3,}/g, '\n\n');
  }

  panierDlg.addEventListener('click', e => {
    const q = e.target.closest('[data-ligne-qte]');
    if (q) {
      const i = Number(q.dataset.ligneQte), l = panier[i];
      l.qte = Math.min(20, l.qte + Number(q.dataset.delta)); // 20 au plus, comme dans la fiche
      if (l.qte <= 0) panier.splice(i, 1);
      return sauver();
    }
    const m = e.target.closest('[data-ligne-modif]');
    if (m) { const l = panier[Number(m.dataset.ligneModif)]; return l && ouvrirFiche(l.id, l.formule, l); }
    const sug = e.target.closest('[data-suggestion]');
    if (sug) {
      const p = parId[sug.dataset.suggestion];
      if (!ajoutDirect(p)) return ouvrirFiche(p.id);
      ajouterAuPanier(p.id, { ...ligneVide }); return toast(`${p.nom} ajouté`);
    }
    const fermer = e.target.closest('[data-fermer-panier]');
    if (fermer) {
      /* « Voir la carte » : on referme d'abord, puis on retourne aux rubriques */
      if (fermer.matches('a')) { e.preventDefault(); ensuite = versCarte; }
      return fermerDialog(panierDlg);
    }
    if (e.target.closest('[data-vider]')) { panier = []; commandeEnvoyee = false; sauver(); fermerDialog(panierDlg); return toast(`Merci, à ${auPlusTot(dernierRetrait) ? 'tout de suite' : /^\d/.test(dernierRetrait) ? 'tout à l’heure' : dernierRetrait.split(' ')[0].toLowerCase()} !`); }
    if (e.target.closest('[data-retour]')) { commandeEnvoyee = false; return rendrePanier(); }
    if (e.target.closest('[data-envoyer]')) {
      const form = $('[data-commande]', panierDlg);
      const errEnvoi = $('#err-envoi', panierDlg);
      errEnvoi.hidden = true;
      // Anti-robot : le champ piège doit rester vide et un humain met au moins 3 s à arriver jusqu'ici
      if (form.site.value || Date.now() - pageOuverteA < 3000) {
        errEnvoi.textContent = 'Appuyez encore une fois sur « Envoyer ma commande ».';
        errEnvoi.hidden = false;
        return;
      }
      const nom = form.nom.value.trim().replace(/\s+/g, ' ');
      // Le panier est resté ouvert : « dès que possible » est recalculé, une heure passée est à rechoisir
      const possible = retraitPossible(form.retrait.value, creneauxRetrait()), passee = form.retrait.value;
      majRetrait();
      if (!possible && !(auPlusTot(passee) && auPlusTot(form.retrait.value))) {
        errEnvoi.textContent = `${auPlusTot(passee) ? 'Il est trop tard pour un retrait tout de suite' : `L’heure choisie (${passee}) n’est plus possible`}. Vérifiez la nouvelle heure de retrait, puis appuyez à nouveau.`;
        errEnvoi.hidden = false;
        form.retrait.focus();
        return;
      }
      // Une commande par minute au maximum
      const derniere = Number(lire('grillhouse.dernier-envoi.v1', 0));
      const attente = Math.ceil((60000 - (Date.now() - derniere)) / 1000);
      if (attente > 0) {
        errEnvoi.textContent = `Une commande vient d’être envoyée. Patientez ${attente} s avant d’en envoyer une autre${R.telephone ? ', ou appelez-nous' : ''}.`;
        errEnvoi.hidden = false;
        return;
      }
      const f = { nom, retrait: form.retrait.value, remarque: form.remarque.value.trim() };
      dernierRetrait = f.retrait;
      ecrire('grillhouse.dernier-envoi.v1', Date.now());
      if (parWhatsApp) {
        window.open(`https://wa.me/${R.whatsapp}?text=${encodeURIComponent(messageWhatsApp(f))}`, '_blank', 'noopener');
        suivre('commande-whatsapp');
      } else {
        dernierRecap = { retrait: f.retrait.replace(/^Dès que possible \((vers [^)]+)\)$/, 'dès que possible, $1'), texte: messageWhatsApp(f).split('\n').slice(2).join('\n') };
        suivre('commande-telephone');
      }
      ecrire(CLE_DERNIERE, { date: Date.now(), lignes: panier.map(({ id, formule, boisson, base, viandes, choix, note, qte }) => ({ id, formule, boisson, base, viandes, choix, note, qte })) });
      commandeEnvoyee = true;
      rendrePanier();
    }
  });
  panierDlg.addEventListener('input', e => {
    const form = e.target.closest('[data-commande]'); if (!form) return;
    brouillon.nom = form.nom.value; brouillon.retrait = form.retrait.value; brouillon.remarque = form.remarque.value;
    garderBrouillon();
  });
  panierDlg.addEventListener('change', e => { if (e.target.name === 'retrait') { brouillon.retrait = e.target.value; garderBrouillon(); } });

  /* ---------- Toast ---------- */
  let minuteurToast;
  function toast(txt) {
    const t = $('[data-toast]');
    const hote = fiche.open ? fiche : panierDlg.open ? panierDlg : document.body;
    if (t.parentElement !== hote) { t.classList.remove('visible'); hote.append(t); void t.offsetWidth; }
    const pied = $('.panier-pied, .fiche-pied', hote);
    if (pied) t.style.setProperty('--pied', `${pied.offsetHeight}px`);
    t.innerHTML = `${icone('check')}<span>${echap(txt)}</span>`;
    t.classList.add('visible');
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(() => t.classList.remove('visible'), 2600);
  }

  /* ---------- Délégation globale ---------- */
  document.addEventListener('click', e => {
    if (e.target.closest('[data-ouvrir-panier]')) { suivre('ouverture-panier'); rendrePanier(); return ouvrirDialog(panierDlg); }
  });

  /* En-tête : fond ardoise plein dès qu'on quitte le haut de page */
  const entete = $('#entete');
  function surDefilement() { entete.classList.toggle('plein', window.scrollY > 10 || !!rubrique); }
  window.addEventListener('scroll', surDefilement, { passive: true });

  /* ---------- Démarrage ---------- */
  rendreRayons();
  rendreHoraires();
  majStatut();
  majCompteurs();
  rendrePanier();
  rendreReprise();
  /* Suivi des contacts : appel, itinéraire, livraison */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.href.startsWith('tel:')) suivre('appel');
    else if (a.href.includes('ubereats.com')) suivre('uber-eats');
    else if (a.href.includes('google.com/maps')) suivre(a.dataset.suivi || 'itineraire');
  });
  suivreAdresse(true);
  surDefilement();
  /* Les grands décors de la carte arrivent après la photo du haut, ou dès qu'on fait défiler */
  const poserDecors = () => document.documentElement.classList.add('decors');
  if (document.readyState === 'complete') poserDecors();
  else ['load', 'scroll'].forEach(e => window.addEventListener(e, poserDecors, { once: true, passive: true }));
  /* Chaque minute, et au retour sur la page (après WhatsApp par exemple) : ouvert ou fermé, jour, heures de retrait */
  let jourAffiche = maintenantParis().jour;
  const rafraichir = () => {
    majStatut();
    const { jour } = maintenantParis();
    if (jour !== jourAffiche) { jourAffiche = jour; rendreHoraires(); }
    const liste = $('#c-retrait', panierDlg);
    if (liste && document.activeElement !== liste && (auPlusTot(liste.value) || retraitPossible(liste.value, creneauxRetrait()))) majRetrait();
  };
  setInterval(rafraichir, 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) rafraichir(); });

  calerHistorique();

  /* Pour les tests */
  window.__grill = { statut, creneauxRetrait, messageWhatsApp, panier: () => panier };
})();

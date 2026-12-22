/* =====================================================================
   JUMEAUX FACTORY · Moteur du site
   La carte par rayons, le choix d'un plat (une question par écran, en images),
   la commande (les plats, l'heure, le prénom, l'envoi par WhatsApp), les horaires.
   Règle suivie partout : le bouton jaune mène toujours à la suite.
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
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const icone = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const lire = (cle, defaut) => { try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } };
  const suivre = nom => { if (window.mesure) window.mesure(nom); };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };

  /* Plats détourés (fond transparent) : assets/img/cut/<cle>-420.webp et -840.webp */
  const DETOUR = {};
  const detourDe = cle => DETOUR[cle] || cle;
  const detourPlat = p => detourDe(p.photo || catParId[p.cat].photo);
  /* Dimensions (version 420 px) de chaque plat détouré, pour réserver la place avant le chargement */
  const DIMS = {"assiette":[420,171],"boisson":[352,420],"pide":[420,420],"sans-photo":[420,419]};
  /* Photos propres à chaque plat (assets/img/plats/<id>-420.webp…) : utilisées en priorité */
  const PLATS = {"americain":[420,265],"assiette-classique":[420,301],"assiette-mixte":[420,270],"base-chantilly":[420,315],"big-burger":[420,348],"boursin":[420,220],"bowl-ble":[420,368],"bubble-tea":[211,420],"bucket-kebab":[368,420],"cheese":[420,306],"chicken-curry":[420,218],"coca":[229,420],"cordon-bleu":[420,218],"double-big-burger":[420,386],"double-big-plus":[379,420],"double-cheese":[420,350],"double-croc":[420,253],"forma":[420,230],"jalapenos":[420,275],"kebab":[420,223],"kefta":[420,219],"mixte":[420,232],"nuggets":[420,288],"paprika":[420,202],"pizza-turque":[420,270],"salade-cesar":[420,310],"salade-nicoise":[420,299],"shempa":[420,223],"soupe-lentilles":[420,323],"soupe-poulet":[420,360],"tacos-l":[420,213],"tacos-xl":[420,263],"tarte-daim":[420,313],"tenders":[420,244],"tiramisu":[420,360],"touareg":[420,275],"zinger-burger":[420,268],"zinger-rolo":[420,230]};
  function detour(cle, { alt = '', lazy = true, cls = '', sizes = '(min-width: 768px) 240px, 45vw' } = {}) {
    const c = detourDe(cle);
    const plat = c.startsWith('p:') ? c.slice(2) : null;
    const base = plat ? `assets/img/plats/${plat}` : `assets/img/cut/${c}`;
    const [w, h] = (plat ? PLATS[plat] : DIMS[c]) || [420, 420];
    return `<img class="${cls}" src="${base}-420.webp" srcset="${base}-160.webp 160w, ${base}-420.webp 420w, ${base}-600.webp 600w, ${base}-840.webp 840w" sizes="${sizes}" width="${w}" height="${h}" alt="${echap(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`;
  }

  const BADGES = { n1: ['badge-n1', 'N°1 des ventes'], populaire: ['badge-populaire', 'Populaire'], maison: ['badge-maison', 'Signature'], vege: ['badge-vege', 'Végétarien'] };
  const badges = p => (R.badges ? (p.tags || []).map(t => BADGES[t] ? `<span class="badge">${BADGES[t][1]}</span>` : '').join('') : '');

  /* ---------- Horaires (heure de Paris) ---------- */
  function maintenantParis() {
    const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    return { date: d, jour: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
  }
  const enMinutes = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const enHeure = min => { if (min === 1440) return 'minuit'; const h = Math.floor(min / 60) % 24, m = min % 60; return `${h}h${String(m).padStart(2, '0')}`; };
  const heureCourte = min => enHeure(min).replace('h00', 'h');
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
    if (s.ouvert) return `Ouvert jusqu’à ${heureCourte(s.fermeA)}`;
    if (s.ouvreA == null) return 'Fermé';
    const quand = s.jourOffset === 0 ? '' : s.jourOffset === 1 ? 'demain ' : JOURS[s.jour].toLowerCase() + ' ';
    return `Fermé, ouvre ${quand}à ${heureCourte(s.ouvreA)}`;
  }
  function majStatut() {
    const s = statut();
    $$('[data-statut]').forEach(el => { el.textContent = texteStatut(s); el.classList.toggle('ouvert', s.ouvert); el.classList.toggle('ferme', !s.ouvert); });
    const delai = R.delaiPreparation || 20;
    $$('[data-delai]').forEach(el => { el.textContent = s.ouvert && statutPermetImmediat(s, delai) ? `Prêt en ${delai} min environ` : 'Commandez pour plus tard'; });
    return s;
  }

  const statutPermetImmediat = (s, delai) => s.ouvert && maintenantParis().minutes + delai <= s.fermeA;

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
    const resultat = liste.slice(0, 40);
    resultat.differe = !immediat;
    return resultat;
  }

  /* ---------- Choix d'un plat (viandes, sauces, suppléments…) ---------- */
  // Plat sans option à choisir : il part directement au panier
  const ajoutDirect = p => !p.menu && !(p.choix && p.choix.length);
  /* « Base + chantilly » s'affiche « Dessert à composer », puis « Crêpe + chantilly » une fois la base choisie */
  const nomAffiche = (p, choix) => (choix && choix.base ? `${choix.base[0]} + chantilly` : p.affiche || p.nom);
  const nomChoix = v => (typeof v === 'string' ? v : v.nom);
  const prixUnite = (g, nom) => {
    const it = (g.liste || []).find(v => nomChoix(v) === nom);
    return (it && typeof it === 'object' && it.prix) || g.prix || 0;
  };
  const prixChoix = (p, choix) => arrondi(Object.entries(choix || {}).reduce((t, [id, vals]) => {
    const g = CHOIX[id];
    return g ? t + vals.reduce((s, v) => s + prixUnite(g, v), 0) : t;
  }, 0));
  const minuscule = t => t.charAt(0).toLowerCase() + t.slice(1);

  /* L'image d'un choix : photo, dessin, photo d'un plat, ou objet blanc colorié (canette, sauce, glace…) */
  function vue(v) {
    if (!v) return '';
    const src = f => `assets/img/choix/${f}`;
    if (Array.isArray(v)) {
      const masque = `url(${src(v[0])}-masque.webp)`;
      return `<span class="vue"><img src="${src(v[0])}.webp" alt="" loading="lazy" decoding="async"><i style="-webkit-mask-image:${masque};mask-image:${masque};background:${echap(v[1])}"></i></span>`;
    }
    if (v === 'non') return `<span class="vue vue-non">${icone('fermer')}</span>`;
    if (v.startsWith('p:')) return `<span class="vue">${detour(v, { sizes: '160px' })}</span>`;
    return `<span class="vue"><img src="${src(v.includes('.') ? v : v + '.webp')}" alt="" loading="lazy" decoding="async"></span>`;
  }
  /* La photo du plat ; pour le dessert à composer, le dessin de la base dès qu'elle est choisie */
  const imagePlat = (p, choix, opts) => {
    const base = choix && choix.base && CHOIX.base.vues[choix.base[0]];
    return base ? `<img src="assets/img/choix/${base}" alt="" width="160" height="120">` : detour(detourPlat(p), { alt: '', ...opts });
  };
  /* Pas de « ? » tout seul à la ligne */
  const phrase = t => echap(t).replace(/ ([?!:])/g, '\u00a0$1');
  const tuile = ({ type, name, valeur, nom, image, prix = '' }) =>
    `<label class="tuile"><input type="${type}" name="${name}" value="${echap(valeur)}">${vue(image)}<b>${echap(nom)}</b>${prix ? `<small class="prix">${prix}</small>` : ''}<span class="coche">${icone('check')}</span></label>`;

  /* Une question = un écran */
  function question(id) {
    const g = CHOIX[id];
    if (!g) return '';
    const n = g.nombre || 1, vues = g.vues || {}, name = 'ch-' + id;
    const ouiNon = !!g.facultatif && g.liste.length === 1;
    const type = ouiNon || (!g.facultatif && n === 1) ? 'radio' : 'checkbox';
    const plus = px => (px ? `+ ${euros(px)}` : '');
    const aide = g.aide || (n > 1 ? `Touchez ${n} ${minuscule(g.etiquette || 'choix')}.` : g.facultatif && g.prix ? `${plus(g.prix)} chacun.` : '');
    const seul = g.liste[0];
    const tuiles = ouiNon
      ? [tuile({ type, name, valeur: '', nom: 'Non merci', image: 'non' }), tuile({ type, name, valeur: nomChoix(seul), nom: 'Oui', image: vues[nomChoix(seul)], prix: plus(prixUnite(g, nomChoix(seul))) })]
      : g.liste.map(v => tuile({ type, name, valeur: nomChoix(v), nom: nomChoix(v), image: vues[nomChoix(v)], prix: typeof v === 'object' ? plus(v.prix) : '' }));
    if (g.autre) tuiles.push(tuile({ type, name, valeur: 'Autre', nom: 'Autre', image: vues.Autre }));
    return `<fieldset class="etape" data-etape="${id}" data-groupe="${id}" data-nombre="${g.facultatif ? 0 : n}"${ouiNon ? ' data-oui-non' : ''} hidden>
      <legend tabindex="-1">${phrase(g.question || g.titre)}</legend>
      ${aide ? `<p class="etape-aide">${echap(aide)}</p>` : ''}
      <div class="tuiles${ouiNon || g.liste.length === 2 ? ' tuiles-2' : ''}">${tuiles.join('')}</div>
      ${g.autre ? `<input class="saisie saisie-autre" name="${name}-autre" aria-label="${echap(g.titre)} : laquelle ?" placeholder="${echap(g.autre)}" maxlength="40" autocomplete="off" hidden>` : ''}
    </fieldset>`;
  }

  /* Ce que le client a choisi */
  function lireChoix(form, p) {
    const autre = id => ((form.querySelector(`[name="ch-${id}-autre"]`) || {}).value || '').trim();
    return Object.fromEntries((p.choix || []).map(id =>
      [id, $$(`input[name="ch-${id}"]:checked`, form).map(c => (c.value === 'Autre' && autre(id) ? autre(id) : c.value)).filter(Boolean)]
    ).filter(([, v]) => v.length));
  }
  const allerA = (el, block = 'center') => el.scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block });

  /* ---------- La carte : rayons à gauche, plats au milieu ---------- */
  let recherche = '';
  function rendreRayons() {
    /* La vitrine : tous les rayons en images, d'un seul coup d'œil */
    $('[data-vitrine]').insertAdjacentHTML('afterbegin', T.categories.map(c =>
      `<a class="rayon-tuile fond-${c.fond || 'ardoise'}" href="#rayon-${c.id}">${detour(c.photo, { alt: '', sizes: '(min-width: 700px) 180px, 110px' })}<span>${echap(c.nom)}</span></a>`).join(''));
    $('[data-rail]').innerHTML = T.categories.map(c =>
      `<a href="#rayon-${c.id}" data-rayon="${c.id}">${detour(c.photo, { alt: '', sizes: '56px' })}<span>${echap(c.nom)}</span></a>`).join('');
  }

  function lignePlat(p) {
    const prix = euros(prixDe(p));
    return `<article class="plat">
      <div class="plat-texte">
        <h4><button class="plat-nom" type="button" data-plat="${p.id}">${echap(nomAffiche(p))}</button></h4>
        ${badges(p)}
        <p>${echap(p.desc || catParId[p.cat].accroche)}</p>
        ${p.menu ? `<p class="plat-menu">En menu : <span class="prix">${euros(prixDe(p, 'menu'))}</span></p>` : ''}
        <p class="deja script" data-deja="${p.id}" hidden></p>
      </div>
      <div class="plat-photo">${detour(detourPlat(p), { alt: '', sizes: '(min-width: 1024px) 150px, 112px' })}</div>
      <div class="plat-bas"><span class="etiquette-prix prix">${prix}</span><div class="plat-action"${ajoutDirect(p) ? ` data-action="${p.id}"` : ''}>${ajoutDirect(p) ? boutonDirect(p, 0) : `<button class="choisir" type="button" data-plat="${p.id}" aria-label="Choisir : ${echap(nomAffiche(p))}, ${prix}">Choisir</button>`}</div></div>
    </article>`;
  }
  /* Plat sans question : « Ajouter », puis le compteur prend sa place */
  const boutonDirect = (p, n) => (n
    ? `<div class="quantite" role="group" aria-label="Quantité de ${echap(p.nom)}"><button type="button" data-direct="${p.id}" data-delta="-1" aria-label="Retirer un ${echap(p.nom)}">−</button><output>${n}</output><button type="button" data-direct="${p.id}" data-delta="1" aria-label="Ajouter un ${echap(p.nom)}">+</button></div>`
    : `<button class="choisir" type="button" data-ajout-direct="${p.id}" aria-label="Ajouter : ${echap(p.nom)}, ${euros(prixDe(p))}">Ajouter</button>`);

  function rendreCarte() {
    const zone = $('[data-carte]');
    if (recherche) {
      const liste = T.produits.filter(p => norm(p.nom + ' ' + (p.affiche || '') + ' ' + p.desc + ' ' + catParId[p.cat].nom).includes(recherche));
      zone.innerHTML = `<div class="resultats" role="status">${liste.length ? `${liste.length} plat${liste.length > 1 ? 's' : ''} pour « ${echap($('[data-recherche]').value.trim())} »` : `Aucun plat pour « ${echap($('[data-recherche]').value.trim())} ». Essayez « poulet » ou « tacos ».`} <button class="lien" type="button" data-effacer-recherche>Revoir toute la carte</button></div>
        <div class="plats">${liste.map(lignePlat).join('')}</div>`;
    } else {
      zone.innerHTML = T.categories.map(c => {
        const plats = T.produits.filter(p => p.cat === c.id);
        return plats.length ? `<section class="rayon" id="rayon-${c.id}" data-section="${c.id}" aria-labelledby="titre-${c.id}">
          <header class="panneau fond-${c.fond || 'ardoise'}"><h3 id="titre-${c.id}"><span class="use">${echap(c.nom)}</span></h3>${c.accroche ? `<p class="script">${echap(c.accroche).replace(/33 cl/g, '33\u00a0cl')}</p>` : ''}${detour(c.photo, { alt: '', sizes: '(min-width: 1024px) 260px, 150px' })}</header>
          <div class="plats">${plats.map(lignePlat).join('')}</div>
        </section>` : '';
      }).join('');
    }
    majDeja();
    majRayonActif(true);
  }

  /* Le rayon qu'on est en train de regarder s'allume dans la colonne de gauche */
  let rayonActif = '';
  function majRayonActif(force) {
    let actif = '';
    if (!recherche) {
      const repere = Math.min(innerHeight * .35, 280);
      actif = T.categories[0].id;
      $$('[data-section]').forEach(s => { if (s.getBoundingClientRect().top <= repere) actif = s.dataset.section; });
    }
    if (actif === rayonActif && !force) return;
    rayonActif = actif;
    const rail = $('[data-rail]');
    $$('[data-rayon]', rail).forEach(a => {
      const oui = a.dataset.rayon === actif;
      if (oui) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (oui && rail.scrollHeight > rail.clientHeight) rail.scrollTo({ top: a.offsetTop - rail.clientHeight / 2 + a.offsetHeight / 2, behavior: mouvementReduit || force ? 'auto' : 'smooth' });
    });
  }

  /* « 2 dans votre commande », écrit à la main sous le plat ; compteur sur les plats sans question */
  let dernierDirect = '';
  function majDeja() {
    const nb = {};
    panier.forEach(l => { nb[l.id] = (nb[l.id] || 0) + l.qte; });
    $$('[data-deja]').forEach(el => { const n = ajoutDirect(parId[el.dataset.deja]) ? 0 : nb[el.dataset.deja] || 0; el.hidden = !n; el.textContent = n ? `${n} dans votre commande` : ''; });
    $$('[data-action]').forEach(el => {
      const n = nb[el.dataset.action] || 0;
      if (Number(el.dataset.n || 0) === n) return;
      const actif = el.contains(document.activeElement) && document.activeElement.dataset.delta;
      el.dataset.n = n;
      el.innerHTML = boutonDirect(parId[el.dataset.action], n);
      if (el.isConnected && dernierDirect === el.dataset.action) ($(`[data-delta="${actif || 1}"]`, el) || $('button', el)).focus({ preventScroll: true });
    });
    dernierDirect = '';
  }

  function effacerRecherche() { recherche = ''; $('[data-recherche]').value = ''; rendreCarte(); }
  function brancherCarte() {
    const champ = $('[data-recherche]');
    let minuteur;
    champ.addEventListener('input', () => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => {
        recherche = norm(champ.value.trim());
        rendreCarte();
        if (recherche && champ.getBoundingClientRect().top > innerHeight * .3) allerA(champ.closest('.recherche'), 'start');
      }, 120);
    });
    /* Un rayon choisi pendant une recherche : on remet d'abord toute la carte, puis le lien y descend */
    document.addEventListener('click', e => { if (recherche && e.target.closest('a[href^="#rayon-"]')) effacerRecherche(); });
    $('[data-carte]').addEventListener('click', e => {
      if (e.target.closest('[data-effacer-recherche]')) { effacerRecherche(); return champ.focus({ preventScroll: true }); }
      const d = e.target.closest('[data-ajout-direct]');
      if (d) {
        const p = parId[d.dataset.ajoutDirect];
        dernierDirect = p.id;
        ajouterAuPanier(p.id, { ...ligneVide });
        return toast(`${p.nom} : ajouté`);
      }
      const q = e.target.closest('[data-direct]');
      if (q) {
        const id = q.dataset.direct, i = panier.findIndex(l => l.id === id);
        dernierDirect = id;
        if (Number(q.dataset.delta) > 0) return ajouterAuPanier(id, { ...ligneVide });
        if (i > -1) { panier[i].qte--; if (panier[i].qte <= 0) panier.splice(i, 1); }
        sauver();
      }
    });
    let raf = 0;
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; majRayonActif(); }); }, { passive: true });
  }

  /* ---------- Dessert à composer : on touche une base, les questions suivent ---------- */
  function rendreDesserts() {
    const zone = $('[data-bases]'), p = parId['base-chantilly'];
    if (!zone || !p) return;
    const g = CHOIX.base;
    zone.innerHTML = g.liste.map(b => `<button class="tuile" type="button" data-base="${echap(b)}">${vue((g.vues || {})[b])}<b>${echap(b)}</b></button>`).join('');
    zone.addEventListener('click', e => { const b = e.target.closest('[data-base]'); if (b) ouvrirFiche(p.id, '', { base: [b.dataset.base] }); });
  }

  /* ---------- Horaires et prix affichés ---------- */
  function rendreHoraires() {
    /* Les jours qui ont les mêmes horaires sont regroupés : « Tous les jours », « Lundi à jeudi »… */
    const texte = j => creneaux(j).map(([a, b]) => `${heureCourte(a)} à ${heureCourte(b)}`).join(' et ') || 'Fermé';
    const groupes = [];
    [1, 2, 3, 4, 5, 6, 0].forEach(j => {
      const g = groupes[groupes.length - 1];
      if (g && g.texte === texte(j)) g.fin = j; else groupes.push({ debut: j, fin: j, texte: texte(j) });
    });
    $('[data-horaires]').innerHTML = groupes.map(g =>
      `<div><dt>${groupes.length === 1 ? 'Tous les jours' : g.debut === g.fin ? JOURS[g.debut] : `${JOURS[g.debut]} à ${JOURS[g.fin].toLowerCase()}`}</dt><dd>${g.texte}</dd></div>`).join('');
    const titres = R.titresRestaurant || [];
    $$('[data-titres]').forEach(el => { el.textContent = titres.join(', '); const bloc = el.closest('.titres'); if (bloc) bloc.hidden = !titres.length; });
  }

  function majPrixAffiches() {
    $$('[data-prix-de]').forEach(el => { const p = parId[el.dataset.prixDe]; if (p) el.textContent = euros(prixDe(p, el.dataset.formulePrix)); });
  }

  /* ---------- Choisir un plat : une question par écran, puis « C'est bien ça ? » ---------- */
  const fiche = $('#fiche');
  const ficheForm = $('[data-fiche-form]');
  let ficheProduit = null;
  let etape = 0;            // la question affichée
  let depuisFin = false;    // vrai quand on revient changer un choix depuis le dernier écran
  let auDoigt = false;      // au doigt ou à la souris, un choix terminé amène tout seul à la suite ; au clavier, non

  function ouvrirFiche(id, formule, dejaChoisi) {
    const p = parId[id]; if (!p) return;
    ficheProduit = p;
    const sucre = p.cat === 'desserts' || p.cat === 'boissons'; // pas de « sans oignons » pour un dessert ou une boisson
    const photo = p.photo || catParId[p.cat].photo;
    const prixFormule = f => euros(prixDe(p, f));
    ficheForm.innerHTML = `
      <div class="fiche-tete fond-${p.rose ? 'rose' : catParId[p.cat].fond || 'ardoise'}">
        <div class="fiche-photo" data-fiche-photo></div>
        <div class="fiche-nom">
          <h2 id="fiche-titre"><span class="use" data-fiche-nom></span></h2>
          ${badges(p)}
          ${p.desc ? `<p class="fiche-desc" data-fiche-desc>${echap(p.desc)}</p>` : ''}
          <p class="prix" data-fiche-prix></p>
        </div>
        <button class="fermer" type="button" data-fermer-fiche aria-label="Fermer">${icone('fermer')}</button>
      </div>
      <div class="avance" data-avance aria-hidden="true"></div>
      <div class="fiche-corps" data-fiche-corps>
        ${p.menu ? `<fieldset class="etape" data-etape="formule" data-nombre="1" hidden>
          <legend tabindex="-1">Seul ou en menu ?</legend>
          <div class="tuiles tuiles-2">${tuile({ type: 'radio', name: 'formule', valeur: 'seul', nom: F.seul, image: photo, prix: prixFormule('seul') })}${tuile({ type: 'radio', name: 'formule', valeur: 'menu', nom: F.menu, image: photo, prix: prixFormule('menu') })}</div>
        </fieldset>` : ''}
        ${(p.choix || []).map(question).join('')}
        <section class="etape" data-etape="fin" aria-labelledby="fin-titre" hidden>
          <h3 id="fin-titre" tabindex="-1">C’est bien ça ?</h3>
          <ul class="bilan" data-bilan></ul>
          <div class="combien"><b id="combien">Combien ?</b>
            <div class="quantite" role="group" aria-labelledby="combien">
              <button type="button" data-qte="-1" aria-label="Retirer un">−</button>
              <output name="qte" aria-live="polite">1</output>
              <button type="button" data-qte="1" aria-label="Ajouter un">+</button>
            </div>
          </div>
          <button class="lien" type="button" data-deplier="note">Ajouter une précision${sucre ? '' : ' (sans oignons…)'}</button>
          <div class="champ" data-pli="note" hidden><label for="f-note">Votre précision</label><textarea class="saisie" id="f-note" name="note" rows="2" maxlength="160"></textarea></div>
        </section>
      </div>
      <div class="fiche-pied">
        <button class="btn btn-retour" type="button" data-reculer>${icone('gauche')}Retour</button>
        <p class="attente" data-attente aria-live="polite"></p>
        <button class="btn btn-jaune" type="submit" data-suite><span data-suite-texte></span><span class="prix" data-suite-prix></span></button>
      </div>`;
    if (p.menu && formule) $(`input[name="formule"][value="${formule}"]`, ficheForm).checked = true;
    Object.entries(dejaChoisi || {}).forEach(([groupe, vals]) => vals.forEach(v => {
      const c = $$(`input[name="ch-${groupe}"]`, ficheForm).find(x => x.value === v);
      if (c) c.checked = true;
    }));
    depuisFin = false;
    const l = etapes(), debut = l.findIndex(e => !repondu(e) || (!coches(e).length && e.dataset.etape !== 'fin'));
    montrerEtape(debut < 0 ? 0 : debut, false);
    ouvrirDialog(fiche);
    titreEtape().focus({ preventScroll: true });
  }

  const coches = e => $$('.tuiles input:checked', e);
  const milkshake = () => !!$('input[name="ch-base"][value="Milkshake"]:checked', ficheForm);
  /* La carte dit : glace « sauf milkshake ». La question ne se pose donc pas */
  const etapes = () => $$('[data-etape]', ficheForm).filter(e => !(e.dataset.etape === 'glace' && milkshake()));
  const repondu = e => {
    if (e.dataset.etape === 'fin') return true;
    if (e.hasAttribute('data-oui-non')) return coches(e).length > 0;
    const n = Number(e.dataset.nombre);
    return !n || coches(e).length === n;
  };
  const etapeCourante = () => etapes()[etape];
  const titreEtape = () => $('legend, h3', etapeCourante());

  function montrerEtape(i, focus = true) {
    const l = etapes();
    etape = Math.max(0, Math.min(i, l.length - 1));
    const e = l[etape];
    $$('[data-etape]', ficheForm).forEach(x => { x.hidden = x !== e; });
    if (e.dataset.etape === 'fin') { depuisFin = false; rendreBilan(); }
    majFiche();
    const corps = $('[data-fiche-corps]', ficheForm);
    corps.scrollTop = 0;
    /* Un double appui ne doit pas répondre à la question suivante */
    corps.classList.add('pause');
    setTimeout(() => corps.classList.remove('pause'), 250);
    if (focus) titreEtape().focus({ preventScroll: true });
    /* Les images de la question suivante se chargent pendant qu'on lit celle-ci */
    if (l[etape + 1]) $$('img', l[etape + 1]).forEach(img => { img.loading = 'eager'; });
  }
  const avancer = () => montrerEtape(depuisFin ? etapes().length - 1 : etape + 1);

  /* Dernier écran : ce qui a été choisi, avec « Changer » */
  function rendreBilan() {
    const o = lireFiche(), p = ficheProduit;
    const lignes = [];
    if (p.menu) lignes.push(['formule', 'Formule', o.formule === 'menu' ? F.menu : F.seul, '']);
    etapes().forEach(e => {
      const g = CHOIX[e.dataset.groupe];
      if (!g) return;
      const vals = o.choix[e.dataset.groupe];
      const prem = coches(e)[0];
      lignes.push([e.dataset.etape, g.etiquette || g.titre, vals ? vals.join(', ') : 'Sans', vals ? vue((g.vues || {})[prem.value]) : '']);
    });
    $('[data-bilan]', ficheForm).innerHTML = lignes.map(([id, nom, val, img]) =>
      `<li>${img || '<span class="vue"></span>'}<span><small>${echap(nom)}</small><b>${echap(val)}</b></span><button class="lien" type="button" data-changer="${id}" aria-label="Changer : ${echap(nom)}">Changer</button></li>`).join('');
  }

  function lireFiche() {
    const f = ficheForm;
    return {
      formule: (f.querySelector('input[name="formule"]:checked') || {}).value || 'seul',
      boisson: '', base: '', viandes: '', note: f.note.value.trim(),
      choix: lireChoix(f, ficheProduit),
      qte: Number($('output[name="qte"]', f).textContent) || 1,
    };
  }

  function majFiche() {
    if (milkshake()) $$('input[name="ch-glace"]', ficheForm).forEach(c => { c.checked = false; });
    const e = etapeCourante(), l = etapes(), fin = e.dataset.etape === 'fin';
    const autre = $('.saisie-autre', e);
    if (autre) autre.hidden = !$('input[value="Autre"]', e).checked;
    const o = lireFiche();
    const unite = arrondi(prixDe(ficheProduit, o.formule) + prixChoix(ficheProduit, o.choix));
    $('[data-fiche-nom]', ficheForm).textContent = nomAffiche(ficheProduit, o.choix);
    $('[data-fiche-prix]', ficheForm).textContent = euros(unite);
    const base = (o.choix.base || [''])[0], photo = $('[data-fiche-photo]', ficheForm);
    if (photo.dataset.base !== base) {
      photo.dataset.base = base;
      photo.innerHTML = imagePlat(ficheProduit, o.choix, { lazy: false, sizes: '(min-width: 1024px) 330px, 90px' });
      if (base) $('[data-fiche-desc]', ficheForm).hidden = true;
    }
    $('[data-avance]', ficheForm).innerHTML = l.map((x, i) => `<i${i <= etape ? ' class="fait"' : ''}></i>`).join('');
    /* En bas : soit ce qu'il reste à faire, soit le bouton jaune */
    const pret = repondu(e), n = Number(e.dataset.nombre), nb = coches(e).length;
    const attente = $('[data-attente]', ficheForm);
    $('[data-suite]', ficheForm).hidden = !pret;
    attente.hidden = pret;
    attente.textContent = pret ? '' : e.hasAttribute('data-oui-non') ? 'Touchez oui ou non' : n > 1 ? `Encore ${n - nb} à choisir` : 'Touchez votre choix';
    $('[data-suite-texte]', ficheForm).textContent = fin ? 'Ajouter' : !n && !nb ? 'Non merci' : 'Continuer';
    $('[data-suite-prix]', ficheForm).textContent = fin ? euros(arrondi(unite * o.qte)) : '';
    $('[data-qte="-1"]', ficheForm).disabled = o.qte <= 1;
  }

  ficheForm.addEventListener('pointerdown', () => { auDoigt = true; });
  ficheForm.addEventListener('keydown', () => { auDoigt = false; });
  ficheForm.addEventListener('change', e => {
    const fs = e.target.closest('fieldset[data-etape]');
    if (!fs) return;
    /* « 2 viandes » : en toucher une troisième remplace la première */
    const n = Number(fs.dataset.nombre);
    if (n > 1) {
      const ordre = (fs.ordre || []).filter(c => c.checked && c !== e.target);
      if (e.target.checked) ordre.push(e.target);
      while (ordre.length > n) ordre.shift().checked = false;
      fs.ordre = ordre;
    }
    majFiche();
    if (e.target.value === 'Autre' && e.target.checked) $('.saisie-autre', fs).focus();
  });
  ficheForm.addEventListener('click', e => {
    /* Un choix terminé amène à la question suivante */
    if (e.target.matches('.tuiles input') && auDoigt) {
      const fs = e.target.closest('[data-etape]');
      setTimeout(() => {
        if (!fiche.open || fs !== etapeCourante() || !repondu(fs)) return;
        if (e.target.type === 'checkbox' && !(Number(fs.dataset.nombre) > 1)) return;   // plusieurs suppléments possibles : on attend « Continuer »
        if (e.target.value === 'Autre') return;
        avancer();
      }, mouvementReduit ? 120 : 280);
      return;
    }
    const q = e.target.closest('[data-qte]');
    if (q) {
      const out = $('output[name="qte"]', ficheForm);
      out.textContent = Math.min(20, Math.max(1, Number(out.textContent) + Number(q.dataset.qte)));
      return majFiche();
    }
    const c = e.target.closest('[data-changer]');
    if (c) { montrerEtape(etapes().findIndex(x => x.dataset.etape === c.dataset.changer)); depuisFin = true; return; }
    if (e.target.closest('[data-reculer]')) return etape ? montrerEtape(depuisFin ? etapes().length - 1 : etape - 1) : fermerDialog(fiche);
    if (e.target.closest('[data-fermer-fiche]')) fermerDialog(fiche);
  });
  /* « Ajouter une précision », « Ajouter un mot » : le champ n'apparaît que si on le demande */
  function deplier(e, dans) {
    const b = e.target.closest('[data-deplier]');
    if (!b) return false;
    const pli = $(`[data-pli="${b.dataset.deplier}"]`, dans);
    b.hidden = true; pli.hidden = false;
    $('input, textarea', pli).focus();
    return true;
  }
  ficheForm.addEventListener('click', e => { deplier(e, ficheForm); });

  /* Affiche ou efface l'erreur d'un champ ; renvoie true si le champ est valide */
  function verifierChamp(champ, valide) {
    const msg = document.getElementById(champ.getAttribute('aria-describedby'));
    if (valide) champ.removeAttribute('aria-invalid'); else champ.setAttribute('aria-invalid', 'true');
    if (msg) msg.hidden = valide;
    return valide;
  }

  ficheForm.addEventListener('submit', e => {
    e.preventDefault();
    if (etapeCourante().dataset.etape !== 'fin') { if (repondu(etapeCourante())) avancer(); return; }
    const o = lireFiche();
    ajouterAuPanier(ficheProduit.id, o);
    fermerDialog(fiche);
    toast(`${o.qte > 1 ? o.qte + ' × ' : ''}${nomAffiche(ficheProduit, o.choix)} : ajouté`);
  });

  /* ---------- Fenêtres ---------- */
  let dernierFocus = null;
  function ouvrirDialog(d) {
    dernierFocus = document.activeElement;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.body.classList.add('verrou');
  }
  function fermerDialog(d) {
    if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open');
  }
  const panierDlg = $('#panier');
  [fiche, panierDlg].forEach(d => {
    d.addEventListener('close', () => {
      if (!fiche.open && !panierDlg.open) document.body.classList.remove('verrou');
      if (dernierFocus && document.contains(dernierFocus)) dernierFocus.focus({ preventScroll: true });
    });
    d.addEventListener('click', e => { if (e.target === d) fermerDialog(d); });
  });

  /* ---------- Panier ---------- */
  let panier = lire(CLE_PANIER, []).filter(l => parId[l.id]);
  let commandeEnvoyee = false;
  let dernierRecap = { retrait: '', texte: '' };
  let panierOuvertA = Date.now();
  let ecran = 'liste';      // la commande se passe en trois écrans : liste, heure, prenom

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

  function sauver() { ecrire(CLE_PANIER, panier); majCompteurs(); rendrePanier(); rendreTicket(); rendreReprise(); }

  function majCompteurs() {
    const n = nbArticles();
    $$('[data-compteur]').forEach(el => {
      if (el.textContent !== String(n)) { el.classList.remove('saut'); void el.offsetWidth; el.classList.add('saut'); }
      el.textContent = n;
      el.classList.toggle('zero', n === 0);
    });
    majDeja();
    $$('[data-total-nav]').forEach(el => { el.textContent = n > 0 ? euros(totalPanier()) : ''; });
    document.body.classList.toggle('panier-plein', n > 0);
  }

  function detailLigne(l) {
    const d = [];
    const p = parId[l.id];
    if (l.formule === 'menu') d.push(`${F.menu}${l.boisson ? ' · ' + l.boisson : ''}`);
    else if (p.menu) d.push(F.seul);
    (p.choix || []).forEach(id => {
      const g = CHOIX[id], vals = (l.choix || {})[id];
      if (g && vals && vals.length) d.push(`${g.etiquette || g.titre} : ${vals.join(', ')}`);
    });
    if (l.base) d.push('Base : ' + l.base);
    if (l.viandes) d.push('Viande : ' + l.viandes);
    if (l.note) d.push('« ' + l.note + ' »');
    return d;
  }

  const brouillon = lire('grillhouse.client.v1', { nom: '', retrait: '', remarque: '' });

  function lignePanier(l, i) {
    const p = parId[l.id];
    const nom = echap(nomAffiche(p, l.choix));
    return `<li class="ligne">
      <div class="ligne-photo">${imagePlat(p, l.choix, { sizes: '72px' })}</div>
      <div class="ligne-texte"><div class="ligne-nom">${nom}</div>${detailLigne(l).map(t => `<div class="ligne-detail">${echap(t)}</div>`).join('')}</div>
      <div class="ligne-prix prix">${euros(prixLigne(l))}</div>
      <div class="quantite" role="group" aria-label="Quantité : ${nom}">
        <button type="button" data-ligne-qte="${i}" data-delta="-1" aria-label="${l.qte > 1 ? 'Retirer un' : 'Supprimer'} ${nom}">${l.qte > 1 ? '−' : icone('corbeille')}</button>
        <output>${l.qte}</output>
        <button type="button" data-ligne-qte="${i}" data-delta="1" aria-label="Ajouter un ${nom}">+</button>
      </div>
    </li>`;
  }

  /* Ordinateur : la commande reste visible à droite de la carte */
  function rendreTicket() {
    const t = $('[data-ticket]');
    if (!t) return;
    t.innerHTML = `<h3><span class="use">Ma commande</span></h3>${panier.length ? `
      <ul class="lignes">${panier.map(lignePanier).join('')}</ul>
      <div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>
      <button class="btn btn-jaune btn-plein" type="button" data-ouvrir-panier="${apercu ? 'liste' : 'heure'}">Commander</button>`
      : `<p class="script">Elle s’écrit ici, plat après plat.</p>`}`;
  }

  /* L'heure en clair : « le plus vite possible, vers 18h55 » */
  const heureEnClair = r => { const m = /^Dès que possible \((vers [^)]+)\)$/.exec(r); return m ? `le plus vite possible, ${m[1]}` : r.charAt(0).toLowerCase() + r.slice(1); };
  /* Le temps passe : « dès que possible (vers 18h55) » devient « (vers 19h00) » ; un créneau dépassé est à choisir de nouveau */
  function retraitChoisi() {
    const options = creneauxRetrait();
    if (options.includes(brouillon.retrait)) return brouillon.retrait;
    if (/^Dès que possible/.test(brouillon.retrait) && /^Dès que possible/.test(options[0])) return (brouillon.retrait = options[0]);
    return '';
  }

  function rendrePanier() {
    const corps = $('[data-panier-corps]'), pied = $('[data-panier-pied]');
    const rappelTel = R.telephone ? `<a href="tel:${R.telephoneIntl}">${R.telephone}</a>` : '';
    const segments = n => `<div class="avance" aria-hidden="true">${[1, 2, 3].map(i => `<i${i <= n ? ' class="fait"' : ''}></i>`).join('')}</div>`;
    if (!panier.length) ecran = 'liste';

    if (commandeEnvoyee) {
      corps.innerHTML = parWhatsApp ? `<div class="envoye">
        <h3 tabindex="-1">Plus qu’un geste</h3>
        <p>Dans WhatsApp, votre message est déjà écrit. Touchez le rond vert :</p>
        <span class="rond-vert">${icone('envoyer')}</span>
        <p>${rappelTel ? `WhatsApp ne s’est pas ouvert ? Appelez le ${rappelTel}.` : 'WhatsApp ne s’est pas ouvert ? Revenez à votre commande et recommencez.'}</p>
      </div>` : `<div class="envoye">
        <h3 tabindex="-1">Appelez-nous pour la passer</h3>
        <p>Votre commande est prête. Appelez le <b>${R.telephone}</b> et lisez-la : on la prépare pour <b>${echap(dernierRecap.retrait)}</b>.</p>
        <a class="btn btn-jaune btn-plein" href="tel:${R.telephoneIntl}">${icone('tel')}Appeler le ${R.telephone}</a>
        <div class="recap" aria-label="Votre commande">${echap(dernierRecap.texte)}</div>
      </div>`;
      corps.scrollTop = 0;
      pied.innerHTML = `<button class="btn btn-jaune btn-plein" type="button" data-vider>${parWhatsApp ? 'C’est envoyé' : 'C’est commandé'}</button>
        <button class="lien" type="button" data-retour>Revenir à ma commande</button>`;
      return;
    }

    if (!panier.length) {
      corps.innerHTML = `${blocReprise('panier')}<div class="panier-vide"><p class="script">Rien pour l’instant.</p><a class="btn btn-jaune" href="#carte" data-fermer-panier>Choisir un plat</a></div>`;
      pied.innerHTML = R.uberEats ? `<p class="petit-texte">Envie d’être livré ? <a href="${R.uberEats}" target="_blank" rel="noopener">Commandez sur Uber Eats</a></p>`
        : `<p class="petit-texte">${rappelTel ? `Une question ? Appelez le ${rappelTel}` : `À emporter au ${R.adresse}, ${R.ville}`}</p>`;
      return;
    }

    const retour = `<button class="btn btn-retour" type="button" data-ecran="${ecran === 'prenom' ? 'heure' : 'liste'}">${icone('gauche')}Retour</button>`;

    /* 1. Les plats */
    if (ecran === 'liste') {
      corps.innerHTML = `<ul class="lignes">${panier.map(lignePanier).join('')}</ul>${suggestions()}`;
      const total = `<div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>`;
      /* APERÇU : tant que le gérant n'a pas signé, pas de commande en ligne, seulement par téléphone
         (sauf avec ?essai dans l'adresse, pour la démonstration au gérant) */
      pied.innerHTML = apercu ? `${total}
        <p class="apercu-panier">Ce site est un aperçu : la commande en ligne n’est pas encore ouverte. Pour commander, appelez le <b>${R.telephone}</b>.</p>
        <a class="btn btn-jaune btn-plein" href="tel:${R.telephoneIntl}">Commander par téléphone</a>`
        : `${total}
        ${economie() > 0 ? `<p class="petit-texte">Vous économisez <b>${euros(economie())}</b> par rapport à la livraison Uber Eats</p>` : ''}
        <button class="btn btn-jaune btn-plein" type="button" data-ecran="heure">Commander</button>
        <button class="lien" type="button" data-fermer-panier>Ajouter autre chose</button>`;
      return;
    }

    /* 2. L'heure */
    if (ecran === 'heure') {
      const s = statut(), options = creneauxRetrait(), choisi = retraitChoisi();
      const vite = options.differe ? '' : options[0];
      const plusTard = options.filter(o => o !== vite);
      const deplie = !vite || (choisi && choisi !== vite);
      /* « Demain 11h15 » → sous le titre « Demain », le bouton « 11h15 » ; une ligne par heure */
      const jours = {};
      plusTard.forEach(o => { const m = /^(?:(\S+) )?(\d+h\d\d|minuit)$/.exec(o); (jours[m[1] || ''] = jours[m[1] || ''] || []).push([o, m[2]]); });
      const grille = Object.entries(jours).map(([j, l]) => `${j ? `<h4>${j}</h4>` : ''}<div class="heures">${l.map(([o, h]) => `<label class="heure"${/h(15|30|45)$/.test(h) && l[0][1] === h ? ` style="grid-column-start:${Number(h.slice(-2)) / 15 + 1}"` : ''}><input type="radio" name="retrait" value="${echap(o)}"${o === choisi ? ' checked' : ''}><b>${h}</b></label>`).join('')}</div>`).join('');
      corps.innerHTML = `${segments(2)}<div class="etape" data-heures>
        <h3 tabindex="-1">Vous venez quand ?</h3>
        ${options.differe ? `<p class="alerte">${s.ouvert ? 'Il est trop tard pour un retrait ce soir.' : 'Nous sommes fermés pour le moment.'} On prépare votre commande pour l’heure choisie.</p>` : ''}
        ${vite ? `<div class="tuiles tuiles-1"><label class="tuile"><input type="radio" name="retrait" value="${echap(vite)}"${vite === choisi ? ' checked' : ''}><b>Le plus vite possible</b><small>${echap((/\((.+)\)/.exec(vite) || [])[1] || '')}</small><span class="coche">${icone('check')}</span></label>
        <button class="tuile" type="button" data-deplier="heures"${deplie ? ' hidden' : ''}><b>Plus tard</b><small>je choisis l’heure</small></button></div>` : ''}
        <div class="plus-tard" data-pli="heures"${deplie ? '' : ' hidden'}>${grille}</div>
      </div>`;
      pied.innerHTML = `<div class="deux">${retour}${choisi ? `<button class="btn btn-jaune" type="button" data-ecran="prenom">Continuer</button>` : `<p class="attente">Touchez une heure</p>`}</div>`;
      return;
    }

    /* 3. Le prénom, puis l'envoi */
    corps.innerHTML = `${segments(3)}<form class="etape commande" data-commande novalidate>
        <h3 tabindex="-1"><label for="c-nom">Votre prénom ?</label></h3>
        <p class="etape-aide">Pour vous appeler au comptoir.</p>
        <input class="saisie saisie-grande" id="c-nom" name="nom" autocomplete="given-name" enterkeyhint="done" required minlength="2" maxlength="40" value="${echap(brouillon.nom)}" aria-describedby="err-nom"><p class="erreur" id="err-nom" hidden>Écrivez votre prénom (2 lettres minimum).</p>
        <div class="piege" aria-hidden="true"><label for="c-site">Ne pas remplir</label><input id="c-site" name="site" tabindex="-1" autocomplete="off"></div>
        <dl class="rappel"><div><dt>Retrait</dt><dd>${echap(heureEnClair(retraitChoisi()))}</dd></div><div><dt>À payer au comptoir</dt><dd class="prix">${euros(totalPanier())}</dd></div></dl>
        <button class="lien" type="button" data-deplier="remarque"${brouillon.remarque ? ' hidden' : ''}>Ajouter un mot pour la cuisine</button>
        <div class="champ" data-pli="remarque"${brouillon.remarque ? '' : ' hidden'}><label for="c-remarque">Un mot pour la cuisine</label><input class="saisie" id="c-remarque" name="remarque" maxlength="140" value="${echap(brouillon.remarque)}" placeholder="Ex. couverts, sauces à part"></div>
        <p class="erreur" id="err-envoi" role="alert" hidden></p>
      </form>`;
    pied.innerHTML = `<div class="deux">${retour}${parWhatsApp ? `<button class="btn btn-whatsapp" type="button" data-envoyer>${icone('whatsapp')}Envoyer</button>` : `<button class="btn btn-jaune" type="button" data-envoyer>Commander par téléphone</button>`}</div>
      <p class="petit-texte">${parWhatsApp ? `WhatsApp s’ouvre, votre commande est déjà écrite.${rappelTel ? ` Pas WhatsApp ? Appelez le ${rappelTel}` : ''}` : `Votre commande s’affiche, prête à lire : vous appelez le ${R.telephone}.`}</p>`;
  }

  function allerEcran(e) {
    ecran = e === 'prenom' && !retraitChoisi() ? 'heure' : e;
    rendrePanier();
    $('[data-panier-corps]').scrollTop = 0;
    const nom = $('#c-nom');
    (ecran === 'prenom' && !nom.value ? nom : $('[data-panier-corps] h3') || $('#panier-titre')).focus({ preventScroll: true });
  }
  function ouvrirPanier(e) {
    panierOuvertA = Date.now();
    ecran = panier.length && e ? e : 'liste';
    rendrePanier();
    ouvrirDialog(panierDlg);
    $('[data-panier-corps]').scrollTop = 0;
  }

  /* Suggestions selon ce qu'il manque à la commande : boisson, dessert, accompagnement */
  const SUGGESTIONS = { boisson: ['boisson-33', 'bubble-tea'], dessert: ['tiramisu', 'tarte-daim'], accompagnement: [] };
  function suggestions() {
    const dans = new Set(panier.map(l => l.id));
    const rayons = new Set(panier.map(l => parId[l.id].cat));
    const boissonPrise = panier.some(l => l.formule === 'menu' || Object.keys(l.choix || {}).some(k => /boisson/i.test(k)));
    const manque = {
      boisson: !rayons.has('boissons') && !boissonPrise,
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
        ${detour(detourPlat(p), { alt: '', sizes: '56px' })}<span>${echap(p.nom)}</span><b class="prix">+ ${euros(prixDe(p))}</b></button>`;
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
      <div><b class="script">Comme la dernière fois ?</b><span>${echap(resume)} · <span class="prix">${euros(total)}</span></span></div>
      <button class="btn btn-noir" type="button" data-recommander>Recommander</button>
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
    ouvrirPanier();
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
      `Prénom : ${f.nom}`,
      f.remarque ? `Remarque : ${f.remarque}` : '',
      '',
      'Paiement au comptoir. Merci !',
    ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n').replace(/\n{3,}/g, '\n\n');
  }

  /* Quantités et suggestions : mêmes gestes dans le panier et dans le ticket */
  function gererLignes(e) {
    const q = e.target.closest('[data-ligne-qte]');
    if (q) {
      const i = Number(q.dataset.ligneQte), l = panier[i];
      l.qte += Number(q.dataset.delta);
      if (l.qte <= 0) panier.splice(i, 1);
      const zone = e.currentTarget;
      sauver();
      const b = $(`[data-ligne-qte="${i}"][data-delta="${q.dataset.delta}"]`, zone) || $('.btn-jaune', zone);
      if (b) b.focus({ preventScroll: true });
      return true;
    }
    const sug = e.target.closest('[data-suggestion]');
    if (sug) {
      const p = parId[sug.dataset.suggestion];
      if (!ajoutDirect(p)) ouvrirFiche(p.id);
      else { ajouterAuPanier(p.id, { ...ligneVide }); toast(`${p.nom} : ajouté`); }
      return true;
    }
    return false;
  }
  $('[data-ticket]').addEventListener('click', gererLignes);
  panierDlg.addEventListener('click', e => {
    if (gererLignes(e)) return;
    if (deplier(e, panierDlg)) return;
    const ec = e.target.closest('[data-ecran]');
    if (ec) return allerEcran(ec.dataset.ecran);
    if (e.target.closest('[data-fermer-panier]')) return fermerDialog(panierDlg);
    if (e.target.closest('[data-vider]')) { panier = []; commandeEnvoyee = false; sauver(); fermerDialog(panierDlg); return toast('Merci, à tout de suite !'); }
    if (e.target.closest('[data-retour]')) { commandeEnvoyee = false; return allerEcran('liste'); }
    if (e.target.closest('[data-envoyer]')) envoyer();
  });
  function envoyer() {
    const form = $('[data-commande]', panierDlg);
    const errEnvoi = $('#err-envoi', panierDlg);
    errEnvoi.hidden = true;
    // Anti-robot : le champ piège doit rester vide et un humain met au moins 3 s à remplir
    if (form.site.value || Date.now() - panierOuvertA < 3000) {
      errEnvoi.textContent = 'Vérifiez votre commande puis appuyez à nouveau sur « Envoyer ».';
      errEnvoi.hidden = false;
      return;
    }
    const nom = form.nom.value.trim().replace(/\s+/g, ' ');
    if (!verifierChamp(form.nom, /^[\p{L}][\p{L}' -]{1,39}$/u.test(nom))) { form.nom.focus(); return; }
    const retrait = retraitChoisi();
    if (!retrait) return allerEcran('heure');
    // Une commande par minute au maximum
    const derniere = Number(lire('grillhouse.dernier-envoi.v1', 0));
    const attente = Math.ceil((60000 - (Date.now() - derniere)) / 1000);
    if (attente > 0) {
      errEnvoi.textContent = `Une commande vient d’être envoyée. Patientez ${attente} s avant d’en envoyer une autre${R.telephone ? ', ou appelez-nous' : ''}.`;
      errEnvoi.hidden = false;
      return;
    }
    const f = { nom, retrait, remarque: form.remarque.value.trim() };
    ecrire('grillhouse.dernier-envoi.v1', Date.now());
    if (parWhatsApp) {
      window.open(`https://wa.me/${R.whatsapp}?text=${encodeURIComponent(messageWhatsApp(f))}`, '_blank', 'noopener');
      suivre('commande-whatsapp');
    } else {
      dernierRecap = { retrait: heureEnClair(f.retrait), texte: messageWhatsApp(f).split('\n').slice(2).join('\n') };
      suivre('commande-telephone');
    }
    ecrire(CLE_DERNIERE, { date: Date.now(), lignes: panier.map(({ id, formule, boisson, base, viandes, choix, note, qte }) => ({ id, formule, boisson, base, viandes, choix, note, qte })) });
    commandeEnvoyee = true;
    rendrePanier();
    $('.envoye h3', panierDlg).focus({ preventScroll: true });
  }
  panierDlg.addEventListener('submit', e => { e.preventDefault(); envoyer(); });
  panierDlg.addEventListener('input', e => {
    const form = e.target.closest('[data-commande]'); if (!form) return;
    brouillon.nom = form.nom.value; brouillon.remarque = form.remarque.value;
    if (e.target.name === 'nom' && e.target.value.trim().length >= 2) verifierChamp(e.target, true);
    ecrire('grillhouse.client.v1', brouillon);
  });
  /* L'heure : au doigt, la toucher suffit ; au clavier, « Continuer » apparaît */
  let heureAuDoigt = false;
  panierDlg.addEventListener('pointerdown', () => { heureAuDoigt = true; });
  panierDlg.addEventListener('keydown', () => { heureAuDoigt = false; });
  panierDlg.addEventListener('click', e => {
    if (!e.target.matches('input[name="retrait"]')) return;
    brouillon.retrait = e.target.value;
    ecrire('grillhouse.client.v1', brouillon);
    if (heureAuDoigt) return void setTimeout(() => { if (panierDlg.open && ecran === 'heure') allerEcran('prenom'); }, mouvementReduit ? 120 : 280);
    const attente = $('.attente', panierDlg);
    if (attente) attente.outerHTML = '<button class="btn btn-jaune" type="button" data-ecran="prenom">Continuer</button>';
  });

  /* ---------- Toast ---------- */
  let minuteurToast;
  function toast(txt) {
    const t = $('[data-toast]');
    t.innerHTML = `${icone('check')}<span>${echap(txt)}</span>`;
    t.classList.add('visible');
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(() => t.classList.remove('visible'), 2400);
  }

  /* ---------- Délégation globale ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-plat]');
    if (b) { e.preventDefault(); return ouvrirFiche(b.dataset.plat, b.dataset.formule); }
    const o = e.target.closest('[data-ouvrir-panier]');
    if (o) { suivre('ouverture-panier'); return ouvrirPanier(o.dataset.ouvrirPanier); }
  });

  /* En-tête : le petit logo prend la place des horaires quand la grande enseigne est passée */
  const entete = $('#entete'), enseigne = $('.enseigne');
  const surDefilement = () => entete.classList.toggle('plein', enseigne.getBoundingClientRect().bottom < entete.offsetHeight);
  window.addEventListener('scroll', surDefilement, { passive: true });

  /* ---------- Démarrage ---------- */
  rendreRayons();
  rendreCarte();
  rendreDesserts();
  rendreHoraires();
  majPrixAffiches();
  majStatut();
  majCompteurs();
  rendrePanier();
  rendreTicket();
  rendreReprise();
  brancherCarte();
  /* Suivi des contacts : appel, itinéraire, livraison */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.href.startsWith('tel:')) suivre('appel');
    else if (a.href.includes('ubereats.com')) suivre('uber-eats');
    else if (a.href.includes('google.com/maps')) suivre(a.dataset.suivi || 'itineraire');
  });
  surDefilement();
  setInterval(majStatut, 60 * 1000);

  /* Pour les tests */
  window.__grill = { statut, creneauxRetrait, messageWhatsApp, panier: () => panier };
})();

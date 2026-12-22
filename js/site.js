/* =====================================================================
   JUMEAUX FACTORY · Moteur du site
   Carte par rayons, Menu Jumeaux, dessert à composer, fiche d'un plat (viandes,
   sauces, suppléments), panier, commande WhatsApp ou par téléphone, horaires.
   Aucune dépendance, aucun cookie : le panier reste dans le navigateur.
   ===================================================================== */
(function () {
  'use strict';

  const T = window.GRILLHOUSE;
  const F = T.formule || { seul: 'Seul', seulDetail: 'Le plat uniquement', menu: 'En menu', menuDetail: 'frites + boisson', court: 'en menu' };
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
  const ajoutDirect = p => !p.menu && !(p.choix && p.choix.length) && !p.base;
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
  /* « ou » distingue la fiche du plat et le dessert à composer (identifiants uniques dans la page) */
  function blocChoix(id, ou = 'f') {
    const g = CHOIX[id];
    if (!g) return '';
    const n = g.nombre || 1;
    if (g.texte != null) {
      return `<div class="champ"><label for="${ou}-${id}">${echap(g.titre)} <small>(${g.facultatif ? 'facultatif' : 'obligatoire'})</small></label><input class="saisie" id="${ou}-${id}" name="ch-${id}" placeholder="${echap(g.texte)}" maxlength="60" autocomplete="off"${g.facultatif ? '' : ` required aria-describedby="${ou}-err-${id}"`}>${g.facultatif ? '' : `<p class="erreur" id="${ou}-err-${id}" hidden>Indiquez ${echap(minuscule(g.titre))}.</p>`}</div>`;
    }
    const multiple = g.facultatif || n > 1;
    const aide = g.facultatif ? (g.prix ? `+ ${euros(g.prix)} l’unité` : 'si vous voulez') : (n > 1 ? `${n} au choix` : 'à choisir');
    const max = g.facultatif ? (g.max || g.liste.length) : n;
    return `<fieldset class="champ" data-groupe="${id}" data-nombre="${g.facultatif ? 0 : n}" data-max="${max}">
          <legend>${echap(g.titre)} <span class="etat" data-etat data-aide="${echap(aide)}">${echap(aide)}</span></legend>
          <div class="options">${g.liste.map(v => {
            const nom = nomChoix(v), px = typeof v === 'object' ? v.prix : 0;
            return `<label class="option"><input type="${multiple ? 'checkbox' : 'radio'}" name="ch-${id}" value="${echap(nom)}"><span>${echap(nom)}${px ? ` <small class="prix">+ ${euros(px)}</small>` : ''}</span></label>`;
          }).join('')}${g.autre ? `<label class="option"><input type="${multiple ? 'checkbox' : 'radio'}" name="ch-${id}" value="Autre"><span>Autre</span></label>` : ''}</div>
          ${g.autre ? `<input class="saisie saisie-autre" name="ch-${id}-autre" aria-label="${echap(g.titre)} : laquelle ?" placeholder="${echap(g.autre)}" maxlength="40" autocomplete="off" hidden>` : ''}
          ${g.facultatif ? '' : `<p class="erreur" data-erreur hidden>${n > 1 ? `Choisissez ${n} ${echap((g.etiquette || 'choix').toLowerCase())}.` : `Choisissez ${echap(minuscule(g.titre.replace(/\s*\(.*\)/, '')))}.`}</p>`}
        </fieldset>`;
  }

  /* Ce que le client a coché dans un formulaire (fiche ou dessert à composer) */
  function lireChoix(form, p) {
    const val = n => ((form.querySelector(`[name="${n}"]`) || {}).value || '').trim();
    return Object.fromEntries((p.choix || []).map(id => {
      const vals = CHOIX[id] && CHOIX[id].texte != null ? [val('ch-' + id)].filter(Boolean)
        : $$(`input[name="ch-${id}"]:checked`, form).map(c => (c.value === 'Autre' && val(`ch-${id}-autre`) ? val(`ch-${id}-autre`) : c.value));
      return [id, vals];
    }).filter(([, v]) => v.length));
  }

  /* Met à jour chaque groupe : bloque les cases au-delà du nombre permis, note à la main ce qui est choisi */
  function majGroupes(form) {
    const milkshake = !!$('input[name="ch-base"][value="Milkshake"]:checked', form);
    $$('fieldset[data-groupe]', form).forEach(fs => {
      const autre = $('.saisie-autre', fs), caseAutre = $('input[value="Autre"]', fs);
      if (autre) autre.hidden = !(caseAutre && caseAutre.checked);
      const cases = $$('.options input', fs);
      const max = Number(fs.dataset.max), voulu = Number(fs.dataset.nombre);
      const interdit = fs.dataset.groupe === 'glace' && milkshake;   // la carte dit : glace « sauf milkshake »
      if (interdit) cases.forEach(c => { c.checked = false; });
      const coches = cases.filter(c => c.checked);
      if (cases[0] && cases[0].type === 'checkbox') cases.forEach(c => { c.disabled = interdit || (!c.checked && coches.length >= max); });
      if (voulu && coches.length === voulu) marquerGroupe(fs, true);
      const etat = $('[data-etat]', fs);
      etat.textContent = interdit ? 'pas avec un milkshake'
        : !coches.length ? etat.dataset.aide
        : cases.length === 1 ? 'oui'
        : coches.map(c => c.value).join(', ') + (voulu > coches.length ? ` (encore ${voulu - coches.length})` : '');
      etat.classList.toggle('choisi', coches.length > 0);
    });
  }
  const groupeComplet = fs => { const n = Number(fs.dataset.nombre); return !n || $$('.options input:checked', fs).length === n; };
  const premierManque = form => $$('fieldset[data-groupe]', form).find(fs => !groupeComplet(fs));
  function marquerGroupe(fs, valide) {
    const msg = $('[data-erreur]', fs);
    if (msg) msg.hidden = valide;
    fs.classList.toggle('invalide', !valide);
    return valide;
  }
  const allerA = (el, block = 'center') => el.scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block });

  /* ---------- La carte : rayons à gauche, plats au milieu ---------- */
  let recherche = '';
  function rendreRail() {
    $('[data-rail]').innerHTML = T.categories.map(c =>
      `<a href="#rayon-${c.id}" data-rayon="${c.id}">${detour(c.photo, { alt: '', sizes: '56px' })}<span>${echap(c.nom)}</span></a>`).join('');
  }

  function lignePlat(p) {
    const prix = euros(prixDe(p));
    return `<article class="plat">
      <div class="plat-texte">
        <h4><button class="plat-nom" type="button" data-plat="${p.id}">${echap(p.nom)}</button></h4>
        ${badges(p)}
        <p>${echap(p.desc || catParId[p.cat].accroche)}</p>
        ${p.menu ? `<p class="plat-menu">En menu : <span class="prix">${euros(prixDe(p, 'menu'))}</span></p>` : ''}
        <p class="deja script" data-deja="${p.id}" hidden></p>
      </div>
      <div class="plat-photo">${detour(detourPlat(p), { alt: '', sizes: '(min-width: 1024px) 128px, 92px' })}</div>
      <button class="pastille" type="button" ${ajoutDirect(p) ? `data-ajout-direct="${p.id}"` : `data-plat="${p.id}"`} aria-label="Ajouter ${echap(p.nom)}, ${prix}"><span class="prix">${prix}</span>${icone('plus')}</button>
    </article>`;
  }

  function rendreCarte() {
    const zone = $('[data-carte]');
    if (recherche) {
      const liste = T.produits.filter(p => norm(p.nom + ' ' + p.desc + ' ' + catParId[p.cat].nom).includes(recherche));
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

  /* « 2 dans votre commande », écrit à la main sous le plat */
  function majDeja() {
    const nb = {};
    panier.forEach(l => { nb[l.id] = (nb[l.id] || 0) + l.qte; });
    $$('[data-deja]').forEach(el => { const n = nb[el.dataset.deja] || 0; el.hidden = !n; el.textContent = n ? `${n} dans votre commande` : ''; });
  }

  function effacerRecherche() { recherche = ''; $('[data-recherche]').value = ''; rendreCarte(); }
  function brancherCarte() {
    const champ = $('[data-recherche]');
    let minuteur;
    champ.addEventListener('input', () => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => { recherche = norm(champ.value.trim()); rendreCarte(); }, 120);
    });
    /* Un rayon choisi pendant une recherche : on remet d'abord toute la carte, puis le lien y descend */
    $('[data-rail]').addEventListener('click', e => { if (e.target.closest('[data-rayon]') && recherche) effacerRecherche(); });
    $('[data-carte]').addEventListener('click', e => {
      if (e.target.closest('[data-effacer-recherche]')) { effacerRecherche(); return champ.focus({ preventScroll: true }); }
      const d = e.target.closest('[data-ajout-direct]');
      if (d) {
        const p = parId[d.dataset.ajoutDirect];
        ajouterAuPanier(p.id, { ...ligneVide });
        toast(`${p.nom} ajouté`, { panier: true });
      }
    });
    let raf = 0;
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; majRayonActif(); }); }, { passive: true });
  }

  /* ---------- Menu Jumeaux : les flèches font défiler les sandwichs et les burgers ---------- */
  function brancherDuo() {
    const reglage = T.menuJumeaux, zone = $('[data-duo]');
    if (!zone || !reglage || !parId[reglage.produit]) { if (zone) zone.hidden = true; return; }
    const plats = T.produits.filter(p => p.cat === 'burgers' || p.cat === 'sandwichs');
    let i = Math.max(0, plats.findIndex(p => p.id === reglage.depart));
    const montrer = sens => {
      const p = plats[i];
      $('[data-duo-photo]').innerHTML = detour(detourPlat(p), { alt: '', sizes: '(min-width: 1024px) 340px, 42vw' });
      if (sens) $('[data-duo-photo] img').classList.add(sens > 0 ? 'vient-droite' : 'vient-gauche');
      $('[data-duo-nom]').textContent = p.nom;
    };
    const avancer = pas => { i = (i + pas + plats.length) % plats.length; montrer(pas); };
    zone.addEventListener('click', e => {
      const b = e.target.closest('[data-duo-pas]');
      if (b) return avancer(Number(b.dataset.duoPas));
      if (e.target.closest('[data-duo-prendre]')) ouvrirFiche(reglage.produit, 'seul', { jumeaux: [plats[i].nom] });
    });
    // glisser du doigt sur la photo
    let x0 = null;
    const photo = $('.duo-choix');
    photo.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    photo.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) avancer(dx < 0 ? 1 : -1); });
    montrer(0);
  }

  /* ---------- Dessert à composer ---------- */
  function brancherComposer() {
    const form = $('[data-composer]'), p = parId['base-chantilly'];
    if (!form || !p) return;
    $('[data-composer-choix]').innerHTML = p.choix.map(id => blocChoix(id, 'c')).join('');
    const enumere = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0]);
    const maj = () => {
      majGroupes(form);
      const c = lireChoix(form, p);
      const extras = [...(c.nappage || []), ...(c.glace || []).map(v => 'glace ' + v.toLowerCase()), ...(c.gourmandise || []), ...(c.fruits || []).map(minuscule)];
      $('[data-composer-phrase]').textContent = c.base ? `${c.base[0]} et sa chantilly${extras.length ? ', avec ' + enumere(extras) : ''}` : 'Commencez par la base.';
      $('[data-composer-total]').textContent = euros(prixDe(p) + prixChoix(p, c));
      $('[data-composer-bouton]').textContent = c.base ? 'Ajouter ce dessert' : 'Choisir ma base';
    };
    form.addEventListener('change', maj);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const manque = premierManque(form);
      if (manque) { marquerGroupe(manque, false); allerA(manque); return $('input', manque).focus({ preventScroll: true }); }
      ajouterAuPanier(p.id, { ...ligneVide, choix: lireChoix(form, p) });
      toast('Votre dessert est ajouté', { panier: true });
      form.reset(); maj();
    });
    maj();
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

  /* ---------- Fiche produit ---------- */
  const fiche = $('#fiche');
  const ficheForm = $('[data-fiche-form]');
  let ficheProduit = null;

  function ouvrirFiche(id, formule, dejaChoisi) {
    const p = parId[id]; if (!p) return;
    ficheProduit = p;
    const enMenu = !!p.menu && formule === 'menu';
    const sucre = p.cat === 'desserts' || p.cat === 'boissons'; // pas de « sans oignons » pour un dessert ou une boisson
    ficheForm.innerHTML = `
      <div class="fiche-tete fond-${p.rose ? 'rose' : catParId[p.cat].fond || 'ardoise'}">
        <h2 id="fiche-titre"><span class="use">${echap(p.nom)}</span></h2>
        ${badges(p)}
        ${p.desc ? `<p>${echap(p.desc)}</p>` : ''}
        ${detour(detourPlat(p), { alt: '', lazy: false, sizes: '(min-width: 900px) 330px, 180px' })}
        <button class="fermer" type="button" data-fermer-fiche aria-label="Fermer">${icone('fermer')}</button>
      </div>
      <div class="fiche-corps" data-fiche-corps tabindex="-1">
        ${p.menu ? `<fieldset class="champ">
          <legend>Seul ou en menu</legend>
          <div class="options">
            <label class="option"><input type="radio" name="formule" value="seul"${enMenu ? '' : ' checked'}><span>${F.seul} <small class="prix">${euros(prixDe(p))}</small></span></label>
            <label class="option"><input type="radio" name="formule" value="menu"${enMenu ? ' checked' : ''}><span>${F.menu} <small class="prix">${euros(prixDe(p, 'menu'))}</small></span></label>
          </div>
        </fieldset>
        ${T.boissonsMenu.length ? `<fieldset class="champ" data-bloc-boisson hidden>
          <legend>Boisson du menu</legend>
          <div class="options">${T.boissonsMenu.map((b, i) => `<label class="option"><input type="radio" name="boisson" value="${echap(b)}"${i === 0 ? ' checked' : ''}><span>${echap(b)}</span></label>`).join('')}</div>
        </fieldset>` : ''}` : ''}
        ${(p.choix || []).map(id => blocChoix(id)).join('')}
        ${p.base ? `<div class="champ"><label for="f-base">Base de la pizza <small>(obligatoire)</small></label><input class="saisie" id="f-base" name="base" placeholder="Ex. tomate ou crème fraîche" maxlength="60" required aria-describedby="err-base"><p class="erreur" id="err-base" hidden>Indiquez la base de votre pizza.</p></div>` : ''}
        <div class="champ"><label for="f-note">Une précision ? <small>${sucre ? '(facultatif)' : '(sans oignons, bien cuit…)'}</small></label><textarea class="saisie" id="f-note" name="note" rows="2" maxlength="160"></textarea></div>
      </div>
      <div class="fiche-pied">
        <div class="quantite" role="group" aria-label="Quantité">
          <button type="button" data-qte="-1" aria-label="Retirer un">−</button>
          <output name="qte" aria-live="polite">1</output>
          <button type="button" data-qte="1" aria-label="Ajouter un">+</button>
        </div>
        <button class="btn btn-jaune" type="submit"><span data-fiche-bouton>Ajouter</span><span class="prix" data-fiche-total></span></button>
      </div>`;
    Object.entries(dejaChoisi || {}).forEach(([groupe, vals]) => vals.forEach(v => {
      const c = $$(`input[name="ch-${groupe}"]`, ficheForm).find(x => x.value === v);
      if (c) c.checked = true;
    }));
    majFiche();
    ouvrirDialog(fiche);
    $('[data-fiche-corps]', ficheForm).scrollTop = 0;
  }

  function lireFiche() {
    const f = ficheForm;
    const formule = (f.querySelector('input[name="formule"]:checked') || {}).value || 'seul';
    const val = n => ((f.querySelector(`[name="${n}"]`) || {}).value || '').trim();
    return {
      formule,
      boisson: formule === 'menu' ? (f.querySelector('input[name="boisson"]:checked') || {}).value || '' : '',
      base: val('base'), viandes: val('viandes'), note: val('note'),
      choix: lireChoix(f, ficheProduit),
      qte: Number(f.querySelector('output[name="qte"]').textContent) || 1,
    };
  }

  function majFiche() {
    majGroupes(ficheForm);
    const o = lireFiche();
    const bloc = $('[data-bloc-boisson]', ficheForm);
    if (bloc) bloc.hidden = o.formule !== 'menu';
    $('[data-fiche-total]', ficheForm).textContent = euros((prixDe(ficheProduit, o.formule) + prixChoix(ficheProduit, o.choix)) * o.qte);
    /* Le bouton dit ce qu'il reste à choisir, puis « Ajouter » */
    const manque = premierManque(ficheForm);
    $('[data-fiche-bouton]', ficheForm).textContent = manque ? `Choisir ${minuscule(CHOIX[manque.dataset.groupe].titre.replace(/\s*\(.*\)/, ''))}` : 'Ajouter';
    $('[data-qte="-1"]', ficheForm).disabled = o.qte <= 1;
  }

  let auDoigt = false;
  ficheForm.addEventListener('pointerdown', () => { auDoigt = true; });
  ficheForm.addEventListener('keydown', () => { auDoigt = false; });
  ficheForm.addEventListener('change', e => {
    const fs = e.target.closest('fieldset[data-groupe]');
    const avant = fs && fs.dataset.fait;
    majFiche();
    /* Comme sur une borne : un choix terminé amène au suivant (au doigt ou à la souris, la première fois seulement) */
    if (fs && Number(fs.dataset.nombre) && groupeComplet(fs) && !avant) {
      fs.dataset.fait = '1';
      const suivant = fs.nextElementSibling;
      if (auDoigt && suivant && premierManque(ficheForm)) setTimeout(() => allerA(suivant, 'start'), 180);
    }
  });
  ficheForm.addEventListener('click', e => {
    const b = e.target.closest('[data-qte]');
    if (b) {
      const out = $('output[name="qte"]', ficheForm);
      out.textContent = Math.min(20, Math.max(1, Number(out.textContent) + Number(b.dataset.qte)));
      majFiche();
    }
    if (e.target.closest('[data-fermer-fiche]')) fermerDialog(fiche);
  });
  /* Affiche ou efface l'erreur d'un champ ; renvoie true si le champ est valide */
  function verifierChamp(champ, valide) {
    if (!champ) return true;
    const msg = document.getElementById(champ.getAttribute('aria-describedby'));
    if (valide) champ.removeAttribute('aria-invalid'); else champ.setAttribute('aria-invalid', 'true');
    if (msg) msg.hidden = valide;
    return valide;
  }
  ficheForm.addEventListener('input', e => {
    if (e.target.matches('[required]') && e.target.value.trim()) verifierChamp(e.target, true);
  });

  ficheForm.addEventListener('submit', e => {
    e.preventDefault();
    const champVide = $$('[required]', ficheForm).filter(c => !verifierChamp(c, c.value.trim().length > 0))[0];
    const manque = premierManque(ficheForm);
    if (manque) { marquerGroupe(manque, false); allerA(manque, 'start'); return $('input', manque).focus({ preventScroll: true }); }
    if (champVide) return champVide.focus();
    const o = lireFiche();
    ajouterAuPanier(ficheProduit.id, o);
    fermerDialog(fiche);
    toast(`${o.qte > 1 ? o.qte + ' × ' : ''}${ficheProduit.nom}${o.formule === 'menu' ? ' ' + F.court : ''} ajouté`, { panier: true });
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
    $$('[data-total-nav]').forEach(el => { el.textContent = n > 0 ? euros(totalPanier()) : 'Panier'; });
    document.body.classList.toggle('panier-plein', n > 0);
  }

  function detailLigne(l) {
    const d = [];
    const p = parId[l.id];
    if (l.formule === 'menu') d.push(`${F.menu}${l.boisson ? ' · ' + l.boisson : ''}`);
    else if (p.menu && T.boissonsMenu.length === 0) d.push(F.seul);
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
    return `<li class="ligne">
      <div class="ligne-texte"><div class="ligne-nom">${echap(p.nom)}</div>${detailLigne(l).map(t => `<div class="ligne-detail">${echap(t)}</div>`).join('')}</div>
      <div class="ligne-prix prix">${euros(prixLigne(l))}</div>
      <div class="ligne-actions">
        <div class="quantite petite" role="group" aria-label="Quantité de ${echap(p.nom)}">
          <button type="button" data-ligne-qte="${i}" data-delta="-1" aria-label="Retirer un ${echap(p.nom)}">−</button>
          <output>${l.qte}</output>
          <button type="button" data-ligne-qte="${i}" data-delta="1" aria-label="Ajouter un ${echap(p.nom)}">+</button>
        </div>
        <button class="lien" type="button" data-ligne-suppr="${i}" aria-label="Supprimer ${echap(p.nom)}">Supprimer</button>
      </div>
      ${propositionMenu(l, i)}
    </li>`;
  }

  /* Ordinateur : la commande reste visible à droite de la carte */
  function rendreTicket() {
    const t = $('[data-ticket]');
    if (!t) return;
    t.innerHTML = `<h3><span class="use">Ma commande</span></h3>${panier.length ? `
      <ul class="lignes">${panier.map(lignePanier).join('')}</ul>
      <div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>
      <button class="btn btn-jaune btn-plein" type="button" data-ouvrir-panier>Choisir l’heure et commander</button>`
      : `<p class="script">Elle s’écrit ici, plat après plat.</p>`}`;
  }

  function rendrePanier() {
    const corps = $('[data-panier-corps]'), pied = $('[data-panier-pied]');
    if (commandeEnvoyee && !parWhatsApp) {
      corps.innerHTML = `<div class="envoye">
        <strong>Appelez-nous pour la passer</strong>
        <p>Votre commande est prête. Appelez le <b>${R.telephone}</b> et lisez-la : on la prépare pour <b>${echap(dernierRecap.retrait)}</b>.</p>
        <a class="btn btn-jaune btn-plein" href="tel:${R.telephoneIntl}">${icone('tel')}Appeler le ${R.telephone}</a>
        <div class="recap" aria-label="Votre commande">${echap(dernierRecap.texte)}</div>
      </div>`;
      corps.scrollTop = 0;
      pied.innerHTML = `<button class="btn btn-jaune btn-plein" type="button" data-vider>C’est commandé, vider le panier</button>
        <button class="lien" type="button" data-retour >Revenir à ma commande</button>`;
      return;
    }
    if (commandeEnvoyee) {
      corps.innerHTML = `<div class="envoye">
        <strong>Plus qu’une étape</strong>
        <p>WhatsApp s’est ouvert avec votre commande déjà écrite. Appuyez sur <b>Envoyer</b> dans WhatsApp pour nous la transmettre.</p>
        <p>${R.telephone ? `WhatsApp ne s’est pas ouvert ? Appelez-nous au <a href="tel:${R.telephoneIntl}"><b>${R.telephone}</b></a>.` : 'WhatsApp ne s’est pas ouvert ? Revenez à votre commande et appuyez à nouveau sur « Envoyer ».'}</p>
      </div>`;
      pied.innerHTML = `<button class="btn btn-jaune btn-plein" type="button" data-vider>C’est envoyé, vider le panier</button>
        <button class="lien" type="button" data-retour >Revenir à ma commande</button>`;
      return;
    }
    if (!panier.length) {
      corps.innerHTML = `${blocReprise('panier')}<div class="panier-vide"><p class="script">Rien pour l’instant.</p><p>Choisissez un plat sur la carte, il s’ajoute ici.</p><a class="btn btn-jaune" href="#carte" data-fermer-panier>Voir la carte</a></div>`;
      pied.innerHTML = R.uberEats ? `<p class="petit-texte">Envie d’être livré ? <a href="${R.uberEats}" target="_blank" rel="noopener">Commandez sur Uber Eats</a></p>`
        : `<p class="petit-texte">${R.telephone ? `Une question ? Appelez le <a href="tel:${R.telephoneIntl}">${R.telephone}</a>` : `À emporter au ${R.adresse}, ${R.ville}`}</p>`;
      return;
    }
    const s = statut();
    const options = creneauxRetrait();
    const retraitChoisi = options.includes(brouillon.retrait) ? brouillon.retrait : options[0];
    corps.innerHTML = `
      <ul class="lignes">${panier.map(lignePanier).join('')}</ul>
      ${suggestions()}
      <form class="commande" data-commande novalidate>
        <h3>Pour le retrait</h3>
        ${options.differe ? `<p class="alerte">${s.ouvert ? 'Il est trop tard pour un retrait ce soir.' : 'Nous sommes fermés pour le moment.'} Votre commande sera préparée pour l’heure choisie.</p>` : ''}
        <div class="champ"><label for="c-nom">Votre prénom <small>(obligatoire)</small></label><input class="saisie" id="c-nom" name="nom" autocomplete="given-name" required minlength="2" maxlength="40" value="${echap(brouillon.nom)}" placeholder="Pour vous appeler au comptoir" aria-describedby="err-nom"><p class="erreur" id="err-nom" hidden>Indiquez votre prénom (2 lettres minimum).</p></div>
        <div class="piege" aria-hidden="true"><label for="c-site">Ne pas remplir</label><input id="c-site" name="site" tabindex="-1" autocomplete="off"></div>
        <div class="champ"><label for="c-retrait">Heure de retrait</label>
          <select class="saisie" id="c-retrait" name="retrait">${options.map(o => `<option${o === retraitChoisi ? ' selected' : ''}>${echap(o)}</option>`).join('')}</select>
        </div>
        <div class="champ"><label for="c-remarque">Un mot pour la cuisine ? <small>(facultatif)</small></label><input class="saisie" id="c-remarque" name="remarque" maxlength="140" value="${echap(brouillon.remarque)}" placeholder="Ex. couverts, sauces à part"></div>
        <p class="erreur" id="err-envoi" role="alert" hidden></p>
      </form>`;
    panierOuvertA = Date.now();
    pied.innerHTML = `
      <div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>
      ${economie() > 0 ? `<p class="petit-texte">Vous économisez <b>${euros(economie())}</b> par rapport à la livraison Uber Eats</p>` : ''}
      ${parWhatsApp ? `<button class="btn btn-whatsapp btn-plein" type="button" data-envoyer>${icone('whatsapp')}Envoyer ma commande</button>
      <p class="petit-texte">WhatsApp s’ouvre avec votre commande déjà écrite : il suffit d’appuyer sur <b>Envoyer</b>. Vous payez au comptoir.</p>
      ${R.telephone ? `<p class="petit-texte">Vous n’avez pas WhatsApp ? Appelez le <a href="tel:${R.telephoneIntl}">${R.telephone}</a></p>` : ''}`
      : `<button class="btn btn-jaune btn-plein" type="button" data-envoyer>Commander par téléphone</button>
      <p class="petit-texte">Votre commande s’affiche, prête à lire : vous appelez le ${R.telephone} et vous payez au comptoir.</p>`}`;
    /* APERÇU : tant que le gérant n'a pas signé, pas de commande en ligne, seulement par téléphone
       (sauf avec ?essai dans l'adresse, pour la démonstration au gérant) */
    if (apercu) pied.innerHTML = `
      <div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>
      <p class="apercu-panier">Ce site est un aperçu : la commande en ligne n’est pas encore ouverte. Pour commander, appelez le <b>${R.telephone}</b>.</p>
      <a class="btn btn-jaune btn-plein" href="tel:${R.telephoneIntl}">Commander par téléphone</a>`;
  }

  /* Panier → menu en un geste : le client choisit juste sa boisson */
  function propositionMenu(l, i) {
    const p = parId[l.id];
    if (l.formule === 'menu' || !p.menu) return '';
    const supplement = arrondi(prixDe(p, 'menu') - prixDe(p));
    return `<div class="passer-menu">
      ${T.boissonsMenu.length ? `<p><b>${F.menu} pour + ${euros(supplement)}${l.qte > 1 ? ' chacun' : ''}</b>${F.menuDetail ? ` : ${F.menuDetail}` : ''}. Votre boisson :</p>
      <div class="passer-menu-choix">${T.boissonsMenu.map(bo => `<button type="button" data-menu-ligne="${i}" data-boisson="${echap(bo)}">${echap(bo)}</button>`).join('')}</div>`
      : `<p><b>${F.menu} pour + ${euros(supplement)}${l.qte > 1 ? ' chacun' : ''}</b></p>
      <div class="passer-menu-choix"><button type="button" data-menu-ligne="${i}">${F.bouton || `Ajouter les ${F.menuDetail}`}</button></div>`}
    </div>`;
  }

  /* Suggestions selon ce qu'il manque à la commande : boisson, dessert, accompagnement */
  const SUGGESTIONS = { boisson: ['boisson-33', 'bubble-tea'], dessert: ['tiramisu', 'tarte-daim'], accompagnement: [] };
  function suggestions() {
    const dans = new Set(panier.map(l => l.id));
    const rayons = new Set(panier.map(l => parId[l.id].cat));
    const enMenu = panier.some(l => l.formule === 'menu' || Object.keys(l.choix || {}).some(k => /boisson/i.test(k)));
    /* Un plat qui peut passer en menu propose déjà sa boisson : on ne la propose pas deux fois */
    const peutMenu = panier.some(l => l.formule !== 'menu' && parId[l.id].menu);
    const manque = {
      boisson: !rayons.has('boissons') && !enMenu && !peutMenu,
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
      `Prénom : ${f.nom}`,
      f.remarque ? `Remarque : ${f.remarque}` : '',
      '',
      'Paiement au comptoir. Merci !',
    ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n').replace(/\n{3,}/g, '\n\n');
  }

  /* Quantités, suppression, passage en menu, suggestions : mêmes gestes dans le panier et dans le ticket */
  function gererLignes(e) {
    const q = e.target.closest('[data-ligne-qte]');
    if (q) {
      const i = Number(q.dataset.ligneQte), l = panier[i];
      l.qte += Number(q.dataset.delta);
      if (l.qte <= 0) panier.splice(i, 1);
      sauver(); return true;
    }
    const m = e.target.closest('[data-menu-ligne]');
    if (m) {
      const l = panier[Number(m.dataset.menuLigne)];
      if (!l) return true;
      panier.splice(panier.indexOf(l), 1);
      ajouterAuPanier(l.id, { formule: 'menu', boisson: m.dataset.boisson || '', base: l.base, viandes: l.viandes, choix: l.choix || {}, note: l.note, qte: l.qte });
      suivre('passage-menu');
      toast(`${parId[l.id].nom} : ${F.court}`); return true;
    }
    const sug = e.target.closest('[data-suggestion]');
    if (sug) {
      const p = parId[sug.dataset.suggestion];
      if (!ajoutDirect(p)) ouvrirFiche(p.id);
      else { ajouterAuPanier(p.id, { ...ligneVide }); toast(`${p.nom} ajouté`); }
      return true;
    }
    const s = e.target.closest('[data-ligne-suppr]');
    if (s) { panier.splice(Number(s.dataset.ligneSuppr), 1); sauver(); return true; }
    return false;
  }
  $('[data-ticket]').addEventListener('click', gererLignes);
  panierDlg.addEventListener('click', e => {
    if (gererLignes(e)) return;
    if (e.target.closest('[data-fermer-panier]')) return fermerDialog(panierDlg);
    if (e.target.closest('[data-vider]')) { panier = []; commandeEnvoyee = false; sauver(); fermerDialog(panierDlg); return toast('Merci, à tout de suite !'); }
    if (e.target.closest('[data-retour]')) { commandeEnvoyee = false; return rendrePanier(); }
    if (e.target.closest('[data-envoyer]')) {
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
      // Une commande par minute au maximum
      const derniere = Number(lire('grillhouse.dernier-envoi.v1', 0));
      const attente = Math.ceil((60000 - (Date.now() - derniere)) / 1000);
      if (attente > 0) {
        errEnvoi.textContent = `Une commande vient d’être envoyée. Patientez ${attente} s avant d’en envoyer une autre${R.telephone ? ', ou appelez-nous' : ''}.`;
        errEnvoi.hidden = false;
        return;
      }
      const f = { nom, retrait: form.retrait.value, remarque: form.remarque.value.trim() };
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
    if (e.target.name === 'nom' && e.target.value.trim().length >= 2) verifierChamp(e.target, true);
    ecrire('grillhouse.client.v1', brouillon);
  });
  panierDlg.addEventListener('change', e => { if (e.target.name === 'retrait') { brouillon.retrait = e.target.value; ecrire('grillhouse.client.v1', brouillon); } });

  /* ---------- Toast ---------- */
  let minuteurToast;
  function toast(txt, { panier = false } = {}) {
    const t = $('[data-toast]');
    t.innerHTML = `${icone('check')}<span>${echap(txt)}</span>${panier ? '<button class="toast-action" type="button" data-ouvrir-panier>Voir le panier</button>' : ''}`;
    t.classList.toggle('avec-action', panier);
    t.classList.add('visible');
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(() => t.classList.remove('visible'), panier ? 4500 : 2400);
  }

  /* ---------- Délégation globale ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-plat]');
    if (b) { e.preventDefault(); return ouvrirFiche(b.dataset.plat, b.dataset.formule); }
    if (e.target.closest('[data-ouvrir-panier]')) { suivre('ouverture-panier'); rendrePanier(); return ouvrirDialog(panierDlg); }
  });

  /* En-tête : le petit logo prend la place des horaires quand la grande enseigne est passée */
  const entete = $('#entete'), enseigne = $('.enseigne');
  const surDefilement = () => entete.classList.toggle('plein', enseigne.getBoundingClientRect().bottom < entete.offsetHeight);
  window.addEventListener('scroll', surDefilement, { passive: true });

  /* ---------- Démarrage ---------- */
  brancherDuo();
  rendreRail();
  rendreCarte();
  brancherComposer();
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

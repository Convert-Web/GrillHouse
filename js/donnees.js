/* =====================================================================
   JUMEAUX FACTORY · Réglages du restaurant + carte
   C'est le seul fichier à modifier au quotidien (prix, horaires, plats).
   ===================================================================== */

(function () {
  /* Viandes au choix (tacos, bowls, Mix) et viandes des assiettes, d'après la carte */
  const VIANDES = ['Kebab', 'Steak', 'Escalope', 'Chicken curry', 'Chicken tandoori', 'Cordon bleu', 'Tenders', 'Nuggets', 'Merguez', 'Kofte'];
  /* Boissons au choix */
  const BOISSONS_33 = ['Coca-Cola', 'Coca-Cola Cherry', 'Coca-Cola Zéro', 'Fanta Orange', 'Orangina', 'Sprite', 'Ice Tea pêche', 'Fuze Tea', 'Oasis Tropical', 'Oasis Pomme Poire', 'Oasis Cassis Framboise', 'Perrier', 'Cristalline'];
  /* Sauces au choix */
  const SAUCES = ['Blanche', 'Algérienne', 'Samouraï', 'Harissa', 'Brésilienne', 'Curry', 'Chili Thaï', 'Barbecue', 'Burger', 'Ketchup', 'Mayonnaise'];
  const VIANDES_ASSIETTE = ['Kebab', 'Steak', 'Tandoori', 'Curry', 'Merguez', 'Kofte'];

  window.GRILLHOUSE = {

    /* ---------- Réglages ---------- */
    reglages: {
      nom: 'Jumeaux Factory',
      adresse: '24 rue Fleur Bégné',
      codePostal: '77130',
      ville: 'Montereau-Fault-Yonne',
      telephone: '06 74 77 96 39',      // téléphone du restaurant
      telephoneIntl: '+33674779639',    // le même au format international
      /* Numéro qui reçoit les commandes sur WhatsApp (format international, sans +).
         Pour la démonstration : numéro de ConvertWEB. À la signature : le mobile du restaurant. */
      whatsapp: '33763676191',
      email: null,
      uberEats: '',
      googleMaps: 'https://www.google.com/maps/search/?api=1&query=Grill+House+24+rue+Fleur+B%C3%A9gn%C3%A9+77130+Montereau-Fault-Yonne',
      noteGoogle: { note: '4,6', avis: 33 },
      titresRestaurant: ['Swile', 'Pluxee', 'Ticket Restaurant®'],             // ex. ['Swile', 'Pluxee'] : vide = le bloc n'est pas affiché

      /* Horaires : 0 = dimanche … 6 = samedi. Plusieurs créneaux possibles : [['11:00','14:30'],['18:00','23:00']] */
      horaires: {
        0: [['11:00', '23:00']],
        1: [['11:00', '23:00']],
        2: [['11:00', '23:00']],
        3: [['11:00', '23:00']],
        4: [['11:00', '23:00']],
        5: [['11:00', '23:00']],
        6: [['11:00', '23:00']],
      },
      delaiPreparation: 15,             // minutes, pour le premier créneau de retrait proposé
      diviseurPrix: 1,
      apercu: true,                     // APERÇU avant signature : bandeau + commande par téléphone seulement. À la signature : false.

      /* Mesure d'audience GoatCounter (gratuite, sans cookie). Vide = aucune mesure. */
      analytics: { goatcounter: '' },
    },

    boissonsMenu: [],
    /* Formule « menu » des wraps et des bowls (prix « menu » de la carte) */
    formule: { seul: 'Seul', seulDetail: 'Le plat seul', menu: 'En menu', menuDetail: '', court: 'en menu', bouton: 'Passer en menu' },

    /* ---------- Choix proposés dans la fiche d'un plat ----------
       liste : un choix obligatoire (ou « nombre » choix exactement)
       liste + max : entre « nombre » (1 par défaut) et « max » choix (ex. 1 ou 2 sauces) ;
         erreur : message s'il n'y a rien de choisi ; maxAtteint : phrase affichée une fois le maximum atteint ;
         pluriel : mot du panier et de WhatsApp quand il y a plusieurs choix
       facultatif + prix : suppléments à cocher, chacun ajoute son prix
       texte : champ libre (obligatoire sauf « facultatif ») ; autre : ajoute un bouton « Autre » avec un champ pour écrire
       sauf : { autre choix: [valeurs] } = choix impossible avec ces valeurs (ex. pas de glace avec le milkshake)
       suite : { valeur: [choix] } = questions en plus quand cette valeur est prise (ex. Menu Jumeaux avec Le Mix) */
    choix: {
      viande:   { titre: 'Votre viande', etiquette: 'Viande', liste: VIANDES },
      boissonIncluse: { titre: 'Votre boisson comprise', etiquette: 'Boisson', liste: BOISSONS_33 },
      suppViande: { titre: 'Supplément', etiquette: 'Supplément', liste: [{ nom: 'Viande en plus', prix: 2 }], facultatif: true },
      gratine:  { titre: 'Gratiné', etiquette: 'Option', liste: [{ nom: 'Gratiné', prix: 1 }], facultatif: true },
      gratine3: { titre: 'Gratiné', etiquette: 'Option', liste: [{ nom: 'Gratiné', prix: 1.5 }], facultatif: true },
      assiette2: { titre: 'Vos 2 viandes', etiquette: 'Viandes', liste: VIANDES_ASSIETTE, nombre: 2 },
      assiette3: { titre: 'Vos 3 viandes', etiquette: 'Viandes', liste: VIANDES_ASSIETTE, nombre: 3 },
      assietteKS: { titre: 'Votre viande', etiquette: 'Viande', liste: ['Kebab', 'Steak'] },
      assietteP: { titre: 'Votre viande', etiquette: 'Viande', liste: ['Tandoori', 'Curry', 'Merguez', 'Kofte'] },
      viandes2: { titre: 'Vos 2 viandes', etiquette: 'Viandes', liste: VIANDES, nombre: 2 },
      viandes3: { titre: 'Vos 3 viandes', etiquette: 'Viandes', liste: VIANDES, nombre: 3 },
      sauce:    { titre: 'Vos sauces', etiquette: 'Sauce', pluriel: 'Sauces', liste: SAUCES, max: 2,
                  erreur: 'Choisissez au moins une sauce.',
                  maxAtteint: 'C’est le maximum : 2 sauces. Pour en prendre une autre, enlevez-en une.' },
      country:  { titre: 'Votre garniture', etiquette: 'Garniture', liste: ['2 tenders', '1 steak 45 g'] },
      jumeaux:  { titre: 'Votre sandwich ou burger', etiquette: 'Sandwich ou burger', liste: [] },   // rempli plus bas
      base:     { titre: 'Votre base', etiquette: 'Base', liste: ['Waffle cone (cornet gaufre)', 'Waffle cup (coupe gaufre)', '15 mini pancakes', 'Crêpe', 'Milkshake', 'Croffle (croissant gaufré)'] },
      nappage:  { titre: 'Nappage', etiquette: 'Nappage', liste: ['Nutella', 'Nella', 'Caramel', 'Spéculoos', 'Pistache', 'Chocolat blanc'], prix: 1, facultatif: true },
      glace:    { titre: 'Glace, sauf avec le milkshake', etiquette: 'Glace', liste: ['Vanille', 'Fraise', 'Pistache', 'Cookies', 'Macadamia', 'Caramel'], prix: 1.5, facultatif: true, sauf: { base: ['Milkshake'] } },
      gourmandise: { titre: 'Gourmandise', etiquette: 'Gourmandise', prix: 1, facultatif: true,
        liste: ['Kinder Bueno', 'Kinder Bueno White', 'Kinder Maxi', 'Kinder Country', 'Kit Kat', 'M&M’s', 'Snickers', 'Daim', 'Twix', 'Oreo', 'Galak', 'Smarties', 'Raffaello', 'Ferrero Rocher', 'Bounty', 'Nutella B-ready', 'Lotus'] },
      fruits:   { titre: 'Fruits', etiquette: 'Fruits', liste: [{ nom: 'Fruit frais', prix: 1 }, { nom: 'Fruit sec', prix: 0.5 }], facultatif: true },
      boisson33: { titre: 'Votre boisson', etiquette: 'Boisson', liste: BOISSONS_33 },
      tiramisu: { titre: 'Votre parfum', etiquette: 'Parfum', liste: ['Nutella et spéculoos', 'Oreo et Nutella', 'Caramel et spéculoos'] },
      boisson15: { titre: 'Votre bouteille', etiquette: 'Boisson', liste: ['Coca-Cola'], autre: 'Écrivez votre boisson' },
      the:      { titre: 'Votre thé', etiquette: 'Thé', liste: ['Thé vert', 'Thé noir'] },
      sirop:    { titre: 'Votre sirop', etiquette: 'Sirop', liste: ['Citron', 'Mangue', 'Raisin', 'Grenade', 'Pomme', 'Melon', 'Passion', 'Framboise', 'Litchi', 'Fraise'] },
      boba:     { titre: 'Vos perles', etiquette: 'Perles', liste: ['Melon', 'Cerise', 'Myrtille', 'Grenade', 'Litchi', 'Mangue', 'Pomme verte', 'Kiwi', 'Fraise', 'Framboise', 'Citron', 'Passion'] },
    },

    /* ---------- Catégories (ordre d'affichage) ---------- */
    categories: [
      { id: 'burgers',     nom: 'Burgers',     photo: 'p:double-big-burger', accroche: 'Avec une boisson 33 cl.' },
      { id: 'sandwichs',   nom: 'Sandwichs',   photo: 'p:kebab',             accroche: 'Avec une boisson 33 cl. Viande halal.' },
      { id: 'tacos',       nom: 'Tacos',       photo: 'p:tacos-xl',          accroche: 'Garnis de frites et de sauce fromagère, avec une boisson 33 cl.' },
      { id: 'assiettes',   nom: 'Assiettes',   photo: 'p:assiette-mixte',    accroche: 'Pour les grosses faims : jusqu’à 3 viandes.' },
      { id: 'tex-mex',     nom: 'Tex Mex',     photo: 'p:nuggets',           accroche: 'Jalapeños, nuggets et tenders.' },
      { id: 'formules',    nom: 'Formules',    photo: 'p:tenders',           accroche: 'Nos formules à petit prix.' },
      { id: 'lahmacuns',   nom: 'Lahmacuns',   photo: 'p:pizza-turque',      accroche: 'La pizza turque, nature ou à la viande.' },
      { id: 'wraps',       nom: 'Wraps',       photo: 'p:zinger-rolo',       accroche: 'Seuls ou en menu.' },
      { id: 'bowls',       nom: 'Bowls',       photo: 'p:bucket-kebab',      accroche: 'Blé ou frites, viande et sauce au choix. Seuls ou en menu.' },
      { id: 'salades',     nom: 'Salades',     photo: 'p:salade-cesar',      accroche: 'Fraîches et complètes.' },
      { id: 'soupes',      nom: 'Soupes',      photo: 'p:soupe-lentilles',          accroche: 'Bien chaudes.' },
      { id: 'desserts',    nom: 'Desserts',    photo: 'p:tiramisu',          accroche: 'Gaufres et crêpes à composer, tiramisu et tarte au Daim.' },
      { id: 'boissons',    nom: 'Boissons',    photo: 'p:coca',              accroche: 'Canettes, bouteilles et bubble tea.' },
    ],

    /* ---------- Produits ----------
       choix : listes de choix de la fiche (voir plus haut) · photo : photo d'illustration
       ('p:<nom>' = assets/img/plats, sinon assets/img/cut) */
    produits: [
      // Burgers
      { id: 'cheese',        cat: 'burgers', nom: 'Cheese',        desc: '1 steak 45 g, cornichons, cheddar.', prix: 5.50, choix: ['boissonIncluse', 'suppViande'], photo: 'p:cheese' },
      { id: 'double-cheese', cat: 'burgers', nom: 'Double Cheese', desc: '2 steaks 45 g, cornichons, 2 cheddar.', prix: 7.00, choix: ['boissonIncluse', 'suppViande'], photo: 'p:double-cheese' },
      { id: 'country',       cat: 'burgers', nom: 'Country',       desc: '2 tenders ou 1 steak 45 g, rösti, bacon, cheddar.', prix: 8.50, choix: ['country', 'boissonIncluse', 'suppViande'], photo: 'p:zinger-burger' },
      { id: 'burger-180',    cat: 'burgers', nom: 'Burger 180',    desc: '1 steak 180 g, cheddar.', prix: 8.50, choix: ['boissonIncluse', 'suppViande'], photo: 'p:big-burger' },
      { id: 'big-m',         cat: 'burgers', nom: 'Le Big M',      desc: '2 steaks, 90 g, cornichons, cheddar.', prix: 8.50, choix: ['boissonIncluse', 'suppViande'], tags: ['populaire'], photo: 'p:double-big-burger' },
      { id: 'supreme',       cat: 'burgers', nom: 'Le Suprême',    desc: '1 steak 90 g, rösti, œuf, cheddar.', prix: 8.50, choix: ['boissonIncluse', 'suppViande'], photo: 'p:double-big-plus' },

      // Sandwichs
      { id: 'kebab',            cat: 'sandwichs', nom: 'Sandwich Kebab',           desc: 'Viande kebab.', prix: 8.00, choix: ['boissonIncluse'], tags: ['n1'], photo: 'p:kebab' },
      { id: 'chicken-tandoori', cat: 'sandwichs', nom: 'Sandwich Chicken Tandoori', desc: 'Poulet tandoori, cheddar.', prix: 8.00, choix: ['boissonIncluse'], photo: 'p:paprika' },
      { id: 'chicken-curry',    cat: 'sandwichs', nom: 'Sandwich Chicken Curry',   desc: 'Poulet curry, cheddar.', prix: 8.00, choix: ['boissonIncluse'], photo: 'p:chicken-curry' },
      { id: 'kefta',            cat: 'sandwichs', nom: 'Le Kefta',                 desc: 'Viande hachée, poivrons, cheddar.', prix: 9.00, choix: ['boissonIncluse'], photo: 'p:kefta' },
      { id: 'mix',              cat: 'sandwichs', nom: 'Le Mix',                   desc: '2 viandes au choix, cheddar.', prix: 9.00, choix: ['viandes2', 'boissonIncluse'], photo: 'p:mixte' },
      { id: 'fermier',          cat: 'sandwichs', nom: 'Sandwich Fermier',         desc: 'Poulet, crème fraîche, gruyère.', prix: 8.50, choix: ['boissonIncluse'], photo: 'p:boursin' },
      { id: 'crousty',          cat: 'sandwichs', nom: 'Sandwich Crousty',         desc: '3 steaks 45 g, rösti, bacon, cheddar.', prix: 8.50, choix: ['boissonIncluse'], photo: 'p:forma' },
      { id: 'special-steak',    cat: 'sandwichs', nom: 'Spécial Steak',            desc: '3 steaks 45 g, boursin, poulet fumé, œuf, cheddar.', prix: 9.00, choix: ['boissonIncluse'], photo: 'p:americain' },
      { id: 'le-13z',           cat: 'sandwichs', nom: 'Le 13Z',                   desc: '2 steaks 45 g, escalope, boursin, bacon, cheddar.', prix: 9.00, choix: ['boissonIncluse'], tags: ['maison'], photo: 'p:double-croc' },
      { id: 'special-escalope', cat: 'sandwichs', nom: 'Spécial Escalope',         desc: 'Poulet, boursin, bacon, cheddar.', prix: 9.00, choix: ['boissonIncluse'], photo: 'p:cordon-bleu' },
      { id: 'olivier',          cat: 'sandwichs', nom: 'L’Olivier',                desc: 'Viande hachée, rösti, crème fraîche, gruyère, olives.', prix: 9.00, choix: ['boissonIncluse'], photo: 'p:touareg' },
      { id: 'savoyard',         cat: 'sandwichs', nom: 'Sandwich Savoyard',        desc: 'Poulet, lardons, crème fraîche, gruyère.', prix: 9.00, choix: ['boissonIncluse'], photo: 'p:shempa' },
      { id: 'merguez',          cat: 'sandwichs', nom: 'Sandwich Merguez',         desc: '3 merguez.', prix: 9.00, choix: ['boissonIncluse'], photo: 'p:kefta' },

      // Tacos
      { id: 'tacos-1', cat: 'tacos', nom: 'Tacos 1 viande',  desc: 'Garni de frites et de sauce fromagère, avec une boisson 33 cl. Gratiné : + 1 €.', prix: 8.00, choix: ['viande', 'sauce', 'gratine', 'boissonIncluse'], photo: 'p:tacos-l' },
      { id: 'tacos-2', cat: 'tacos', nom: 'Tacos 2 viandes', desc: 'Garni de frites et de sauce fromagère, avec une boisson 33 cl. Gratiné : + 1 €.', prix: 9.00, choix: ['viandes2', 'sauce', 'gratine', 'boissonIncluse'], tags: ['populaire'], photo: 'p:tacos-xl' },
      { id: 'tacos-3', cat: 'tacos', nom: 'Tacos 3 viandes', desc: 'Garni de frites et de sauce fromagère, avec une boisson 33 cl. Gratiné : + 1,50 €.', prix: 10.00, choix: ['viandes3', 'sauce', 'gratine3', 'boissonIncluse'], photo: 'p:tacos-xl' },

      // Assiettes
      { id: 'assiette-3', cat: 'assiettes', nom: 'Assiette 3 viandes', desc: '3 viandes au choix : kebab, steak, tandoori, curry, merguez, kofte.', prix: 14.00, choix: ['assiette3'], tags: ['maison'], photo: 'p:assiette-mixte' },
      { id: 'assiette-2', cat: 'assiettes', nom: 'Assiette 2 viandes', desc: '2 viandes au choix : kebab, steak, tandoori, curry, merguez, kofte.', prix: 13.00, choix: ['assiette2'], photo: 'p:assiette-2' },
      { id: 'assiette-ks', cat: 'assiettes', nom: 'Assiette kebab ou steak', desc: 'Une viande au choix : kebab ou steak.', prix: 11.00, choix: ['assietteKS'], photo: 'p:assiette-classique' },
      { id: 'assiette-p',  cat: 'assiettes', nom: 'Assiette tandoori, curry, merguez ou kofte', desc: 'Une viande au choix : tandoori, curry, merguez ou kofte.', prix: 12.00, choix: ['assietteP'], photo: 'p:assiette-tandoori' },

      // Tex Mex
      { id: 'jalapenos-3', cat: 'tex-mex', nom: 'Jalapeños x3', desc: '3 jalapeños panés.', prix: 3.00, photo: 'p:jalapenos' },
      { id: 'jalapenos-6', cat: 'tex-mex', nom: 'Jalapeños x6', desc: '6 jalapeños panés.', prix: 5.00, photo: 'p:jalapenos' },
      { id: 'nuggets-4',   cat: 'tex-mex', nom: 'Nuggets x4',   desc: '4 nuggets de poulet.', prix: 2.50, photo: 'p:nuggets' },
      { id: 'nuggets-8',   cat: 'tex-mex', nom: 'Nuggets x8',   desc: '8 nuggets de poulet.', prix: 4.50, photo: 'p:nuggets' },
      { id: 'tenders-3',   cat: 'tex-mex', nom: 'Tenders x3',   desc: '3 tenders de poulet.', prix: 3.00, photo: 'p:tenders' },
      { id: 'tenders-6',   cat: 'tex-mex', nom: 'Tenders x6',   desc: '6 tenders de poulet.', prix: 5.50, photo: 'p:tenders' },

      // Formules
      { id: 'riz-crousty', cat: 'formules', nom: 'Menu Riz Crousty', desc: 'Riz, tenders, oignons crispy, sauce maison et aigre-douce.', prix: 9.00, photo: 'p:tenders' },
      { id: 'jumeaux',     cat: 'formules', nom: 'Menu Jumeaux',     desc: '1 sandwich ou 1 burger au choix + 1 cheese burger.', prix: 11.00, choix: ['jumeaux'], tags: ['populaire'], photo: 'p:menu-jumeaux' },

      // Lahmacuns
      { id: 'lahmacun-nature', cat: 'lahmacuns', nom: 'Lahmacun nature', desc: 'La pizza turque, pâte fine.', prix: 3.50, photo: 'p:pizza-turque' },
      { id: 'lahmacun-viande', cat: 'lahmacuns', nom: 'Lahmacun viande', desc: 'La pizza turque, garnie de viande.', prix: 6.50, photo: 'p:lahmacun-viande' },

      // Wraps
      { id: 'wrap-poulet', cat: 'wraps', nom: 'Wrap poulet', desc: '2 tenders, cheddar, crudités.', prix: 5.00, menu: 7.50, photo: 'p:zinger-rolo' },
      { id: 'wrap-chevre', cat: 'wraps', nom: 'Wrap chèvre', desc: 'Crousty chèvre, crudités.', prix: 5.00, menu: 7.50, photo: 'p:zinger-rolo' },

      // Bowls
      { id: 'bowl-ble',    cat: 'bowls', nom: 'Bowl blé',    desc: 'Blé, viande et sauce au choix. Viande en plus : + 2 €.', prix: 6.50, menu: 7.50, choix: ['viande', 'sauce', 'suppViande'], photo: 'p:bowl-ble' },
      { id: 'bowl-frites', cat: 'bowls', nom: 'Bowl frites', desc: 'Frites, viande et sauce au choix. Viande en plus : + 2 €.', prix: 6.50, menu: 7.50, choix: ['viande', 'sauce', 'suppViande'], photo: 'p:bucket-kebab' },

      // Salades
      { id: 'salade-poulet', cat: 'salades', nom: 'Salade poulet', desc: 'Salade composée au poulet.', prix: 5.00, photo: 'p:salade-cesar' },
      { id: 'salade-thon',   cat: 'salades', nom: 'Salade thon',   desc: 'Salade composée au thon.', prix: 5.00, photo: 'p:salade-nicoise' },

      // Soupes
      { id: 'soupe-lentilles', cat: 'soupes', nom: 'Soupe de lentilles', desc: 'Servie bien chaude.', prix: 5.00, photo: 'p:soupe-lentilles' },
      { id: 'soupe-poulet',    cat: 'soupes', nom: 'Soupe au poulet',    desc: 'Servie bien chaude.', prix: 5.00, photo: 'p:soupe-poulet' },

      // Desserts
      { id: 'base-chantilly', cat: 'desserts', nom: 'Dessert à composer', desc: 'Une base avec chantilly : gaufre, pancakes, crêpe, milkshake ou croffle. Ajoutez ce que vous voulez.', prix: 3.50, choix: ['base', 'nappage', 'glace', 'gourmandise', 'fruits'], tags: ['maison'], photo: 'p:base-chantilly' },
      { id: 'tarte-daim',     cat: 'desserts', nom: 'Tarte au Daim',    desc: 'La part.', prix: 2.50, photo: 'p:tarte-daim' },
      { id: 'tiramisu',       cat: 'desserts', nom: 'Tiramisu',         desc: 'Le pot. Nutella et spéculoos, Oreo et Nutella, ou caramel et spéculoos.', prix: 3.00, choix: ['tiramisu'], photo: 'p:tiramisu' },

      // Boissons
      { id: 'boisson-33', cat: 'boissons', nom: 'Boisson 33 cl',  desc: 'Au choix : Coca-Cola, Fanta, Orangina, Sprite, Ice Tea, Oasis, Perrier…', prix: 1.50, choix: ['boisson33'], photo: 'p:coca' },
      { id: 'boisson-15', cat: 'boissons', nom: 'Boisson 1,5 L',  desc: 'La bouteille au choix, pour partager.', prix: 3.50, choix: ['boisson15'], photo: 'p:bouteille' },
      { id: 'bubble-tea', cat: 'boissons', rose: true, nom: 'Bubble tea',     desc: 'Thé vert ou noir, sirop et perles au choix.', prix: 5.00, choix: ['the', 'sirop', 'boba'], photo: 'p:bubble-tea' },
    ],

    /* Grand bandeau du haut */
    diaporama: [
      { id: 'big-m',      formule: 'seul', surtitre: 'Le burger de la maison', titre: 'Le Big M',           accent: 'Big M',     texte: '2 steaks, cornichons et cheddar fondu.' },
      { id: 'tacos-2',    formule: 'seul', surtitre: 'Gratiné en option',      titre: 'Tacos 2 viandes',    accent: '2 viandes', texte: 'Garni de frites et de sauce fromagère, 2 viandes au choix.' },
      { id: 'assiette-3', formule: 'seul', surtitre: 'Pour les grosses faims', titre: 'Assiette 3 viandes', accent: '3 viandes', texte: 'Kebab, steak, tandoori, curry, merguez ou kofte : choisissez-en trois.' },
      { id: 'kebab',      formule: 'seul', surtitre: 'Le classique',           titre: 'Sandwich Kebab',     accent: 'Kebab',     texte: 'La viande kebab dans son pain, tout simplement.' },
    ],

    /* Plats mis en avant (bloc « Les incontournables ») */
    incontournables: ['big-m', 'tacos-2', 'kebab', 'assiette-3', 'le-13z'],
  };

  const G = window.GRILLHOUSE;
  const auMenu = G.produits.filter(p => p.cat === 'sandwichs' || p.cat === 'burgers');
  G.choix.jumeaux.liste = auMenu.map(p => p.nom);
  /* Le Mix demande ses 2 viandes et le Country sa garniture, aussi quand ils sont pris dans le Menu Jumeaux */
  G.choix.jumeaux.suite = Object.fromEntries(auMenu
    .map(p => [p.nom, p.choix.filter(c => c !== 'boissonIncluse' && c !== 'suppViande')])
    .filter(([, choix]) => choix.length));
})();

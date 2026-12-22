/* =====================================================================
   JUMEAUX FACTORY · Réglages du restaurant + carte
   C'est le seul fichier à modifier au quotidien (prix, horaires, plats).
   Carte recopiée des photos de la carte du restaurant (signée « Jumeaux Factory »)
   publiées sur Google : prix à faire valider par le gérant.
   ===================================================================== */

(function () {
  /* Viandes au choix (tacos, bowls, Mix) et viandes des assiettes, d'après la carte */
  const VIANDES = ['Kebab', 'Steak', 'Escalope', 'Chicken curry', 'Chicken tandoori', 'Cordon bleu', 'Tenders', 'Nuggets', 'Merguez', 'Kofte'];
  /* Boissons au choix (menu Uber Eats du restaurant, déc. 2026) */
  const BOISSONS_33 = ['Coca-Cola', 'Coca-Cola Cherry', 'Coca-Cola Zéro', 'Fanta Orange', 'Orangina', 'Sprite', 'Ice Tea pêche', 'Fuze Tea', 'Oasis Tropical', 'Oasis Pomme Poire', 'Oasis Cassis Framboise', 'Perrier', 'Cristalline'];
  /* Sauces (menu Uber Eats du restaurant, déc. 2026) */
  const SAUCES = ['Blanche', 'Algérienne', 'Samouraï', 'Harissa', 'Brésilienne', 'Curry', 'Chili Thaï', 'Barbecue', 'Burger', 'Ketchup', 'Mayonnaise'];
  const VIANDES_ASSIETTE = ['Kebab', 'Steak', 'Tandoori', 'Curry', 'Merguez', 'Kofte'];

  /* ---------- Une image pour chaque choix, pour choisir sans lire ----------
     'kebab'               = la photo assets/img/choix/kebab.webp
     ['canette', '#e0161f'] = l'objet assets/img/choix/canette.webp colorié (une couleur ou un dégradé)
     Un choix sans image s'affiche avec son nom seul. */
  const VIANDES_VUES = { 'Kebab': 'kebab', 'Steak': 'steak', 'Escalope': 'escalope', 'Chicken curry': 'curry', 'Curry': 'curry', 'Chicken tandoori': 'tandoori', 'Tandoori': 'tandoori', 'Cordon bleu': 'cordon-bleu', 'Tenders': 'tenders', 'Nuggets': 'nuggets', 'Merguez': 'merguez', 'Kofte': 'kofte' };
  const BOISSONS_VUES = {
    'Coca-Cola': ['canette', '#e0161f'], 'Coca-Cola Cherry': ['canette', '#9c1240'], 'Coca-Cola Zéro': ['canette', '#2b2b30'], 'Fanta Orange': ['canette', '#f47b20'],
    'Orangina': ['canette', 'linear-gradient(#2456a6 34%, #f7a823 34%)'], 'Sprite': ['canette', '#1f9d4c'], 'Ice Tea pêche': ['canette', '#f7cf1d'], 'Fuze Tea': ['canette', '#b5562a'],
    'Oasis Tropical': ['canette', '#ff9a1f'], 'Oasis Pomme Poire': ['canette', '#9ccb3f'], 'Oasis Cassis Framboise': ['canette', '#8a2a78'],
    'Perrier': ['bouteille', '#2f9e57'], 'Cristalline': ['bouteille', 'linear-gradient(#2f7fd0 9%, transparent 9% 36%, #2f7fd0 36% 66%, transparent 66%)'],
  };
  const SAUCES_VUES = { 'Blanche': ['sauce', '#ffffff'], 'Algérienne': ['sauce', '#f0954a'], 'Samouraï': ['sauce', '#ea7040'], 'Harissa': ['sauce', '#bf2a1c'], 'Brésilienne': ['sauce', '#f6bd4c'], 'Curry': ['sauce', '#ecbb2e'], 'Chili Thaï': ['sauce', '#e2512f'], 'Barbecue': ['sauce', '#64291a'], 'Burger': ['sauce', '#f7bd97'], 'Ketchup': ['sauce', '#d41d18'], 'Mayonnaise': ['sauce', '#fff0b8'] };
  const BASES_VUES = { 'Waffle cone': 'cornet.svg', 'Waffle cup': 'coupe.svg', '15 mini pancakes': 'pancakes.svg', 'Crêpe': 'crepe.svg', 'Milkshake': 'milkshake.svg', 'Croffle': 'croffle.svg' };
  const NAPPAGES_VUES = { 'Nutella': ['sauce', '#5f3419'], 'Nella': ['sauce', '#80502c'], 'Caramel': ['sauce', '#d08228'], 'Spéculoos': ['sauce', '#c28745'], 'Pistache': ['sauce', '#aebf62'], 'Chocolat blanc': ['sauce', '#fff3d6'] };
  const GLACES_VUES = { 'Vanille': ['glace', '#fbeaad'], 'Fraise': ['glace', '#f6a7b2'], 'Pistache': ['glace', '#bdd08a'], 'Cookies': ['glace', 'radial-gradient(circle at 28% 34%, #6b4226 5%, transparent 6%), radial-gradient(circle at 61% 24%, #5a3620 4%, transparent 5%), radial-gradient(circle at 45% 57%, #7d5233 6%, transparent 7%), radial-gradient(circle at 72% 52%, #6b4226 5%, transparent 6%), radial-gradient(circle at 34% 78%, #5a3620 4%, transparent 5%), radial-gradient(circle at 60% 80%, #6b4226 5%, transparent 6%), #f3e9da'], 'Macadamia': ['glace', '#f3e2bd'], 'Caramel': ['glace', '#e0a35a'] };
  const GOURMANDISES_VUES = {
    'Kinder Bueno': ['barre', 'linear-gradient(90deg, #e1231d 34%, #fff 34%)'], 'Kinder Bueno White': ['barre', 'linear-gradient(90deg, #e1231d 34%, #fbecc8 34%)'], 'Kinder Maxi': ['barre', 'linear-gradient(90deg, #fff 60%, #e1231d 60%)'], 'Kinder Country': ['barre', 'linear-gradient(90deg, #e1231d 34%, #f2c33b 34%)'],
    'Kit Kat': ['barre', '#d4161c'], 'M&M’s': ['barre', '#f5c400'], 'Snickers': ['barre', 'linear-gradient(90deg, #5a3018 22%, #fff 22% 78%, #5a3018 78%)'], 'Daim': ['barre', '#c40f2c'], 'Twix': ['barre', '#cf9f3c'], 'Oreo': ['barre', '#1763b5'], 'Galak': ['barre', '#fdf6e4'],
    'Smarties': ['barre', 'linear-gradient(90deg, #e1231d 20%, #f7a823 20% 40%, #f5d800 40% 60%, #3f9b3c 60% 80%, #2456a6 80%)'], 'Raffaello': ['barre', 'linear-gradient(90deg, #fff 72%, #e1231d 72%)'], 'Ferrero Rocher': ['barre', '#c0922f'], 'Bounty': ['barre', '#2a9fd6'], 'Nutella B-ready': ['barre', 'linear-gradient(90deg, #fff 45%, #5f3419 45%)'], 'Lotus': ['barre', '#b3191f'],
  };
  const FRUITS_COULEURS = { 'Citron': '#f6e24f', 'Mangue': '#f8ab22', 'Raisin': '#7a4390', 'Grenade': '#c51a45', 'Pomme': '#9ccb3f', 'Pomme verte': '#9ccb3f', 'Melon': '#f9b06a', 'Passion': '#f2b92e', 'Framboise': '#d73468', 'Litchi': '#fbe3ea', 'Fraise': '#e8404e', 'Cerise': '#ab182d', 'Myrtille': '#48438c', 'Kiwi': '#7fae37' };
  const enCouleur = (objet) => Object.fromEntries(Object.entries(FRUITS_COULEURS).map(([nom, c]) => [nom, [objet, c]]));

  window.GRILLHOUSE = {

    /* ---------- Réglages ---------- */
    reglages: {
      nom: 'Jumeaux Factory',
      adresse: '24 rue Fleur Bégné',
      codePostal: '77130',
      ville: 'Montereau-Fault-Yonne',
      telephone: '06 74 77 96 39',      // téléphone du restaurant (celui de sa fiche Uber Eats)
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
      badges: false,                    // true = affiche « N°1 des ventes », « Populaire »… (à activer quand le gérant les a confirmés)
      apercu: true,                     // APERÇU avant signature : bandeau + commande par téléphone seulement. À la signature : false.

      /* Mesure d'audience GoatCounter (gratuite, sans cookie). Vide = aucune mesure. */
      analytics: { goatcounter: '' },
    },

    /* Formule « menu » des wraps et des bowls (prix « menu » de la carte) */
    formule: { seul: 'Seul', menu: 'En menu', court: 'en menu' },

    /* ---------- Les questions posées quand on choisit un plat, une par écran ----------
       question : ce que lit le client (« aide » : une phrase dessous, si besoin)
       liste    : un choix obligatoire (ou « nombre » choix exactement)
       facultatif + prix : suppléments, chacun ajoute son prix. Un seul supplément dans la liste = question oui ou non
       vues     : les images (voir plus haut) ; autre : ajoute « Autre » avec un champ pour écrire
       titre et etiquette : les mots utilisés dans la commande envoyée au restaurant */
    choix: {
      viande:   { question: 'Quelle viande ?', titre: 'Votre viande', etiquette: 'Viande', liste: VIANDES, vues: VIANDES_VUES },
      boissonIncluse: { question: 'Quelle boisson ?', aide: 'Elle est comprise dans le prix.', titre: 'Votre boisson (incluse)', etiquette: 'Boisson', liste: BOISSONS_33, vues: BOISSONS_VUES },
      suppViande: { question: 'Encore plus de viande ?', titre: 'Supplément', etiquette: 'Supplément', liste: [{ nom: 'Viande en plus', prix: 2 }], facultatif: true, vues: { 'Viande en plus': 'steak' } },
      gratine:  { question: 'Du fromage gratiné dessus ?', titre: 'Gratiné', etiquette: 'Option', liste: [{ nom: 'Gratiné', prix: 1 }], facultatif: true, vues: { 'Gratiné': 'gratine' } },
      gratine3: { question: 'Du fromage gratiné dessus ?', titre: 'Gratiné', etiquette: 'Option', liste: [{ nom: 'Gratiné', prix: 1.5 }], facultatif: true, vues: { 'Gratiné': 'gratine' } },
      assiette2: { question: 'Quelles viandes ?', titre: 'Vos 2 viandes', etiquette: 'Viandes', liste: VIANDES_ASSIETTE, nombre: 2, vues: VIANDES_VUES },
      assiette3: { question: 'Quelles viandes ?', titre: 'Vos 3 viandes', etiquette: 'Viandes', liste: VIANDES_ASSIETTE, nombre: 3, vues: VIANDES_VUES },
      assietteKS: { question: 'Quelle viande ?', titre: 'Votre viande', etiquette: 'Viande', liste: ['Kebab', 'Steak'], vues: VIANDES_VUES },
      assietteP: { question: 'Quelle viande ?', titre: 'Votre viande', etiquette: 'Viande', liste: ['Tandoori', 'Curry', 'Merguez', 'Kofte'], vues: VIANDES_VUES },
      viandes2: { question: 'Quelles viandes ?', titre: 'Vos 2 viandes', etiquette: 'Viandes', liste: VIANDES, nombre: 2, vues: VIANDES_VUES },
      viandes3: { question: 'Quelles viandes ?', titre: 'Vos 3 viandes', etiquette: 'Viandes', liste: VIANDES, nombre: 3, vues: VIANDES_VUES },
      sauce:    { question: 'Quelle sauce ?', titre: 'Votre sauce', etiquette: 'Sauce', liste: SAUCES, vues: SAUCES_VUES },
      country:  { question: 'Tenders ou steak ?', titre: 'Votre garniture', etiquette: 'Garniture', liste: ['2 tenders', '1 steak 45 g'], vues: { '2 tenders': 'tenders', '1 steak 45 g': 'steak' } },
      jumeaux:  { question: 'Quel burger ou sandwich ?', aide: 'Le cheese burger vient avec.', titre: 'Votre sandwich ou burger', etiquette: 'Sandwich ou burger', liste: [] },   // rempli plus bas
      base:     { question: 'Quel dessert ?', aide: 'La chantilly est comprise.', titre: 'Votre base', etiquette: 'Base', liste: ['Waffle cone', 'Waffle cup', '15 mini pancakes', 'Crêpe', 'Milkshake', 'Croffle'], vues: BASES_VUES },
      nappage:  { question: 'Du nappage dessus ?', titre: 'Nappage', etiquette: 'Nappage', liste: ['Nutella', 'Nella', 'Caramel', 'Spéculoos', 'Pistache', 'Chocolat blanc'], prix: 1, facultatif: true, vues: NAPPAGES_VUES },
      glace:    { question: 'De la glace avec ?', titre: 'Glace (sauf milkshake)', etiquette: 'Glace', liste: ['Vanille', 'Fraise', 'Pistache', 'Cookies', 'Macadamia', 'Caramel'], prix: 1.5, facultatif: true, vues: GLACES_VUES },
      gourmandise: { question: 'Une gourmandise en plus ?', titre: 'Gourmandise', etiquette: 'Gourmandise', prix: 1, facultatif: true, vues: GOURMANDISES_VUES,
        liste: ['Kinder Bueno', 'Kinder Bueno White', 'Kinder Maxi', 'Kinder Country', 'Kit Kat', 'M&M’s', 'Snickers', 'Daim', 'Twix', 'Oreo', 'Galak', 'Smarties', 'Raffaello', 'Ferrero Rocher', 'Bounty', 'Nutella B-ready', 'Lotus'] },
      fruits:   { question: 'Des fruits ?', titre: 'Fruits', etiquette: 'Fruits', liste: [{ nom: 'Fruit frais', prix: 1 }, { nom: 'Fruit sec', prix: 0.5 }], facultatif: true, vues: { 'Fruit frais': 'fruit-frais.svg', 'Fruit sec': 'fruit-sec.svg' } },
      boisson33: { question: 'Quelle boisson ?', titre: 'Votre boisson', etiquette: 'Boisson', liste: BOISSONS_33, vues: BOISSONS_VUES },
      tiramisu: { question: 'Quel parfum ?', titre: 'Votre parfum', etiquette: 'Parfum', liste: ['Nutella et spéculoos', 'Oreo et Nutella', 'Caramel et spéculoos'], vues: { 'Nutella et spéculoos': ['sauce', 'linear-gradient(90deg, #5f3419 50%, #c28745 50%)'], 'Oreo et Nutella': ['sauce', 'linear-gradient(90deg, #2e2a2c 50%, #5f3419 50%)'], 'Caramel et spéculoos': ['sauce', 'linear-gradient(90deg, #dd8f2e 50%, #b0733a 50%)'] } },
      boisson15: { question: 'Quelle bouteille ?', titre: 'Votre bouteille', etiquette: 'Boisson', liste: ['Coca-Cola'], autre: 'Écrivez votre boisson', vues: { 'Coca-Cola': ['grande-bouteille', 'linear-gradient(#e0161f 7%, #5a2a16 7% 33%, #e0161f 33% 60%, #5a2a16 60%)'], 'Autre': ['grande-bouteille', 'transparent'] } },
      the:      { question: 'Quel thé ?', titre: 'Votre thé', etiquette: 'Thé', liste: ['Thé vert', 'Thé noir'], vues: { 'Thé vert': ['tasse', '#c9d27c'], 'Thé noir': ['tasse', '#94421a'] } },
      sirop:    { question: 'Quel goût ?', titre: 'Votre sirop', etiquette: 'Sirop', liste: ['Citron', 'Mangue', 'Raisin', 'Grenade', 'Pomme', 'Melon', 'Passion', 'Framboise', 'Litchi', 'Fraise'], vues: enCouleur('verre') },
      boba:     { question: 'Quelles perles ?', aide: 'Les petites billes au fond du verre.', titre: 'Vos perles (boba)', etiquette: 'Boba', liste: ['Melon', 'Cerise', 'Myrtille', 'Grenade', 'Litchi', 'Mangue', 'Pomme verte', 'Kiwi', 'Fraise', 'Framboise', 'Citron', 'Passion'], vues: enCouleur('perles') },
    },

    /* ---------- Catégories (ordre d'affichage) ----------
       fond : couleur du panneau du rayon (jaune, rouge, ardoise ou rose) */
    categories: [
      { id: 'burgers',     nom: 'Burgers',     fond: 'jaune', photo: 'p:double-big-burger', accroche: 'Avec une boisson 33 cl.' },
      { id: 'sandwichs',   nom: 'Sandwichs',   fond: 'rouge', photo: 'p:kebab',             accroche: 'Avec une boisson 33 cl. Viande halal.' },
      { id: 'tacos',       nom: 'Tacos',       fond: 'ardoise', photo: 'p:tacos-xl',          accroche: 'Garnis de frites et de sauce fromagère, avec une boisson 33 cl.' },
      { id: 'assiettes',   nom: 'Assiettes',   fond: 'rouge', photo: 'p:assiette-mixte',    accroche: 'Pour les grosses faims : jusqu’à 3 viandes.' },
      { id: 'tex-mex',     nom: 'Tex Mex',     fond: 'ardoise', photo: 'p:nuggets',           accroche: 'Jalapeños, nuggets et tenders.' },
      { id: 'formules',    nom: 'Formules',    fond: 'jaune', photo: 'p:tenders',           accroche: 'Nos formules à petit prix.' },
      { id: 'lahmacuns',   nom: 'Lahmacuns',   fond: 'ardoise', photo: 'p:pizza-turque',      accroche: 'La pizza turque, nature ou à la viande.' },
      { id: 'wraps',       nom: 'Wraps',       fond: 'jaune', photo: 'p:zinger-rolo',       accroche: 'Seuls ou en menu.' },
      { id: 'bowls',       nom: 'Bowls',       fond: 'rouge', photo: 'p:bucket-kebab',      accroche: 'Blé ou frites, viande et sauce au choix. Seuls ou en menu.' },
      { id: 'salades',     nom: 'Salades',     fond: 'jaune', photo: 'p:salade-cesar',      accroche: 'Fraîches et complètes.' },
      { id: 'soupes',      nom: 'Soupes',      fond: 'rouge', photo: 'p:soupe-lentilles',          accroche: 'Bien chaudes.' },
      { id: 'desserts',    nom: 'Desserts',    fond: 'rose', photo: 'p:tiramisu',          accroche: 'Gaufres, crêpes et pancakes à composer.' },
      { id: 'boissons',    nom: 'Boissons',    fond: 'ardoise', photo: 'p:coca',              accroche: 'Fraîches, et bubble tea.' },
    ],

    /* ---------- Produits ----------
       choix : les questions posées (voir plus haut) · affiche : nom montré au client s'il diffère de celui envoyé au restaurant · photo : photo d'illustration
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
      { id: 'tacos-1', cat: 'tacos', nom: 'Tacos 1 viande',  desc: '1 viande au choix, frites et sauce fromagère.', prix: 8.00, choix: ['viande', 'sauce', 'gratine', 'boissonIncluse'], photo: 'p:tacos-l' },
      { id: 'tacos-2', cat: 'tacos', nom: 'Tacos 2 viandes', desc: '2 viandes au choix, frites et sauce fromagère.', prix: 9.00, choix: ['viandes2', 'sauce', 'gratine', 'boissonIncluse'], tags: ['populaire'], photo: 'p:tacos-xl' },
      { id: 'tacos-3', cat: 'tacos', nom: 'Tacos 3 viandes', desc: '3 viandes au choix, frites et sauce fromagère.', prix: 10.00, choix: ['viandes3', 'sauce', 'gratine3', 'boissonIncluse'], photo: 'p:tacos-xl' },

      // Assiettes
      { id: 'assiette-3', cat: 'assiettes', nom: 'Assiette 3 viandes', desc: '3 viandes au choix : kebab, steak, tandoori, curry, merguez, kofte.', prix: 14.00, choix: ['assiette3'], tags: ['maison'], photo: 'p:assiette-mixte' },
      { id: 'assiette-2', cat: 'assiettes', nom: 'Assiette 2 viandes', desc: '2 viandes au choix : kebab, steak, tandoori, curry, merguez, kofte.', prix: 13.00, choix: ['assiette2'], photo: 'assiette' },
      { id: 'assiette-ks', cat: 'assiettes', nom: 'Assiette kebab ou steak', desc: 'Une viande au choix : kebab ou steak.', prix: 11.00, choix: ['assietteKS'], photo: 'p:assiette-classique' },
      { id: 'assiette-p',  cat: 'assiettes', nom: 'Assiette tandoori, curry, merguez ou kofte', desc: 'Une viande au choix : tandoori, curry, merguez ou kofte.', prix: 12.00, choix: ['assietteP'], photo: 'p:assiette-classique' },

      // Tex Mex
      { id: 'jalapenos-3', cat: 'tex-mex', nom: 'Jalapeños x3', desc: '3 jalapeños panés.', prix: 3.00, photo: 'p:jalapenos' },
      { id: 'jalapenos-6', cat: 'tex-mex', nom: 'Jalapeños x6', desc: '6 jalapeños panés.', prix: 5.00, photo: 'p:jalapenos' },
      { id: 'nuggets-4',   cat: 'tex-mex', nom: 'Nuggets x4',   desc: '4 nuggets de poulet.', prix: 2.50, photo: 'p:nuggets' },
      { id: 'nuggets-8',   cat: 'tex-mex', nom: 'Nuggets x8',   desc: '8 nuggets de poulet.', prix: 4.50, photo: 'p:nuggets' },
      { id: 'tenders-3',   cat: 'tex-mex', nom: 'Tenders x3',   desc: '3 tenders de poulet.', prix: 3.00, photo: 'p:tenders' },
      { id: 'tenders-6',   cat: 'tex-mex', nom: 'Tenders x6',   desc: '6 tenders de poulet.', prix: 5.50, photo: 'p:tenders' },

      // Formules
      { id: 'riz-crousty', cat: 'formules', nom: 'Menu Riz Crousty', desc: 'Riz, tenders, oignons crispy, sauce maison et aigre-douce.', prix: 9.00, photo: 'p:tenders' },
      { id: 'jumeaux',     cat: 'formules', nom: 'Menu Jumeaux',     desc: '1 sandwich ou 1 burger au choix + 1 cheese burger.', prix: 11.00, choix: ['jumeaux'], tags: ['populaire'], photo: 'p:cheese' },

      // Lahmacuns
      { id: 'lahmacun-nature', cat: 'lahmacuns', nom: 'Lahmacun nature', desc: 'La pizza turque, pâte fine.', prix: 3.50, photo: 'p:pizza-turque' },
      { id: 'lahmacun-viande', cat: 'lahmacuns', nom: 'Lahmacun viande', desc: 'La pizza turque, garnie de viande.', prix: 6.50, photo: 'pide' },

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
      { id: 'base-chantilly', cat: 'desserts', nom: 'Base + chantilly', affiche: 'Dessert à composer', desc: 'Crêpe, pancakes, waffle cone, waffle cup, milkshake ou croffle, avec chantilly.', prix: 3.50, choix: ['base', 'nappage', 'glace', 'gourmandise', 'fruits'], tags: ['maison'], photo: 'p:base-chantilly' },
      { id: 'tarte-daim',     cat: 'desserts', nom: 'Tarte au Daim',    desc: 'La part.', prix: 2.50, photo: 'p:tarte-daim' },
      { id: 'tiramisu',       cat: 'desserts', nom: 'Tiramisu',         desc: 'Le pot. Nutella et spéculoos, Oreo et Nutella, ou caramel et spéculoos.', prix: 3.00, choix: ['tiramisu'], photo: 'p:tiramisu' },

      // Boissons
      { id: 'boisson-33', cat: 'boissons', nom: 'Boisson 33 cl',  desc: 'Au choix : Coca-Cola, Fanta, Orangina, Sprite, Ice Tea, Oasis, Perrier…', prix: 1.50, choix: ['boisson33'], photo: 'p:coca' },
      { id: 'boisson-15', cat: 'boissons', nom: 'Boisson 1,5 L',  desc: 'La bouteille au choix, pour partager.', prix: 3.50, choix: ['boisson15'], photo: 'boisson' },
      { id: 'bubble-tea', cat: 'boissons', rose: true, nom: 'Bubble tea',     desc: 'Thé vert ou noir, sirop et perles au choix.', prix: 5.00, choix: ['the', 'sirop', 'boba'], photo: 'p:bubble-tea' },
    ],
  };

  const G = window.GRILLHOUSE;
  const jumeaux = G.produits.filter(p => p.cat === 'burgers' || p.cat === 'sandwichs');
  G.choix.jumeaux.liste = jumeaux.map(p => p.nom);
  G.choix.jumeaux.vues = Object.fromEntries(jumeaux.map(p => [p.nom, p.photo]));
})();

/* =====================================================================
   JUMEAUX FACTORY · Réglages du restaurant + carte
   C'est le seul fichier à modifier au quotidien (prix, horaires, plats).
   ===================================================================== */

(function () {
  /* Viandes au choix (tacos, bowls, Mix) et viandes des assiettes, d'après la carte */
  const VIANDES = ['Kebab', 'Steak', 'Escalope', 'Chicken curry', 'Chicken tandoori', 'Cordon bleu', 'Tenders', 'Nuggets', 'Merguez', 'Kofte'];
  /* Boissons au choix */
  const BOISSONS_33 = ['Coca-Cola', 'Coca-Cola Cherry', 'Coca-Cola Zéro', 'Fanta Orange', 'Orangina', 'Sprite', 'Ice Tea pêche', 'Fuze Tea', 'Oasis Tropical', 'Oasis Pomme Poire', 'Oasis Cassis Framboise', 'Perrier', 'Cristalline'];
  const BOISSONS_DABORD = ['Coca-Cola', 'Coca-Cola Zéro', 'Fanta Orange', 'Ice Tea pêche', 'Oasis Tropical', 'Cristalline'];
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
      /* Numéro qui reçoit les commandes sur WhatsApp (format international, sans +) */
      whatsapp: '33763676191',
      email: null,
      uberEats: '',
      googleMaps: 'https://www.google.com/maps/search/?api=1&query=Grill+House+24+rue+Fleur+B%C3%A9gn%C3%A9+77130+Montereau-Fault-Yonne',
      noteGoogle: { note: '4,6', avis: 33 },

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
      /* Livraison, comme sur la carte : affichée sur le site, commande par téléphone */
      livraison: { ville: 'Montereau', prixVille: 2, loin: 'au-delà de 10 km', prixLoin: 5 },
      delaiPreparation: 15,             // minutes, pour le premier créneau de retrait proposé
      diviseurPrix: 1,
      apercu: true,                     // APERÇU : bandeau + commande par téléphone seulement (false = site normal)

      /* Mesure d'audience GoatCounter (gratuite, sans cookie). Vide = aucune mesure. */
      analytics: { goatcounter: '' },
    },

    /* Formule « menu » des wraps et des bowls (prix « menu » de la carte) */
    formule: { seul: 'Seul', menu: 'En menu', court: 'en menu' },

    /* ---------- Choix proposés dans la fiche d'un plat ----------
       liste : un choix obligatoire (ou « nombre » choix exactement)
       liste + max : entre « nombre » (1 par défaut) et « max » choix (ex. 1 ou 2 sauces) ;
         erreur : message s'il n'y a rien de choisi ; maxAtteint : phrase affichée une fois le maximum atteint ;
         pluriel : mot du panier et de WhatsApp quand il y a plusieurs choix
       aide : le petit mot à côté du titre · dabord : les choix montrés tout de suite ; « autres » est le bouton qui montre le reste
       etape : ce que dit le bouton du bas tant que rien n'est choisi
       facultatif + prix : suppléments à cocher, chacun ajoute son prix
       texte : champ libre (obligatoire sauf « facultatif ») ; autre : ajoute un bouton « Autre » avec un champ pour écrire
       sauf : { autre choix: [valeurs] } = choix impossible avec ces valeurs (ex. pas de glace avec le milkshake)
       suite : { valeur: [choix] } = questions en plus quand cette valeur est prise (ex. Menu Jumeaux avec Le Mix) */
    choix: {
      viande:   { titre: 'Votre viande', etiquette: 'Viande', liste: VIANDES },
      boissonIncluse: { titre: 'Votre boisson', aide: 'comprise', etiquette: 'Boisson', etape: 'Choisissez votre boisson', liste: BOISSONS_33, dabord: BOISSONS_DABORD, autres: 'Autres boissons' },
      suppViande: { titre: 'Supplément', etiquette: 'Supplément', liste: [{ nom: 'Viande en plus', prix: 2 }], facultatif: true },
      gratine:  { titre: 'Gratiné', etiquette: 'Option', liste: [{ nom: 'Gratiné', prix: 1 }], facultatif: true },
      gratine3: { titre: 'Gratiné', etiquette: 'Option', liste: [{ nom: 'Gratiné', prix: 1.5 }], facultatif: true },
      assiette2: { titre: 'Vos 2 viandes', etiquette: 'Viandes', liste: VIANDES_ASSIETTE, nombre: 2 },
      assiette3: { titre: 'Vos 3 viandes', etiquette: 'Viandes', liste: VIANDES_ASSIETTE, nombre: 3 },
      assietteKS: { titre: 'Votre viande', etiquette: 'Viande', liste: ['Kebab', 'Steak'] },
      assietteP: { titre: 'Votre viande', etiquette: 'Viande', liste: ['Tandoori', 'Curry', 'Merguez', 'Kofte'] },
      viandes2: { titre: 'Vos 2 viandes', etiquette: 'Viandes', liste: VIANDES, nombre: 2 },
      viandes3: { titre: 'Vos 3 viandes', etiquette: 'Viandes', liste: VIANDES, nombre: 3 },
      sauce:    { titre: 'Vos sauces', etiquette: 'Sauce', pluriel: 'Sauces', etape: 'Choisissez 1 ou 2 sauces', liste: SAUCES, max: 2,
                  erreur: 'Choisissez au moins une sauce.',
                  maxAtteint: 'C’est le maximum : 2 sauces. Pour en prendre une autre, enlevez-en une.' },
      country:  { titre: 'Votre garniture', etiquette: 'Garniture', liste: ['2 tenders', '1 steak 45 g'] },
      jumeaux:  { titre: 'Votre sandwich ou burger', etiquette: 'Sandwich ou burger', etape: 'Choisissez votre plat', liste: [] },   // rempli plus bas
      base:     { titre: 'Votre dessert', etiquette: 'Base', liste: ['Cornet gaufre (waffle cone)', 'Coupe gaufre (waffle cup)', '15 mini pancakes', 'Crêpe', 'Milkshake', 'Croissant gaufré (croffle)'] },
      nappage:  { titre: 'Nappage', etiquette: 'Nappage', liste: ['Nutella', 'Nella', 'Caramel', 'Spéculoos', 'Pistache', 'Chocolat blanc'], prix: 1, facultatif: true },
      glace:    { titre: 'Glace, sauf avec le milkshake', etiquette: 'Glace', liste: ['Vanille', 'Fraise', 'Pistache', 'Cookies', 'Macadamia', 'Caramel'], prix: 1.5, facultatif: true, sauf: { base: ['Milkshake'] } },
      gourmandise: { titre: 'Gourmandise', etiquette: 'Gourmandise', prix: 1, facultatif: true,
        dabord: ['Kinder Bueno', 'Kinder Bueno White', 'Kit Kat', 'M&M’s', 'Oreo', 'Daim'], autres: 'Autres gourmandises',
        liste: ['Kinder Bueno', 'Kinder Bueno White', 'Kinder Maxi', 'Kinder Country', 'Schoko-Bons', 'Kit Kat', 'M&M’s', 'Snickers', 'Daim', 'Twix', 'Oreo', 'Galak', 'Lotus', 'Smarties', 'Raffaello', 'Ferrero Rocher', 'Nutella Biscuits', 'Bounty'] },
      fruitFrais: { titre: 'Fruit frais', etiquette: 'Fruit frais', pluriel: 'Fruits frais', liste: ['Fraise', 'Mangue', 'Banane'], prix: 1, facultatif: true },
      fruitSec: { titre: 'Fruit sec', etiquette: 'Fruit sec', pluriel: 'Fruits secs', liste: ['Noix de coco', 'Cacahuètes', 'Amandes', 'Noisettes', 'Noix de pécan'], prix: 0.5, facultatif: true },
      boisson33: { titre: 'Votre boisson', etiquette: 'Boisson', liste: BOISSONS_33, dabord: BOISSONS_DABORD, autres: 'Autres boissons' },
      tiramisu: { titre: 'Votre parfum', etiquette: 'Parfum', liste: ['Nutella et spéculoos', 'Oreo et Nutella', 'Caramel et spéculoos'] },
      boisson15: { titre: 'Votre bouteille', etiquette: 'Boisson', liste: ['Coca-Cola'], autre: 'Écrivez votre boisson' },
      the:      { titre: 'Votre thé', etiquette: 'Thé', liste: ['Thé vert', 'Thé noir'] },
      sirop:    { titre: 'Votre sirop', etiquette: 'Sirop', liste: ['Citron', 'Mangue', 'Raisin', 'Grenade', 'Pomme', 'Melon', 'Passion', 'Framboise', 'Litchi', 'Fraise'] },
      boba:     { titre: 'Vos perles', etiquette: 'Boba (perles)', liste: ['Melon', 'Cerise', 'Myrtille', 'Grenade', 'Litchi', 'Mangue', 'Pomme verte', 'Kiwi', 'Fraise', 'Framboise', 'Citron', 'Passion'] },
    },

    /* ---------- Rubriques (ordre d'affichage) ----------
       photo : celle du bouton de la rubrique · note : la phrase sous le titre · mot : ce qui s'affiche à la place d'une photo manquante */
    categories: [
      { id: 'menus',     nom: 'Menus',             photo: 'p:menu-jumeaux' },
      { id: 'burgers',   nom: 'Burgers',           photo: 'p:burger-double-cheese', note: 'avec une boisson 33 cl' },
      { id: 'sandwichs', nom: 'Sandwichs',         photo: 'p:kebab', note: 'avec une boisson 33 cl', mot: 'Sandwich' },
      { id: 'tacos',     nom: 'Tacos',             photo: 'p:tacos', note: 'avec une boisson 33 cl' },
      { id: 'assiettes', nom: 'Assiettes',         photo: 'p:assiette' },
      { id: 'wraps',     nom: 'Wraps et bowls',    photo: 'p:bowl-ble', mot: 'Wrap' },
      { id: 'lahmacuns', nom: 'Lahmacuns',         photo: 'p:lahmacun' },
      { id: 'soupes',    nom: 'Soupes',            photo: 'p:soupe-poulet' },
      { id: 'salades',   nom: 'Salades',           photo: 'p:salade-thon' },
      { id: 'tex-mex',   nom: 'Tex Mex',           photo: 'p:tenders' },
      { id: 'desserts',  nom: 'Desserts',          photo: 'p:gaufre' },
      { id: 'boissons',  nom: 'Boissons',          photo: 'p:canette' },
    ],

    /* Un même plat en plusieurs tailles (« lot » plus bas) : la phrase sous son nom */
    lots: {
      Tacos: 'Garnis de frites et de sauce fromagère.',
      Assiette: '2 ou 3 viandes au choix : kebab, steak, tandoori, curry, merguez, kofte.',
      Lahmacun: 'La pizza turque, pâte fine.',
      Nuggets: 'Au poulet.',
      Tenders: 'Au poulet.',
      'Jalapeños': 'Panés.',
      Boisson: 'Coca-Cola, Fanta, Orangina, Sprite, Ice Tea, Oasis, Perrier…',
    },

    /* ---------- Produits ----------
       choix : listes de choix de la fiche (voir plus haut), dans l'ordre où elles sont posées ; la boisson en dernier
       photo : photo d'illustration (assets/img/plats) ; sans photo, le plat s'affiche sur une ligne
       court : nom affiché sous le titre de la rubrique
       lot : [nom, taille] = plusieurs tailles du même plat, réunies sur une seule photo, un bouton par taille */
    produits: [
      // Burgers
      { id: 'double-cheese', cat: 'burgers', nom: 'Double Cheese', desc: '2 steaks 45 g, cornichons, 2 cheddar.', prix: 7.00, choix: ['suppViande', 'boissonIncluse'], photo: 'p:burger-double-cheese' },
      { id: 'cheese',        cat: 'burgers', nom: 'Cheese',        desc: '1 steak 45 g, cornichons, cheddar.', prix: 5.50, choix: ['suppViande', 'boissonIncluse'], photo: 'p:burger-cheese' },
      { id: 'country',       cat: 'burgers', nom: 'Country',       desc: '2 tenders ou 1 steak 45 g, rösti, bacon, cheddar.', prix: 8.50, choix: ['country', 'suppViande', 'boissonIncluse'], photo: 'p:burger-country' },
      { id: 'burger-180',    cat: 'burgers', nom: 'Burger 180',    desc: '1 steak 180 g, cheddar.', prix: 8.50, choix: ['suppViande', 'boissonIncluse'], photo: 'p:burger-180' },
      { id: 'big-m',         cat: 'burgers', nom: 'Le Big M',      desc: '2 steaks, 90 g, cornichons, cheddar.', prix: 8.50, choix: ['suppViande', 'boissonIncluse'], photo: 'p:burger-big-m' },
      { id: 'supreme',       cat: 'burgers', nom: 'Le Suprême',    desc: '1 steak 90 g, rösti, œuf, cheddar.', prix: 8.50, choix: ['suppViande', 'boissonIncluse'], photo: 'p:burger-supreme' },

      // Sandwichs
      { id: 'kebab',            cat: 'sandwichs', nom: 'Sandwich Kebab', court: 'Kebab',           desc: 'Viande kebab.', prix: 8.00, choix: ['boissonIncluse'], photo: 'p:kebab' },
      { id: 'chicken-tandoori', cat: 'sandwichs', nom: 'Sandwich Chicken Tandoori', court: 'Chicken Tandoori', desc: 'Poulet tandoori, cheddar.', prix: 8.00, choix: ['boissonIncluse'] },
      { id: 'chicken-curry',    cat: 'sandwichs', nom: 'Sandwich Chicken Curry', court: 'Chicken Curry',   desc: 'Poulet curry, cheddar.', prix: 8.00, choix: ['boissonIncluse'], photo: 'p:sandwich-curry' },
      { id: 'fermier',          cat: 'sandwichs', nom: 'Sandwich Fermier', court: 'Fermier',         desc: 'Poulet, crème fraîche, gruyère.', prix: 8.50, choix: ['boissonIncluse'] },
      { id: 'crousty',          cat: 'sandwichs', nom: 'Sandwich Crousty', court: 'Crousty',         desc: '3 steaks 45 g, rösti, bacon, cheddar.', prix: 8.50, choix: ['boissonIncluse'] },
      { id: 'special-steak',    cat: 'sandwichs', nom: 'Spécial Steak',            desc: '3 steaks 45 g, boursin, poulet fumé, œuf, cheddar.', prix: 9.00, choix: ['boissonIncluse'] },
      { id: 'special-escalope', cat: 'sandwichs', nom: 'Spécial Escalope',         desc: 'Poulet, boursin, bacon, cheddar.', prix: 9.00, choix: ['boissonIncluse'] },
      { id: 'olivier',          cat: 'sandwichs', nom: 'L’Olivier',                desc: 'Viande hachée, rösti, crème fraîche, gruyère, olives.', prix: 9.00, choix: ['boissonIncluse'] },
      { id: 'le-13z',           cat: 'sandwichs', nom: 'Le 13Z',                   desc: '2 steaks 45 g, escalope, boursin, bacon, cheddar.', prix: 9.00, choix: ['boissonIncluse'] },
      { id: 'mix',              cat: 'sandwichs', nom: 'Le Mix',                   desc: '2 viandes au choix, cheddar.', prix: 9.00, choix: ['viandes2', 'boissonIncluse'] },
      { id: 'savoyard',         cat: 'sandwichs', nom: 'Sandwich Savoyard', court: 'Savoyard',        desc: 'Poulet, lardons, crème fraîche, gruyère.', prix: 9.00, choix: ['boissonIncluse'] },
      { id: 'merguez',          cat: 'sandwichs', nom: 'Sandwich Merguez', court: 'Merguez',         desc: '3 merguez.', prix: 9.00, choix: ['boissonIncluse'] },
      { id: 'kefta',            cat: 'sandwichs', nom: 'Le Kefta',                 desc: 'Viande hachée, poivrons, cheddar.', prix: 9.00, choix: ['boissonIncluse'], photo: 'p:sandwich-kefta' },

      // Tacos
      { id: 'tacos-1', cat: 'tacos', nom: 'Tacos 1 viande', lot: ['Tacos', '1 viande'],  desc: 'Garni de frites et de sauce fromagère.', prix: 8.00, choix: ['viande', 'sauce', 'gratine', 'boissonIncluse'], photo: 'p:tacos' },
      { id: 'tacos-2', cat: 'tacos', nom: 'Tacos 2 viandes', lot: ['Tacos', '2 viandes'], desc: 'Garni de frites et de sauce fromagère.', prix: 9.00, choix: ['viandes2', 'sauce', 'gratine', 'boissonIncluse'], photo: 'p:tacos' },
      { id: 'tacos-3', cat: 'tacos', nom: 'Tacos 3 viandes', lot: ['Tacos', '3 viandes'], desc: 'Garni de frites et de sauce fromagère.', prix: 10.00, choix: ['viandes3', 'sauce', 'gratine3', 'boissonIncluse'], photo: 'p:tacos' },

      // Assiettes
      { id: 'assiette-2', cat: 'assiettes', nom: 'Assiette 2 viandes', lot: ['Assiette', '2 viandes'], desc: '2 viandes au choix : kebab, steak, tandoori, curry, merguez, kofte.', prix: 13.00, choix: ['assiette2'], photo: 'p:assiette' },
      { id: 'assiette-3', cat: 'assiettes', nom: 'Assiette 3 viandes', lot: ['Assiette', '3 viandes'], desc: '3 viandes au choix : kebab, steak, tandoori, curry, merguez, kofte.', prix: 14.00, choix: ['assiette3'], photo: 'p:assiette' },
      { id: 'assiette-ks', cat: 'assiettes', nom: 'Assiette kebab ou steak', desc: 'Une viande au choix : kebab ou steak.', prix: 11.00, choix: ['assietteKS'], photo: 'p:assiette-kebab' },
      { id: 'assiette-p',  cat: 'assiettes', nom: 'Assiette tandoori, curry, merguez ou kofte', desc: 'Une viande au choix : tandoori, curry, merguez ou kofte.', prix: 12.00, choix: ['assietteP'], photo: 'p:assiette-kofte' },

      // Tex Mex
      { id: 'nuggets-4',   cat: 'tex-mex', nom: 'Nuggets x4', lot: ['Nuggets', '4 pièces'],   desc: '4 nuggets de poulet.', prix: 2.50, photo: 'p:nuggets' },
      { id: 'nuggets-8',   cat: 'tex-mex', nom: 'Nuggets x8', lot: ['Nuggets', '8 pièces'],   desc: '8 nuggets de poulet.', prix: 4.50, photo: 'p:nuggets' },
      { id: 'jalapenos-3', cat: 'tex-mex', nom: 'Jalapeños x3', lot: ['Jalapeños', '3 pièces'], desc: '3 jalapeños panés.', prix: 3.00, photo: 'p:jalapenos' },
      { id: 'jalapenos-6', cat: 'tex-mex', nom: 'Jalapeños x6', lot: ['Jalapeños', '6 pièces'], desc: '6 jalapeños panés.', prix: 5.00, photo: 'p:jalapenos' },
      { id: 'tenders-3',   cat: 'tex-mex', nom: 'Tenders x3', lot: ['Tenders', '3 pièces'],   desc: '3 tenders de poulet.', prix: 3.00, photo: 'p:tenders' },
      { id: 'tenders-6',   cat: 'tex-mex', nom: 'Tenders x6', lot: ['Tenders', '6 pièces'],   desc: '6 tenders de poulet.', prix: 5.50, photo: 'p:tenders' },

      // Menus
      { id: 'jumeaux',     cat: 'menus', nom: 'Menu Jumeaux',     desc: '1 sandwich ou 1 burger au choix + 1 cheese burger.', prix: 11.00, choix: ['jumeaux'], photo: 'p:menu-jumeaux' },
      { id: 'riz-crousty', cat: 'menus', nom: 'Menu Riz Crousty', desc: 'Riz, tenders, oignons crispy, sauce maison et aigre-douce.', prix: 9.00, photo: 'p:riz-crousty' },

      // Lahmacuns
      { id: 'lahmacun-nature', cat: 'lahmacuns', nom: 'Lahmacun nature', lot: ['Lahmacun', 'Nature'], desc: 'La pizza turque, pâte fine.', prix: 3.50, photo: 'p:lahmacun' },
      { id: 'lahmacun-viande', cat: 'lahmacuns', nom: 'Lahmacun viande', lot: ['Lahmacun', 'Viande'], desc: 'La pizza turque, garnie de viande.', prix: 6.50, photo: 'p:lahmacun' },

      // Wraps
      { id: 'wrap-poulet', cat: 'wraps', nom: 'Wrap poulet', desc: '2 tenders, cheddar, crudités.', prix: 5.00, menu: 7.50, photo: 'p:wrap-poulet' },
      { id: 'wrap-chevre', cat: 'wraps', nom: 'Wrap chèvre', desc: 'Crousty chèvre, crudités.', prix: 5.00, menu: 7.50 },

      // Bowls
      { id: 'bowl-ble',    cat: 'wraps', nom: 'Bowl blé',    desc: 'Blé, viande et sauce au choix.', prix: 6.50, menu: 7.50, choix: ['suppViande', 'viande', 'sauce'], photo: 'p:bowl-ble' },
      { id: 'bowl-frites', cat: 'wraps', nom: 'Bowl frites', desc: 'Frites, viande et sauce au choix.', prix: 6.50, menu: 7.50, choix: ['suppViande', 'viande', 'sauce'], photo: 'p:bowl-frites' },

      // Soupes
      { id: 'soupe-lentilles', cat: 'soupes', nom: 'Soupe de lentilles', desc: 'Servie bien chaude.', prix: 5.00, photo: 'p:soupe-lentilles' },
      { id: 'soupe-poulet',    cat: 'soupes', nom: 'Soupe au poulet',    desc: 'Servie bien chaude.', prix: 5.00, photo: 'p:soupe-poulet' },

      // Salades
      { id: 'salade-poulet', cat: 'salades', nom: 'Salade poulet', desc: 'Salade composée au poulet.', prix: 5.00, photo: 'p:salade-poulet' },
      { id: 'salade-thon',   cat: 'salades', nom: 'Salade thon',   desc: 'Salade composée au thon.', prix: 5.00, photo: 'p:salade-thon' },

      // Desserts
      { id: 'base-chantilly', cat: 'desserts', nom: 'Dessert à composer', mot: 'Composer', desc: 'Gaufre, pancakes, crêpe, milkshake ou croissant gaufré, avec chantilly.', prix: 3.50, choix: ['base', 'nappage', 'glace', 'gourmandise', 'fruitFrais', 'fruitSec'], photo: 'p:gaufre' },
      { id: 'tarte-daim',     cat: 'desserts', nom: 'Tarte au Daim',    desc: 'La part.', prix: 2.50, photo: 'p:tarte-daim' },
      { id: 'tiramisu',       cat: 'desserts', nom: 'Tiramisu',         desc: 'Le pot, 3 parfums au choix.', prix: 3.00, choix: ['tiramisu'], photo: 'p:tiramisu' },

      // Boissons
      { id: 'boisson-33', cat: 'boissons', nom: 'Boisson 33 cl', lot: ['Boisson', '33 cl'],  desc: 'Au choix : Coca-Cola, Fanta, Orangina, Sprite, Ice Tea, Oasis, Perrier…', prix: 1.50, choix: ['boisson33'], photo: 'p:canette' },
      { id: 'boisson-15', cat: 'boissons', nom: 'Boisson 1,5 L', lot: ['Boisson', '1,5 L'],  desc: 'La bouteille au choix, pour partager.', prix: 3.50, choix: ['boisson15'], photo: 'p:bouteille' },
      { id: 'bubble-tea', cat: 'boissons', nom: 'Bubble tea',     desc: 'Thé vert ou noir, sirop et perles au choix.', prix: 5.00, choix: ['the', 'sirop', 'boba'], photo: 'p:bubble-tea' },
    ],
  };

  const G = window.GRILLHOUSE;
  const auMenu = [...G.produits.filter(p => p.cat === 'burgers'), ...G.produits.filter(p => p.cat === 'sandwichs')];
  G.choix.jumeaux.liste = auMenu.map(p => p.nom);
  /* Le Mix demande ses 2 viandes et le Country sa garniture, aussi quand ils sont pris dans le Menu Jumeaux */
  G.choix.jumeaux.suite = Object.fromEntries(auMenu
    .map(p => [p.nom, p.choix.filter(c => c !== 'boissonIncluse' && c !== 'suppViande')])
    .filter(([, choix]) => choix.length));
})();

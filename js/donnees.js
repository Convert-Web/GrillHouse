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
      /* Livraison, comme sur la carte : affichée sur le site, commande par téléphone */
      livraison: { ville: 'Montereau', prixVille: 2, loin: 'au-delà de 10 km', prixLoin: 5 },
      delaiPreparation: 15,             // minutes, pour le premier créneau de retrait proposé
      diviseurPrix: 1,
      apercu: true,                     // APERÇU : bandeau + commande par téléphone seulement (false = site normal)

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
       dabord : les choix montrés tout de suite ; « autres » est le bouton qui montre le reste
       etape : ce que dit le bouton du bas tant que rien n'est choisi
       facultatif + prix : suppléments à cocher, chacun ajoute son prix
       groupes : [[titre, [choix]], …] = une longue liste rangée sous de petits titres · numero : le même que dans « contenu » · aide : remplace « choisissez-en 1 »
       texte : champ libre (obligatoire sauf « facultatif ») ; autre : ajoute un bouton « Autre » avec un champ pour écrire
       sauf : { autre choix: [valeurs] } = choix impossible avec ces valeurs (ex. pas de glace avec le milkshake)
       suite : { valeur: [choix] } = questions en plus quand cette valeur est prise (ex. Menu Jumeaux avec Le Mix) */
    choix: {
      viande:   { titre: 'Votre viande', etiquette: 'Viande', liste: VIANDES },
      boissonIncluse: { titre: 'Votre boisson comprise', etiquette: 'Boisson', etape: 'Choisissez votre boisson', liste: BOISSONS_33, dabord: BOISSONS_DABORD, autres: 'Autres boissons' },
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
                  maxAtteint: 'C’est le maximum : 2 sauces. Pour changer, retirez une sauce.' },
      country:  { titre: 'Votre garniture', etiquette: 'Garniture', liste: ['2 tenders', '1 steak 45 g'] },
      jumeaux:  { titre: 'Sandwich ou burger', etiquette: 'Au choix', etape: 'Choisissez votre plat', aide: '1 au choix', erreur: 'Choisissez votre sandwich ou votre burger.', numero: 1, liste: [] },   // rempli plus bas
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

    /* ---------- Catégories (ordre d'affichage) ----------
       fond : décor du rayon, comme sur la carte papier (bois, table, tableau, claire, papier, ardoise, rose)
       vue : « grand » = de grandes photos, puis une ligne par plat sans photo · « vitrine » = une grande photo pour tout le rayon
       boisson : « avec boisson 33 cl » à côté du titre · plus : l'étiquette bordeaux à droite du titre
       suite : le titre de la liste des plats sans photo, posée sur une feuille de papier
       rang : les rayons courts qui portent le même numéro se suivent sur une même ligne (ordinateur) */
    categories: [
      { id: 'formules',    nom: 'Menus',       fond: 'bois',    vue: 'grand', photo: 'p:menu-jumeaux' },
      { id: 'burgers',     nom: 'Burgers',     fond: 'table',   vue: 'grand', photo: 'p:burger-double-cheese', boisson: true, plus: ['Supplément viande', 2] },
      { id: 'sandwichs',   nom: 'Sandwichs',   fond: 'tableau', vue: 'grand', photo: 'p:kebab', boisson: true, suite: 'Les autres sandwichs' },
      { id: 'tacos',       nom: 'Tacos',       fond: 'claire',  vue: 'tacos', photo: 'p:tacos', boisson: true, accroche: 'Garnis de frites et de sauce fromagère.' },
      { id: 'assiettes',   nom: 'Assiettes',   fond: 'papier',  vue: 'grand', photo: 'p:assiette' },
      { id: 'lahmacuns',   nom: 'Lahmacuns',   fond: 'papier',  rang: 1, vue: 'vitrine', photo: 'p:lahmacun' },
      { id: 'soupes',      nom: 'Soupes',      fond: 'papier',  rang: 1, vue: 'grand', photo: 'p:soupe-lentilles' },
      { id: 'salades',     nom: 'Salades',     fond: 'papier',  rang: 1, vue: 'grand', photo: 'p:salade-poulet' },
      { id: 'wraps',       nom: 'Wraps',       fond: 'papier',  rang: 2, vue: 'grand', photo: 'p:wrap-poulet' },
      { id: 'bowls',       nom: 'Bowls',       fond: 'papier',  rang: 2, vue: 'grand', photo: 'p:bowl-ble' },
      { id: 'tex-mex',     nom: 'Tex Mex',     fond: 'ardoise', rang: 3, vue: 'lots', photo: 'p:tenders' },
      { id: 'boissons',    nom: 'Boissons',    fond: 'ardoise', rang: 3, vue: 'vitrine', image: 'canettes', photo: 'p:canette' },
      { id: 'desserts',    nom: 'Desserts',    fond: 'rose',    vue: 'desserts', photo: 'p:gaufre' },
    ],

    /* ---------- Produits ----------
       choix : listes de choix de la fiche (voir plus haut) · photo : photo d'illustration
       ('p:<nom>' = assets/img/plats, sinon assets/img/cut)
       vedette : le plat mis en avant, sur toute la largeur · ligne : le plat reste dans la liste, sans grande photo
       court : nom affiché sous le titre du rayon, comme sur la carte papier
       lot : [nom, quantité] = plusieurs tailles du même plat, réunies sur une seule fiche
       contenu : ce qu'on reçoit dans un menu. « titre » s'écrit devant le prix, une ligne par chose reçue ;
         « compris » est le plat donné d'office : [son nom, sa photo], rappelé dans la fiche, le panier et WhatsApp ;
         « aDemander » renvoie le client vers le restaurant */
    produits: [
      // Burgers
      { id: 'cheese',        cat: 'burgers', nom: 'Cheese',        desc: '1 steak 45 g, cornichons, cheddar.', prix: 5.50, choix: ['boissonIncluse', 'suppViande'], photo: 'p:burger-cheese' },
      { id: 'double-cheese', cat: 'burgers', nom: 'Double Cheese', desc: '2 steaks 45 g, cornichons, 2 cheddar.', prix: 7.00, choix: ['boissonIncluse', 'suppViande'], photo: 'p:burger-double-cheese', vedette: true },
      { id: 'country',       cat: 'burgers', nom: 'Country',       desc: '2 tenders ou 1 steak 45 g, rösti, bacon, cheddar.', prix: 8.50, choix: ['country', 'boissonIncluse', 'suppViande'], photo: 'p:burger-country-entier' },
      { id: 'burger-180',    cat: 'burgers', nom: 'Burger 180', court: '180',    desc: '1 steak 180 g, cheddar.', prix: 8.50, choix: ['boissonIncluse', 'suppViande'], photo: 'p:burger-180' },
      { id: 'big-m',         cat: 'burgers', nom: 'Le Big M',      desc: '2 steaks, 90 g, cornichons, cheddar.', prix: 8.50, choix: ['boissonIncluse', 'suppViande'], photo: 'p:burger-big-m' },
      { id: 'supreme',       cat: 'burgers', nom: 'Le Suprême',    desc: '1 steak 90 g, rösti, œuf, cheddar.', prix: 8.50, choix: ['boissonIncluse', 'suppViande'], photo: 'p:burger-supreme' },

      // Sandwichs
      { id: 'kebab',            cat: 'sandwichs', nom: 'Sandwich Kebab', court: 'Kebab',           desc: 'Viande kebab.', prix: 8.00, choix: ['boissonIncluse'], photo: 'p:kebab', vedette: true },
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
      { id: 'tacos-1', cat: 'tacos', nom: 'Tacos 1 viande', court: '1 viande',  desc: 'Garni de frites et de sauce fromagère, avec une boisson 33 cl. Gratiné : + 1 €.', prix: 8.00, choix: ['viande', 'sauce', 'gratine', 'boissonIncluse'], photo: 'p:tacos' },
      { id: 'tacos-2', cat: 'tacos', nom: 'Tacos 2 viandes', court: '2 viandes', desc: 'Garni de frites et de sauce fromagère, avec une boisson 33 cl. Gratiné : + 1 €.', prix: 9.00, choix: ['viandes2', 'sauce', 'gratine', 'boissonIncluse'], photo: 'p:tacos' },
      { id: 'tacos-3', cat: 'tacos', nom: 'Tacos 3 viandes', court: '3 viandes', desc: 'Garni de frites et de sauce fromagère, avec une boisson 33 cl. Gratiné : + 1,50 €.', prix: 10.00, choix: ['viandes3', 'sauce', 'gratine3', 'boissonIncluse'], photo: 'p:tacos' },

      // Assiettes
      { id: 'assiette-3', cat: 'assiettes', nom: 'Assiette 3 viandes', court: '3 viandes', desc: '3 viandes au choix : kebab, steak, tandoori, curry, merguez, kofte.', prix: 14.00, choix: ['assiette3'], photo: 'p:assiette', vedette: true },
      { id: 'assiette-2', cat: 'assiettes', nom: 'Assiette 2 viandes', court: '2 viandes', desc: '2 viandes au choix : kebab, steak, tandoori, curry, merguez, kofte.', prix: 13.00, choix: ['assiette2'], photo: 'p:assiette', ligne: true },
      { id: 'assiette-ks', cat: 'assiettes', nom: 'Assiette kebab ou steak', court: 'Kebab ou steak', desc: 'Une viande au choix : kebab ou steak.', prix: 11.00, choix: ['assietteKS'], photo: 'p:assiette-kebab', ligne: true },
      { id: 'assiette-p',  cat: 'assiettes', nom: 'Assiette tandoori, curry, merguez ou kofte', court: 'Tandoori, curry, merguez ou kofte', desc: 'Une viande au choix : tandoori, curry, merguez ou kofte.', prix: 12.00, choix: ['assietteP'], photo: 'p:assiette-kofte', ligne: true },

      // Tex Mex
      { id: 'nuggets-4',   cat: 'tex-mex', nom: 'Nuggets x4', lot: ['Nuggets', 'x4'],   desc: '4 nuggets de poulet.', prix: 2.50, photo: 'p:nuggets' },
      { id: 'nuggets-8',   cat: 'tex-mex', nom: 'Nuggets x8', lot: ['Nuggets', 'x8'],   desc: '8 nuggets de poulet.', prix: 4.50, photo: 'p:nuggets' },
      { id: 'jalapenos-3', cat: 'tex-mex', nom: 'Jalapeños x3', lot: ['Jalapeños', 'x3'], desc: '3 jalapeños panés.', prix: 3.00, photo: 'p:jalapenos' },
      { id: 'jalapenos-6', cat: 'tex-mex', nom: 'Jalapeños x6', lot: ['Jalapeños', 'x6'], desc: '6 jalapeños panés.', prix: 5.00, photo: 'p:jalapenos' },
      { id: 'tenders-3',   cat: 'tex-mex', nom: 'Tenders x3', lot: ['Tenders', 'x3'],   desc: '3 tenders de poulet.', prix: 3.00, photo: 'p:tenders' },
      { id: 'tenders-6',   cat: 'tex-mex', nom: 'Tenders x6', lot: ['Tenders', 'x6'],   desc: '6 tenders de poulet.', prix: 5.50, photo: 'p:tenders' },

      // Menus
      { id: 'jumeaux',     cat: 'formules', nom: 'Menu Jumeaux',     desc: 'Un sandwich ou un burger au choix, et un cheese burger.', prix: 11.00, choix: ['jumeaux'], photo: 'p:menu-jumeaux', vedette: true,
        contenu: { titre: '2 plats pour', lignes: ['Un sandwich ou un burger au choix', 'Un cheese burger, compris'], compris: ['cheese burger', 'p:burger-cheese'], aDemander: 'Boisson et frites' } },
      { id: 'riz-crousty', cat: 'formules', nom: 'Menu Riz Crousty', desc: 'Riz, tenders, oignons crispy, sauce maison et aigre-douce.', prix: 9.00, photo: 'p:riz-crousty', vedette: true },

      // Lahmacuns
      { id: 'lahmacun-nature', cat: 'lahmacuns', nom: 'Lahmacun nature', court: 'Nature', desc: 'La pizza turque, pâte fine.', prix: 3.50, photo: 'p:lahmacun' },
      { id: 'lahmacun-viande', cat: 'lahmacuns', nom: 'Lahmacun viande', court: 'Viande', desc: 'La pizza turque, garnie de viande.', prix: 6.50, photo: 'p:lahmacun' },

      // Wraps
      { id: 'wrap-poulet', cat: 'wraps', nom: 'Wrap poulet', court: 'Poulet', desc: '2 tenders, cheddar, crudités.', prix: 5.00, menu: 7.50, photo: 'p:wrap-poulet' },
      { id: 'wrap-chevre', cat: 'wraps', nom: 'Wrap chèvre', court: 'Chèvre', desc: 'Crousty chèvre, crudités.', prix: 5.00, menu: 7.50 },

      // Bowls
      { id: 'bowl-ble',    cat: 'bowls', nom: 'Bowl blé', court: 'Blé',    desc: 'Blé, viande et sauce au choix. Viande en plus : + 2 €.', prix: 6.50, menu: 7.50, choix: ['viande', 'sauce', 'suppViande'], photo: 'p:bowl-ble' },
      { id: 'bowl-frites', cat: 'bowls', nom: 'Bowl frites', court: 'Frites', desc: 'Frites, viande et sauce au choix. Viande en plus : + 2 €.', prix: 6.50, menu: 7.50, choix: ['viande', 'sauce', 'suppViande'], photo: 'p:bowl-frites' },

      // Salades
      { id: 'salade-poulet', cat: 'salades', nom: 'Salade poulet', court: 'Poulet', desc: 'Salade composée au poulet.', prix: 5.00, photo: 'p:salade-poulet' },
      { id: 'salade-thon',   cat: 'salades', nom: 'Salade thon', court: 'Thon',   desc: 'Salade composée au thon.', prix: 5.00, photo: 'p:salade-thon' },

      // Soupes
      { id: 'soupe-lentilles', cat: 'soupes', nom: 'Soupe de lentilles', court: 'Lentille', desc: 'Servie bien chaude.', prix: 5.00, photo: 'p:soupe-lentilles' },
      { id: 'soupe-poulet',    cat: 'soupes', nom: 'Soupe au poulet', court: 'Poulet',    desc: 'Servie bien chaude.', prix: 5.00, photo: 'p:soupe-poulet' },

      // Desserts
      { id: 'base-chantilly', cat: 'desserts', nom: 'Dessert à composer', desc: 'Une base avec chantilly : gaufre, pancakes, crêpe, milkshake ou croffle. Ajoutez ce que vous voulez.', prix: 3.50, choix: ['base', 'nappage', 'glace', 'gourmandise', 'fruitFrais', 'fruitSec'], photo: 'p:gaufre' },
      { id: 'tarte-daim',     cat: 'desserts', nom: 'Tarte au Daim',    desc: 'La part.', prix: 2.50, photo: 'p:tarte-daim' },
      { id: 'tiramisu',       cat: 'desserts', nom: 'Tiramisu',         desc: 'Le pot. Nutella et spéculoos, Oreo et Nutella, ou caramel et spéculoos.', prix: 3.00, choix: ['tiramisu'], photo: 'p:tiramisu' },

      // Boissons
      { id: 'boisson-33', cat: 'boissons', nom: 'Boisson 33 cl', court: '33 cl',  desc: 'Au choix : Coca-Cola, Fanta, Orangina, Sprite, Ice Tea, Oasis, Perrier…', prix: 1.50, choix: ['boisson33'], photo: 'p:canette' },
      { id: 'boisson-15', cat: 'boissons', nom: 'Boisson 1,5 L', court: '1,5 L',  desc: 'La bouteille au choix, pour partager.', prix: 3.50, choix: ['boisson15'], photo: 'p:bouteille' },
      { id: 'bubble-tea', cat: 'boissons', rose: true, nom: 'Bubble tea',     desc: 'Thé vert ou noir, sirop et perles au choix.', prix: 5.00, choix: ['the', 'sirop', 'boba'], photo: 'p:bubble-tea' },
    ],

    /* Plats proposés dans le bloc « Une idée ? » */
    incontournables: ['jumeaux', 'riz-crousty', 'big-m', 'kebab', 'assiette-3'],
  };

  const G = window.GRILLHOUSE;
  const auMenu = G.produits.filter(p => p.cat === 'sandwichs' || p.cat === 'burgers');
  G.choix.jumeaux.liste = auMenu.map(p => p.nom);
  G.choix.jumeaux.groupes = [['Burgers', 'burgers'], ['Sandwichs', 'sandwichs']].map(([titre, cat]) => [titre, auMenu.filter(p => p.cat === cat).map(p => p.nom)]);
  /* Le Mix demande ses 2 viandes et le Country sa garniture, aussi quand ils sont pris dans le Menu Jumeaux */
  G.choix.jumeaux.suite = Object.fromEntries(auMenu
    .map(p => [p.nom, p.choix.filter(c => c !== 'boissonIncluse' && c !== 'suppViande')])
    .filter(([, choix]) => choix.length));
})();

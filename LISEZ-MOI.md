# Grill House · site internet

Site du fast food Grill House, 24 rue Fleur Bégné, 77130 Montereau-Fault-Yonne.
Site statique (HTML, CSS, JavaScript sans dépendance), hébergé sur GitHub Pages : https://grillhouse.convertweb.fr/ (fichier `CNAME`, réglé dans Settings → Pages → Custom domain). L'ancienne adresse https://convert-web.github.io/GrillHouse/ renvoie automatiquement vers la nouvelle. Pour changer d'adresse, remplacer `https://grillhouse.convertweb.fr/` dans toutes les pages `.html`, `sitemap.xml` et `robots.txt` ; la page `404.html` garde `<base href="/">`.

Le style reprend celui de la carte du restaurant : papier crème, titres rouges condensés, ardoise sombre aux titres jaunes, écriture manuscrite, prix sur pastilles rouges, desserts en rose.

## Modifier la carte, les prix ou les horaires

Tout se fait dans `js/donnees.js` :

- **Réglages** : adresse, téléphone, numéro WhatsApp, horaires, délai de préparation.
- **Produits** : `prix`, `menu` (prix en menu des wraps et des bowls), description, `photo` et `choix` (listes proposées dans la fiche du plat).
- **Choix** :
  - viandes des tacos, bowls et du Mix : kebab, steak, escalope, chicken curry, chicken tandoori, cordon bleu, tenders, nuggets, merguez, kofte ;
  - viandes des assiettes : kebab, steak, tandoori, curry, merguez, kofte ;
  - boisson 33 cl incluse (burgers, sandwichs, tacos), gratiné des tacos (+ 1 €, + 1,50 € pour 3 viandes), viande en plus (+ 2 €, burgers et bowls) ;
  - dessert à composer : 6 bases (waffle cone, waffle cup, 15 mini pancakes, crêpe, milkshake, croffle), nappage + 1 €, glace + 1,50 €, gourmandise + 1 €, fruit frais + 1 €, fruit sec + 0,50 € ;
  - bubble tea : thé, sirop et perles.

Après une modification, changer `?v=20261213b` dans les 5 fichiers HTML pour forcer la mise à jour chez les visiteurs.

## Comment le client commande

Le client compose son panier, choisit ses viandes, sa boisson et son heure de retrait, et la commande part toute écrite sur WhatsApp. Il paie au comptoir.

**Numéro WhatsApp** : pour la démonstration, c'est celui de ConvertWEB (07 63 67 61 91). À la signature, mettre le **mobile du restaurant** dans `whatsapp: '336…'` (format international, sans +).

## Points à vérifier avec le gérant

1. **Nom** : la carte est signée « Jumeaux Factory » (c'est aussi le nom sur Uber Eats), la fiche Google dit « Grill house ». Quel nom afficher ?
2. **Prix et plats** : recopiés des photos de la carte publiées sur Google. Tout faire valider.
3. **Téléphone du restaurant** : introuvable en ligne, donc pas de bouton « Appeler ». Le renseigner dans `telephone` et `telephoneIntl`.
4. **Sauces** : la carte ne les liste pas. Le client écrit la sienne (bowls). Donner la liste pour en faire des boutons.
5. **Boissons 33 cl** : la carte montre Coca-Cola et Lipton Ice Tea ; le client écrit son choix. Donner la liste complète.
6. **Menus des wraps et des bowls** (7,50 €) : que contient le menu (frites, boisson) ?
7. **Viande en plus (+ 2 €)** : affichée pour les burgers et les bowls, comme sur la carte. Vaut-elle aussi pour d'autres plats ?
8. **Réseaux sociaux** : la carte affiche Facebook, Instagram et Snapchat. Donner les liens pour les ajouter au site.
9. **Note Google** : 4,6/5 sur 33 avis (décembre 2026). À mettre à jour.
10. **Société** (mentions légales) : raison sociale, SIREN, gérant, e-mail à compléter.
11. **Uber Eats** : si le restaurant y est (« Jumeaux Factory »), ajouter le lien dans `uberEats`.
12. **Photos** : illustrations (images générées avec Canva, quelques images Unsplash). De vraies photos des plats rendront le site encore plus fort.

## Mesure d'audience

Optionnelle, sans cookie (GoatCounter) : mettre le code du compte dans `analytics.goatcounter`.

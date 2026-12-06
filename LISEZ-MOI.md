# Grill House · site internet

Site du fast food Grill House, 24 rue Fleur Bégné, 77130 Montereau-Fault-Yonne.
Site statique (HTML, CSS, JavaScript sans dépendance), hébergé sur GitHub Pages : https://convert-web.github.io/GrillHouse/

## Modifier la carte, les prix ou les horaires

Tout se fait dans `js/donnees.js` :

- **Réglages** : adresse, téléphone, numéro WhatsApp, horaires, délai de préparation.
- **Produits** : `prix`, description, `photo` (illustration) et `choix` (listes proposées dans la fiche du plat).
- **Choix** : viandes (1, 2 ou 3 au choix parmi kebab, steak, tandoori, curry, merguez, kofte), sauce, garniture du Country, sandwich ou burger du menu Jumeaux, suppléments des desserts (nappage + 1 €, glace + 1,50 €, gourmandise + 1 €, fruit frais + 1 €, fruit sec + 0,50 €), boissons et bubble tea.

Après une modification, changer `?v=20261206b` dans les 5 fichiers HTML pour forcer la mise à jour chez les visiteurs.

## Comment le client commande

Le client compose son panier, choisit ses viandes et son heure de retrait, et la commande part toute écrite sur WhatsApp. Il paie au comptoir.

**Numéro WhatsApp** : pour la démonstration, c'est celui de ConvertWEB (07 63 67 61 91). À la signature, mettre le **mobile du restaurant** dans `whatsapp: '336…'` (format international, sans +).

## Points à vérifier avec le gérant

1. **Prix et plats** : recopiés de la transcription des photos de la carte publiées par des clients. La carte a pu changer : tout faire valider.
2. **Téléphone du restaurant** : introuvable en ligne. Le site n'affiche donc aucun bouton « Appeler ». Le renseigner dans `telephone` et `telephoneIntl`.
3. **Liste des viandes** : celle de l'assiette (kebab, steak, tandoori, curry, merguez, kofte) est reprise pour les tacos, les bowls et le Mix. À confirmer.
4. **Sauces** : la carte ne les liste pas. Le client écrit la sienne (bowls). Donner la liste pour en faire des boutons.
5. **Desserts « Base + chantilly »** : les 6 bases ne sont pas sur la carte. À donner pour les proposer en boutons.
6. **Boissons 33 cl et 1,5 L** : marques non précisées. Le client écrit la sienne.
7. **Note Google** : 4,6/5 sur 33 avis (fiche restaurants-de-france.fr, décembre 2026). À mettre à jour.
8. **Société** (mentions légales) : raison sociale, SIREN, gérant, e-mail à compléter.
9. **Uber Eats** : un restaurant « Jumeaux Factory » sur Uber Eats propose des plats aux mêmes noms (Big M, Suprême, Spécial Escalope, wrap chèvre, bowl blé, tacos 1 à 3 viandes). C'est peut-être le même restaurant : à demander. Si oui, ajouter le lien dans `uberEats`.
10. **Photos** : illustrations (images générées avec Canva, et quelques images Unsplash). Les soupes, le bowl blé, le dessert à composer et le bubble tea ont leur propre photo générée. De vraies photos des plats du restaurant rendront le site encore plus fort.

## Mesure d'audience

Optionnelle, sans cookie (GoatCounter) : mettre le code du compte dans `analytics.goatcounter`.

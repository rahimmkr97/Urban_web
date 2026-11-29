# Urban Drip — boutique en ligne

Site e-commerce de sneakers pour **Urban Drip** (Bou Ismail, Tipaza) : commande en ligne avec paiement à la livraison, livraison 58 wilayas, et espace admin pour gérer les modèles et les commandes.

Site 100 % statique (HTML + JavaScript, sans serveur ni installation). Les données sont dans **Firebase** (Firestore + Authentication).

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La boutique : catégories Homme / Femme, fiches produits, panier, commande |
| `admin.html` | L'espace admin : commandes (statuts, stock), modèles (photos, pointures, stock, « plus demandés »), marques, bannières et tarifs de livraison |
| `config.js` | **Les réglages** : WhatsApp, Firebase, prix de livraison. C'est le seul fichier à modifier |
| `shop-data.js` | Les 8 modèles de départ et la connexion à Firebase |

## Mise en ligne avec GitHub Pages

1. Créez un dépôt sur GitHub et envoyez-y tous les fichiers de ce dossier.
2. Dans le dépôt : **Settings → Pages → Source : Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Le site est en ligne après une minute à l'adresse `https://<votre-compte>.github.io/<dépôt>/`.
4. Pour utiliser **urbandripdz.com** : Settings → Pages → Custom domain, puis chez votre registrar ajoutez les enregistrements DNS indiqués par GitHub.

L'admin est sur `/admin.html` (il n'est pas lié depuis la boutique).

## Configurer Firebase (une seule fois)

1. Ouvrez [console.firebase.google.com](https://console.firebase.google.com) et créez un projet (ou utilisez celui de l'application Urban Drip).
2. **Firestore Database** → Créer une base de données.
3. **Authentication** → Méthode de connexion → activer **E-mail/Mot de passe**, puis **Utilisateurs → Ajouter un utilisateur** (le compte admin).
4. **Paramètres du projet → Vos applications → Web** : copiez `projectId` et `apiKey` dans `config.js`.
5. **Firestore → Règles** : collez les règles écrites en bas de `config.js`, en remplaçant l'e-mail par celui du compte admin. Publiez.
6. Ouvrez `admin.html`, connectez-vous, puis cliquez **Importer les 8 modèles** (ou ajoutez vos modèles). Dans l'onglet **Marques**, cliquez **Créer à partir des modèles** puis ajoutez une photo à chaque marque.

La clé `apiKey` de Firebase n'est pas un secret : elle peut être publique sur GitHub. La sécurité vient des **règles Firestore** (seul l'admin peut modifier les modèles et voir les commandes).

Sans Firebase, la boutique affiche les 8 modèles de départ, les commandes partent sur WhatsApp, et l'admin s'ouvre en mode démo.

## À faire avant l'ouverture

- Dans l'admin, onglet **Livraison** : cliquez **Coller les tarifs E-COM**, collez le tableau des tarifs de votre compte E-COM Delivery, vérifiez, puis **Enregistrer**. Le client voit alors le prix exact de sa wilaya.
- Vérifier la **catégorie** (Homme / Femme / Mixte) de chaque modèle dans l'admin.

## Collections Firestore

- `products` — un document par modèle (nom, marque, catégorie, prix, pointures + stock, miniature)
- `settings/delivery` — les tarifs de livraison E-COM par wilaya (domicile, bureau)
- `slides` — les bannières qui défilent en haut de la boutique (photo ordinateur, photo téléphone, titre, texte, bouton, lien, ordre)
- `brands` — les marques de « Nos marques » (nom, photo, couleur, ordre)
- `productPhotos` — les photos de chaque modèle (même identifiant que le modèle)
- `orders` — les commandes de la boutique (statut : nouvelle, confirmee, expediee, livree, retour, annulee)

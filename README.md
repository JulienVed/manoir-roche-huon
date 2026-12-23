# Manoir de la Roche-Huon

Site de présentation du manoir de la Roche-Huon, à Bégard (Côtes-d'Armor) : histoire et sources, visite en relief, plans, généalogie, carte de la seigneurie et campagne de restauration.

Le site est fait de fichiers simples. Il n'y a rien à installer ni à compiler : ouvrez `index.html` dans un navigateur.

## Modifier le site

| Pour… | Ouvrir | Chercher |
|---|---|---|
| ajouter une nouvelle | `journal.html` | le modèle placé en commentaire, en haut de la liste |
| mettre à jour la collecte | `index.html` | `data-don="7560"` (le mur de pierres), puis `7 560 € donnés` et `width:13.7%` juste en dessous |
| ajouter une source | `sources.html` | la fin de la liste « Documents consultés » |
| ajouter une adresse de contact | `journal.html` | le commentaire `CONTACT` |

Le montant figure aussi dans `en.html` et dans le journal.

## Les fichiers

- `index.html` et `accueil.js` : l'accueil, l'entrée par le porche, le mur de 550 pierres.
- `visite.js` et `visite-donnees.js` : la maquette en relief et ses données (relief, plans, photographies).
- `style.css` et `polices/` : la mise en page et les caractères.
- les pages : `histoire` est dans l'accueil ; puis `images`, `actes`, `1789`, `seigneurie`, `familles`, `sceaux`, `voisins`, `recherche`, `sources`, `journal`, `gwerz`, et deux résumés, `en` et `br`.
- `images/` : photographies, plans, fac-similés et lavis tirés de la maquette.

## Publier avec GitHub Pages

Dans le dépôt : *Settings*, puis *Pages*, puis *Deploy from a branch*, branche `main`, dossier `/ (root)`. Avec un compte gratuit, le dépôt doit être public. Le site paraît alors à l'adresse `https://julienved.github.io/manoir-roche-huon/`. Si vous changez de compte ou de nom de dépôt, corrigez cette adresse dans la balise `og:image` de `index.html` : c'est l'image qui paraît quand on partage le lien.

## Droits

Les images ont chacune leur licence, indiquée dans `sources.html`, partie « Crédits et réutilisation ». Les caractères Jacques Francois et Alegreya Sans sont sous licence SIL OFL 1.1.

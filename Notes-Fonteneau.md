# Fonteneau · Note de livraison

## Consultation

Ouvrir `Fonteneau/index.html` dans un navigateur. La maquette fonctionne hors ligne. Pour GitHub Pages, extraire les fichiers de `Fonteneau.zip` à la racine de publication du dépôt, en gardant le dossier `assets`. La maquette ne nécessite aucune compilation. Elle n’a pas été mise en ligne.

Le formulaire de démonstration vérifie le nom, l’adresse e-mail et le message dans le navigateur. Il n’envoie aucune demande. Les liens téléphone et e-mail utilisent les coordonnées réelles et ouvrent les applications de l’appareil. Les neuf pages portent la directive `noindex, nofollow` et le texte de démonstration d’Elypse.

## Points à confirmer avec Fonteneau

- **Direction actuelle** — [La société](https://sarl-fonteneau.fr.gd/La-soci-e2-t-e2-.htm) nomme Geoffrey Fonteneau comme gérant et Clément Hudelle comme associé. Vérifier l’orthographe, les fonctions actuelles et l’accord de publication. Ces noms ne figurent pas sur la maquette.
- **Identité visuelle** — obtenir le fichier haute définition du logo et faire valider le monogramme et le lettrage proposés. Le logo d’origine est présenté dans les archives de la page L’atelier.
- **Photographies** — confirmer les droits sur la bannière et les deux images historiques. Obtenir des photographies de chantiers autorisées, avec leur légende. Les grandes images de soudure, de portail et d’escalier sont des illustrations générées par IA.
- **Prestations et accès** — valider la liste des fabrications, les coordonnées, la localisation de l’entrée de l’atelier et les conditions d’accueil.
- **Informations de publication** — vérifier l’identité de l’éditeur, l’immatriculation, le capital social, le numéro de TVA si applicable, la direction de publication et l’hébergement. Compléter les mentions et la politique de confidentialité avec les informations vérifiées.
- **Si un formulaire réel est souhaité** — définir le destinataire, les données nécessaires, les modalités de traitement, la durée de conservation et le contact pour les demandes relatives aux données. Aucun traitement serveur n’est fourni.

## Sources consultées

- [Accueil](https://sarl-fonteneau.fr.gd/Accueil.htm) et [La société](https://sarl-fonteneau.fr.gd/La-soci-e2-t-e2-.htm) pour l’activité, l’implantation et l’année de création.
- [Nos productions](https://sarl-fonteneau.fr.gd/Nos-productions.htm) pour les familles d’ouvrages. Les anciennes galeries externes hébergées chez Orange n’ont pas livré d’images exploitables.
- [Plan d’accès](https://sarl-fonteneau.fr.gd/Plan-d-h-acc-e2-s.htm) et [Contact](https://sarl-fonteneau.fr.gd/Contact.htm) pour l’adresse et les moyens de contact.
- [Bannière](https://img.webme.com/pic/s/sarl-fonteneau/baniere.jpg), [serrure](https://img.webme.com/pic/s/sarl-fonteneau/serrure.jpg) et [soudure](https://img.webme.com/pic/s/sarl-fonteneau/soud.jpg) conservées localement dans leur format d’origine.
- Les polices Anton et DM Sans sont hébergées localement avec leurs licences. Le site de référence Eco Littoral Chauffage Animated est resté intact.

## Contrôles réalisés

Test local dans Chrome avec Playwright. Les neuf pages ont été vérifiées à 360, 390, 412, 540, 768, 1 001, 1 280 et 1 440 px de large. Aucun débordement horizontal, lien interne sans cible, image cassée ou erreur de console sur les pages chargées normalement. Contrôles automatisés axe-core à 360 et 1 440 px, complétés par des essais du menu au clavier, de la galerie, du défilement, du mouvement réduit et du formulaire sans requête réseau. Les trois formes du tracé ont été contrôlées à 360 et 1 280 px.

La page 404 a été testée avec quatre adresses inexistantes simulées sous un chemin de projet GitHub Pages de type `utilisateur.github.io/depot/`. Les essais utilisent des tailles d’écran simulées dans Chrome. Un contrôle sur appareils physiques et sur le domaine définitif reste à faire.

# Historique des propositions de pages

**Statut de la révision : 121 pages actives.** Les 16 pages prioritaires et les 3 pages techniques sont créées. Les autres propositions restent à étudier. Les décomptes et formulations ci-dessous décrivent le dossier avant correction. Voir [le rapport de révision](../RAPPORT-DE-REVISION.txt).

**102 pages existantes, 33 propositions.** Les 11 plans ci-dessous portent sur les maquettes locales. Aucun ajout HTML n’a été réalisé. Les priorités reposent sur les parcours des visiteurs et le contenu disponible. Elles pourront évoluer avec les demandes réelles reçues par les entreprises.

## Par où commencer ?

Je commencerais par trois pages dont l’utilité peut être testée directement avec les outils et les contenus existants.

1. **Les Rondins de Sologne** — Le client connaît la surface de son massif. Un calculateur lui permettrait de passer de cette surface à un volume de copeaux pour sa demande de prix.
2. **Scierie Francru** — Le configurateur suppose déjà que le visiteur veut une caisse. Un comparatif l’aiderait à choisir entre caisse et palette avant de saisir des dimensions.
3. **Amossé** — En cas de panne, le visiteur pourrait appeler depuis une page unique, même s’il ignore quel métier contacter.

## Un plan par entreprise

Chaque lien ouvre le fichier Markdown de l’entreprise. Les noms de fichiers proposés y figurent en texte. Les liens vers des pages HTML permettent de vérifier ce qui existe déjà.

| Site et plan détaillé | Pages actuelles | Ajouts envisagés | Première page recommandée |
| --- | ---: | ---: | --- |
| [Fonteneau](Fonteneau.md) | 9 | 3 | Portails et clôtures sur mesure |
| [Karadag & Fils](Karadag-et-Fils.md) | 10 | 2 | Crépissage et ravalement, si l’entreprise accepte une façade seule |
| [Scierie Perrin](Scierie-Perrin.md) | 10 | 3 | Liste de débit à préparer et imprimer |
| [Les Rondins de Sologne](Les-Rondins-de-Sologne.md) | 9 | 3 | Calcul du volume de paillage |
| [Mickaël Paysage](Mickael-Paysage.md) | 8 | 3 | Pelouse par semis ou en plaques |
| [Amossé](Amosse.md) | 10 | 3 | Dépannage à Mésanger |
| [Lor Concept Toiture](Lor-Concept-Toiture.md) | 10 | 2 | Zinguerie, gouttières et cheminées |
| [Bidal Toiture](Bidal-Toiture.md) | 11 | 2 | Pose de fenêtres de toit |
| [Scierie Francru](Scierie-Francru.md) | 11 | 3 | Choisir entre caisse et palette |
| [Doubs-Jura Échafaudages](Doubs-Jura-Echafaudages.md) | 9 | 3 | Préparer une demande de location avec montage |
| [Éco Littoral Chauffage](Eco_Littoral_Chauffage_Animated.md) | 5 | 6 | Préparer un projet de chauffage |
| **Total** | **102** | **33** | |

## Ordre de création

| Priorité | Nombre | Décision |
| --- | ---: | --- |
| Haute | 16 | Préparer les contenus en premier. Confirmer le périmètre de chaque prestation avant de la présenter. |
| Secondaire | 8 | Approfondir ces sujets seulement si les informations obtenues justifient une page autonome. |
| Conditionnelle | 6 | Attendre les références, profils produits, conditions de livraison ou photographies indiqués dans le plan. |
| Avant publication | 3 | Prévoir pour Éco Littoral les mentions légales, la confidentialité et la page 404. |

Les pages techniques font partie du décompte. Les 33 propositions incluent des alternatives conditionnelles. Si un sujet tient en un paragraphe, enrichir la page actuelle suffira.

## Points à traiter lors de la prochaine passe

- **Correction indépendante des nouvelles pages.** Une expression de génération de logo apparaît encore en clair sur quatre pages de mentions légales. Vérifier [Karadag](../Karadag-et-Fils/mentions-legales.html), [Les Rondins](../Les-Rondins-de-Sologne/mentions-legales.html), [Mickaël](../Mickael-Paysage/mentions-legales.html) et [Perrin](../Scierie-Perrin/mentions-legales.html). Retirer ce fragment et contrôler l’origine du visuel prévu dans chaque cas.
- **Adresses historiques.** Vérifier les liens existants vers `sanitaire.html` pour Amossé. Pour Bidal, la création de `pose-fenetre-de-toit.html` modifierait la redirection prévue dans les [notes de lancement](../Bidal-SEO/Lancement.md).
- **Navigation.** Ajouter les liens au moment où le visiteur en a besoin dans le parcours métier. Garder un accès direct au téléphone. Éviter de multiplier les entrées du menu principal et les pages identiques par commune.
- **Recherche et partage.** Pour chaque future page, rédiger un titre et une description propres au sujet. Répondre à la question du visiteur en texte accessible, même si un dessin interactif accompagne la réponse. Faire correspondre les données structurées aux informations vérifiées visibles sur la page.
- **Maquettes et production.** Maintenir le pied de page Elypse, les formulaires de démonstration et `noindex, nofollow`. Réserver les URL canoniques et les ajouts au sitemap au domaine de production validé. Exclure la page 404. Tester les liens, le clavier, la largeur de 360 px et la réduction des animations avant de recréer les ZIP.

[Galerie locale](../index.html) · [Briefs](../prompts.txt) · [Guide de reprise](../AGENTS.md)

// TOUR DE CONTRÔLE — points de raccordement préparés entre ce client web et le futur
// logiciel d'administration de l'équipe. Rien n'est connecté aujourd'hui : chaque adresse
// vaut `null`. Renseigner une adresse active ce raccordement indépendamment des autres.
//
// Statut vérifié lors de l'audit (26 novembre 2026) : le dépôt « Test-control » existe et
// expose une vraie API (/api/catalog, /api/orders, /api/publications, /api/settings) adossée
// à Supabase, mais son correctif de branchement (public/branchement/app-tropicaura.patch)
// cible le dépôt « app-tropicaura » à un ancien commit, pas le dépôt « Test-app-tropicaura »
// pris comme référence principale pour cette reconstruction. Aucun des deux dépôts client
// ne lit aujourd'hui une adresse d'API réelle : CATALOG_ENDPOINT, TEAM_ENDPOINT,
// CONTROL_ENDPOINT et VIDEOS_ENDPOINT y valent tous `null`. Ce fichier reprend donc le même
// état, honnêtement : aucune adresse n'est inventée ici non plus.

export const CATALOG_ENDPOINT: string | null = null;
export const TEAM_ENDPOINT: string | null = null;
export const CONTROL_ENDPOINT: string | null = null;
export const VIDEOS_ENDPOINT: string | null = null;

export type ControlLink = {
  id: string;
  label: string;
  scope: string;
  endpoint: string | null;
  connected: boolean;
};

export const CONTROL_LINKS: ControlLink[] = [
  {
    id: 'catalogue',
    label: 'Catalogue',
    scope: 'Produits, photos, prix par pays, unités, formats/emballages, offres professionnelles et règles de quantité.',
    endpoint: CATALOG_ENDPOINT,
    connected: !!CATALOG_ENDPOINT,
  },
  {
    id: 'demandes',
    label: 'Commandes et demandes professionnelles',
    scope: 'Réception des commandes particuliers et des demandes grossistes/importateurs par le logiciel de l’équipe.',
    endpoint: TEAM_ENDPOINT,
    connected: !!TEAM_ENDPOINT,
  },
  {
    id: 'profils',
    label: 'Profils et comptes',
    scope: 'Référentiel des profils (particulier, grossiste, importateur), coordonnées et droits.',
    endpoint: CONTROL_ENDPOINT,
    connected: !!CONTROL_ENDPOINT,
  },
  {
    id: 'videos',
    label: 'Publications de l’équipe',
    scope: 'Vidéos et publications photo (espace « Découvrir ») ; vues, j’aime et commentaires.',
    endpoint: VIDEOS_ENDPOINT,
    connected: !!VIDEOS_ENDPOINT,
  },
];

export const PACKAGING_HINTS = ['Carton', 'Sachet', 'Box', 'Pot', 'Barquette', 'Filet', 'Vrac'];

/**
 * Partie « suivi » du dictionnaire (référence française) : suivi de commande (scène, étapes,
 * livreur, avis), suivi des demandes pros, campagne agricole.
 * Les identifiants (statuts, étapes) sont ceux de la tour : seuls les libellés changent.
 */
export const suivi = {
  /** Libellés courts des étapes (pastilles et ligne d'étapes). */
  steps: { attente: 'En validation', confirmee: 'Validée', preparation: 'Préparation', expediee: 'En route', livree: 'Livrée', annulee: 'Annulée' },
  /** Étape « En route » selon le transport, sur la ligne d'étapes de la scène. */
  transit: { moto: 'En route', avion: 'En vol', bateau: 'En mer' },
  stepsLabel: 'Étapes de la commande',
  stepOf: (step: number, total: number, label: string) => `Étape ${step} sur ${total} : ${label}`,
  /** Grand titre de l'étape en cours. */
  titles: {
    attente: 'En validation',
    attentePro: 'Demande en cours',
    confirmee: 'Commande validée',
    preparation: 'En préparation',
    moto: 'Votre livreur est en route',
    avion: 'Votre commande est en vol',
    bateau: 'Votre commande est en mer',
    livree: 'Commande livrée',
    annulee: 'Commande annulée',
  },
  /**
   * Phrase sous le titre, hors français : le message de l'équipe arrive de la tour en français,
   * on affiche à sa place cette phrase construite depuis le statut.
   */
  notices: {
    attente: 'Nous vérifions votre commande. Vous serez prévenu dès qu’elle sera validée.',
    confirmee: 'Votre commande est validée. Nous allons la préparer.',
    preparation: 'Nous préparons vos produits avec soin.',
    moto: 'Votre livreur arrive avec votre commande.',
    avion: 'Votre commande voyage par avion.',
    bateau: 'Votre commande voyage par bateau.',
    livree: 'Votre commande est arrivée. Bonne dégustation !',
    annulee: 'Votre commande a été annulée.',
  },
  /** Marque d'encre sur l'étiquette de la cagette et de la porte (en capitales, court). */
  stampValidated: 'VALIDÉ',
  stampDelivered: 'LIVRÉ',
  offline: 'Hors connexion',
  cue: 'Voir ma commande',
  courierTitle: 'Votre livreur',
  courierEta: (min: number) => `Arrive dans ~${min} min`,
  call: 'Appeler',
  noteLabel: 'Note pour le livreur',
  notePlaceholder: 'Code du portail, étage, repère…',
  noteSaved: 'Enregistrée',
  noteError: 'Envoi impossible, réessayez',
  save: 'Enregistrer',
  ratingDialog: 'Noter la livraison',
  ratingTitle: 'Comment s’est passée la livraison ?',
  ratingGroup: 'Note sur 5',
  ratingStar: (n: number) => (n === 1 ? '1 étoile' : `${n} étoiles`),
  ratingPlaceholder: 'Un mot pour le livreur (facultatif)',
  ratingComment: 'Commentaire',
  ratingError: 'Envoi impossible, réessayez.',
  later: 'Plus tard',
  send: 'Envoyer',
  /** Étapes d'une commande telles que les nomme la tour (lib/follow.ts). */
  orderSteps: { attente: 'En validation', confirmee: 'Confirmée', preparation: 'En préparation', expediee: 'Expédiée', livree: 'Livrée' },
  /** Valeurs par défaut quand la tour n'en donne pas. */
  fallbackClient: 'Client',
  fallbackVideo: 'Vidéo',
  pro: {
    /** Étapes d'une demande pro (identifiants de la tour, shared/orders.js). */
    steps: { interet: 'Demande reçue', contacte: 'Contacté', discussion: 'En discussion', contrat: 'Contrat conclu', preparation: 'Préparation', livraison: 'En livraison', livree: 'Livrée', annulee: 'Sans suite' },
    /** Où en est la demande, et ce qui vient ensuite. */
    now: {
      interet: { title: 'Nous avons votre demande', text: 'Notre équipe la lit, puis vous écrit sur WhatsApp. Rien n’est payé ici.' },
      contacte: { title: 'Nous vous avons écrit', text: 'Regardez vos messages WhatsApp et répondez-nous pour avancer.' },
      discussion: { title: 'Nous discutons avec vous', text: 'Quantités, prix, transport et paiement se règlent avec notre équipe sur WhatsApp.' },
      contrat: { title: 'Le contrat est conclu', text: 'Votre commande est ferme. La préparation commence.' },
      preparation: { title: 'Nous préparons votre commande', text: 'Calibrage, conditionnement et documents.' },
      livraison: { title: 'Votre commande est en route', text: 'Elle voyage selon les conditions de votre contrat.' },
      livree: { title: 'Votre commande est livrée', text: 'Merci de votre confiance.' },
      annulee: { title: 'Demande classée sans suite', text: 'Vous pouvez envoyer une nouvelle demande quand vous voulez.' },
    },
    sentOn: (ref: string, day: string) => `${ref} · envoyée le ${day}`,
    writeTo: 'Nous vous écrivons au',
    numberMissing: 'Numéro manquant',
    edit: 'Modifier',
    add: 'Ajouter',
    whatsappLabel: 'Votre numéro WhatsApp',
    sending: 'Envoi…',
    errPhone: 'Indiquez un numéro avec l’indicatif du pays.',
    errSend: 'Le numéro n’a pas pu être envoyé. Vérifiez la connexion, puis réessayez.',
    saved: 'Numéro enregistré : nous vous écrirons là',
    asked: 'Ce que vous demandez',
    estimate: 'Estimation',
    again: 'Refaire cette demande',
    stepsOf: (ref: string) => `Étapes de la demande ${ref}`,
  },
  /** Campagne agricole (fiche produit pro, cartes du catalogue). Les dates arrivent déjà écrites. */
  campaign: {
    range: (from: string, to: string) => `Du ${from} au ${to}`,
    startsOn: (day: string) => `À partir du ${day}`,
    since: (day: string) => `Depuis le ${day}`,
    until: (day: string) => `Jusqu’au ${day}`,
    /** Texte à côté du grand nombre de jours (le nombre n'y figure pas). */
    daysToStart: (n: number) => (n === 1 ? 'jour avant le début de la campagne' : 'jours avant le début de la campagne'),
    daysToEnd: (n: number) => (n === 1 ? 'jour avant la fin de la campagne' : 'jours avant la fin de la campagne'),
    coming: 'La campagne arrive',
    running: 'Campagne en cours',
    inDays: (n: number) => (n === 1 ? 'Dans 1 jour' : `Dans ${n} jours`),
  },
};

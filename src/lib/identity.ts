/** Numéro de téléphone avec l'indicatif du pays. */
export const isPhone = (v: string) => /^\+\d{8,15}$/.test(v.replace(/[\s.()-]/g, ''));

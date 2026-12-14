import type { ProCertificate, ProDoc } from './tower';

/** Certificats à montrer : jamais un certificat expiré. Ancienne fiche : badge seul, sans document. */
export function certificatesOf(pro: ProDoc): ProCertificate[] {
  const today = new Date().toISOString().slice(0, 10);
  const list = (pro.certificates ?? []).filter((c) => c.name && (!c.until || c.until >= today));
  return list.length > 0 || (pro.certificates ?? []).length > 0 || !pro.globalgap ? list : [{ name: 'GlobalG.A.P', number: '', holder: '', until: null, image: '' }];
}

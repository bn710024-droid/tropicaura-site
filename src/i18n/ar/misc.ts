import type { Dict } from '../fr';

const rules = new Intl.PluralRules('ar');
/** « 3 منتجات », « 11 منتجًا »… */
const products = (n: number) => {
  const r = rules.select(n);
  if (r === 'one') return 'منتج واحد';
  if (r === 'two') return 'منتجان';
  if (r === 'few') return `${n} منتجات`;
  if (r === 'many') return `${n} منتجًا`;
  return `${n} منتج`;
};

export const misc: Dict['misc'] = {
  closeEsc: 'إغلاق (Esc)',
  follow: 'تتبّع',
  notifications: {
    title: 'الإشعارات',
    unread: (n) => {
      const r = rules.select(n);
      if (r === 'one') return 'الإشعارات، إشعار واحد غير مقروء';
      if (r === 'two') return 'الإشعارات، إشعاران غير مقروءين';
      if (r === 'few') return `الإشعارات، ${n} إشعارات غير مقروءة`;
      return `الإشعارات، ${n} إشعارًا غير مقروء`;
    },
    unreadDot: 'غير مقروء',
    empty: 'لا جديد. ستصلك هنا مراحل طلباتك والعروض والفيديوهات الجديدة.',
    kinds: { commande: 'طلب', offre: 'عرض', video: 'فيديو', photo: 'صورة' },
    orderRef: (ref) => `الطلب ${ref}`,
    requestRef: (ref) => `طلب العرض ${ref}`,
  },
  country: {
    trigger: (name) => `البلد: ${name}. تغيير البلد`,
    hint: 'يحدّد البلد المنتجات والأسعار والعملة.',
    search: 'ابحث عن بلد',
    list: 'البلدان',
    none: 'لا يوجد بلد مطابق.',
  },
  app: {
    phoneLead: 'على الهاتف، يُفتح TROPICAURA في تطبيقه.',
    openApp: 'فتح التطبيق',
    myRequest: 'طلب العرض',
    myCart: 'سلتي',
  },
  store: {
    moreProducts: (first, n) => {
      const r = rules.select(n);
      if (r === 'one') return `${first} + منتج آخر`;
      if (r === 'two') return `${first} + منتجان آخران`;
      return `${first} + ${products(n)} أخرى`;
    },
    productsCount: (n) => products(n),
  },
};

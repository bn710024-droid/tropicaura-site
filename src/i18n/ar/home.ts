import type { Dict } from '../fr';

const rules = new Intl.PluralRules('ar');

export const home: Dict['home'] = {
  market: 'السوق',
  all: 'الكل',
  onSale: 'العروض',
  inSeason: 'في موسمه',
  results: 'النتائج',
  proCatalog: 'كتالوج المحترفين',
  wholeStall: 'كل المعروضات',
  productCount: (n) => {
    const r = rules.select(n);
    if (r === 'one') return 'منتج واحد';
    if (r === 'two') return 'منتجان';
    if (r === 'few') return `${n} منتجات`;
    if (r === 'many') return `${n} منتجًا`;
    return `${n} منتج`;
  },
  loadingCatalog: 'جارٍ تحميل الكتالوج…',
  noMatch: (q) => `لا يوجد منتج يطابق «${q}».`,
  noProductsForCountry: (country) => `لا تتوفر منتجات لهذا البلد بعد (${country}). اختر بلدًا آخر من أعلى الصفحة.`,
  emptyAisle: 'هذا القسم فارغ حاليًا.',
  aisles: 'الأقسام',
  categories: {
    saison: 'في موسمه',
    fruits: 'فواكه',
    legumes: 'خضروات',
    agrumes: 'حمضيات',
    rouges: 'فواكه حمراء',
    exotiques: 'استوائية',
    seches: 'مجففة',
    transformes: 'مصنّعة',
    aromates: 'أعشاب عطرية',
  },
  phone: {
    addedToCart: (name) => `أُضيف ${name} إلى السلة`,
    addedToRequest: (name) => `أُضيف ${name} إلى طلب العرض`,
    addedToFavorites: 'أُضيف إلى مفضلتك',
    wholesaleTitle: 'أسعار الجملة',
    wholesaleBody: 'الحد الأدنى 500 كغ بالشحن الجوي (بشرائح من 500 كغ) أو حاوية واحدة بالشحن البحري (المرجع 22000 كغ، أوروبا).',
    nothingNamed: 'لا شيء بهذا الاسم',
    noMatchCatalog: (q) => `لا يوجد في الكتالوج كله منتج يطابق «${q}».`,
    seeWholeStall: 'عرض كل المعروضات',
  },
  hero: {
    label: 'في الواجهة',
    seeAnnouncement: 'عرض الإعلان',
    announcement: 'إعلان',
    showPoster: (i, n) => `عرض الملصق ${i} من ${n}`,
    previous: 'السابق',
    next: 'التالي',
    seeOffer: 'اكتشف العرض',
    discover: 'اكتشف',
  },
  visitor: {
    welcome: 'مرحبًا بك في TROPICAURA',
    intro: 'أخبرنا من أنت، لنعرض لك الكتالوج والأسعار المناسبة.',
    b2cTitle: 'أنا مستهلك فرد',
    b2cDetail: 'منتجات مجففة ومصنّعة، تصلك حتى باب منزلك.',
    b2bTitle: 'أنا تاجر جملة أو مستورد',
    b2bDetail: 'عروض الشحن الجوي والبحري، أسعار EXW / FOB، طلبات العروض والبرامج.',
    enter: 'ادخل',
  },
};

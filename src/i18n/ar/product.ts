import type { Dict } from '../fr';

const plural = new Intl.PluralRules('ar');

/** « n عنصر » selon les règles de l'arabe (1, 2, 3–10, 11–99, 100+). */
const items = (n: number) => {
  switch (plural.select(n)) {
    case 'one': return 'عنصر واحد';
    case 'two': return 'عنصران';
    case 'few': return `${n} عناصر`;
    case 'many': return `${n} عنصرًا`;
    default: return `${n} عنصر`;
  }
};

const reviews = (n: number) => {
  switch (plural.select(n)) {
    case 'one': return 'تقييم واحد';
    case 'two': return 'تقييمان';
    case 'few': return `${n} تقييمات`;
    case 'many': return `${n} تقييمًا`;
    default: return `${n} تقييم`;
  }
};

export const product: Dict['product'] = {
  favorites: 'المفضلة',
  addFavorite: 'أضف إلى المفضلة',
  removeFavorite: 'أزل من المفضلة',
  addFavoriteOf: (name) => `أضف ${name} إلى المفضلة`,
  removeFavoriteOf: (name) => `أزل ${name} من المفضلة`,
  favAdded: 'أُضيف إلى مفضلتك',
  favRemoved: 'أُزيل من مفضلتك',
  cartWithCount: (label, n) => `${label}، ${items(n)}`,
  seeCart: 'عرض السلة',
  seeRequest: 'اطّلع على طلب العرض',

  nextProduct: 'المنتج التالي',
  prevProduct: 'المنتج السابق',
  nextOf: (name) => `المنتج التالي: ${name}`,
  prevOf: (name) => `المنتج السابق: ${name}`,
  nextInAisle: (name) => `عرض ${name}، المنتج التالي في القسم`,
  prevInAisle: (name) => `عرض ${name}، المنتج السابق في القسم`,
  otherProducts: 'منتجات أخرى',
  sameAisle: 'من القسم نفسه',

  about: 'عن المنتج',
  season: 'الموسم',
  inBox: 'في الصندوق',
  backToBox: 'العودة إلى الصندوق',
  bio: 'عضوي',
  demo: 'عرض توضيحي',
  reviews,
  notFound: {
    title: 'المنتج غير موجود',
    text: 'هذا المنتج غير موجود، أو غير متوفر في بلدك الحالي.',
    cta: 'العودة إلى السوق',
  },
  notForPros: 'هذا المنتج غير متاح للمهنيين في الوقت الحالي.',

  quantity: 'الكمية',
  total: 'المجموع',
  toComplete: 'قيد التحديد',
  add: 'أضف',
  addNamed: (name) => `أضف ${name}`,
  addToCartNamed: (name) => `أضف ${name} إلى السلة`,
  addToCart: 'أضف إلى السلة',
  added: 'تمت الإضافة',
  addedToCart: (name) => `أُضيف ${name} إلى السلة`,
  contains: (weight) => `يحتوي على ${weight}`,
  pack: 'العبوة',
  decrease: (label) => `إنقاص، ${label}`,
  increase: (label) => `زيادة، ${label}`,

  formats: {
    title: 'اختر العبوة',
    available: (name) => `العبوات المتوفرة لـ ${name}`,
    initial: 'المنتج سائبًا',
    demoNote: 'عبوات وأسعار للعرض التوضيحي، تُستبدل ببيانات الكتالوج الفعلي.',
  },

  seeProduct: (name) => `عرض صفحة ${name}`,
  inSeasonTag: 'في موسمه',
  rightNow: 'الآن',
  demoData: 'بيانات للعرض التوضيحي، تُستبدل بالكتالوج الفعلي الذي ينشره برج المراقبة.',

  seasonStatus: {
    allYear: 'متوفر طوال العام',
    inSeason: 'في ذروة موسمه',
    out: 'خارج الموسم',
  },
};

import type { Dict } from '../fr';

const rules = new Intl.PluralRules('ar');
const products = (n: number) => {
  const r = rules.select(n);
  return r === 'one' ? 'منتج واحد' : r === 'two' ? 'منتجان' : `${n} ${r === 'few' ? 'منتجات' : r === 'many' ? 'منتجًا' : 'منتج'}`;
};

export const promo: Dict['promo'] = {
  endedTitle: 'انتهى العرض',
  endedLead: 'عادت الأسعار المعتادة. عروض أخرى في الطريق: تابع السوق.',
  backToMarket: 'العودة إلى السوق',
  giftNote: 'هدية واحدة لكل طلب، تُرفق بطردك.',
  promosExcluded: 'المنتجات المخفّضة أصلًا لا تُحتسب.',
  productsOnOffer: 'المنتجات المشمولة بالعرض',
  productsThatCount: 'المنتجات التي تُحتسب',
  products,
  limitedOffer: 'عرض لفترة محدودة',
  left: (time) => `متبقٍّ ${time}`,
  ownPrice: 'سعر ترويجي',
  now: 'الآن',
  box: {
    endedTitle: 'انتهى عرض الصندوق',
    endedLead: 'لم يعد هذا الصندوق متاحًا. صناديق أخرى في الطريق: تابع السوق.',
    inTheBox: 'محتوى الصندوق',
    whole: 'الصندوق كاملًا',
    order: 'اطلب الآن',
    deliveryNext: 'تختار طريقة التوصيل في الخطوة التالية.',
  },
};

import type { Dict } from '../fr';

const rules = new Intl.PluralRules('ar');
/** Nombre + nom accordé selon les règles arabes (un, deux, 3 à 10, 11 à 99, autres). */
const count = (n: number, f: { one: string; two: string; few: string; many: string; other: string }) => {
  const r = rules.select(n);
  return r === 'one' ? f.one : r === 'two' ? f.two : `${n} ${r === 'few' ? f.few : r === 'many' ? f.many : f.other}`;
};

export const cart: Dict['cart'] = {
  title: 'سلتي',
  emptyTitle: 'سلتك فارغة',
  emptyBody: 'مانجو مجففة، مسحوق الباوباب، أزهار الكركديه: ابدأ بما يشتهيه قلبك.',
  emptyCta: 'تصفّح المعروضات',
  summary: 'الملخص',
  subtotal: 'المجموع الفرعي',
  subtotalIn: (currency) => `المجموع الفرعي · ${currency}`,
  transportNext: 'مع النقل أو بدونه: تختار ذلك في الخطوة التالية.',
  order: 'اطلب الآن',
  createToOrder: 'أنشئ حسابي لإتمام الطلب',
  removed: (name) => `أُزيل ${name} من السلة`,
  undo: 'تراجع',
  dockCart: 'سلتي',
  dockRequest: 'طلب العرض الخاص بي',
  dockLabel: (label, n) => `${label}، ${count(n, { one: 'منتج واحد', two: 'منتجان', few: 'منتجات', many: 'منتجًا', other: 'منتج' })}`,
  offers: (n) => count(n, { one: 'عرض واحد', two: 'عرضان', few: 'عروض', many: 'عرضًا', other: 'عرض' }),
  stepper: {
    remove: (qty) => `إزالة ${qty}`,
    decrease: (qty) => `إنقاص الكمية، ${qty}`,
    increase: (qty) => `زيادة الكمية، ${qty}`,
  },
  boxUnit: 'للصندوق',
  friezeLabel: 'تتبّع الطلب',
};

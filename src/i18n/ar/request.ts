import type { Dict } from '../fr';

const rules = new Intl.PluralRules('ar');
/** Nombre + nom accordé selon les règles arabes (un, deux, 3 à 10, 11 à 99, autres). */
const count = (n: number, f: { one: string; two: string; few: string; many: string; other: string }, shown = String(n)) => {
  const r = rules.select(n);
  return r === 'one' ? f.one : r === 'two' ? f.two : `${shown} ${r === 'few' ? f.few : r === 'many' ? f.many : f.other}`;
};
const MODE_BY: Record<string, string> = { avion: ' للشحن الجوي', bateau: ' للشحن البحري', standard: ' للشحن العادي' };

export const request: Dict['request'] = {
  title: 'طلب العرض الخاص بي',
  emptyTitle: 'طلب العرض فارغ',
  emptyBody: 'أضف المنتجات من صفحاتها: ستظهر هنا، ولن يُرسَل شيء قبل أن تقرر الإرسال.',
  emptyCta: 'عرض الكتالوج',
  mode: { avion: 'جوًّا', bateau: 'بحرًا', standard: 'عادي' },
  onRequest: 'عند الطلب',
  minStep: (min, step) => `الحد الأدنى ${min} · بمضاعفات ${step}`,
  removed: (name) => `أُزيل ${name} من طلب العرض`,
  sendFailed: 'تعذّر الإرسال حاليًا. طلبك محفوظ: أعد المحاولة بعد لحظات.',
  sent: (ref) => `أُرسل طلب العرض ${ref} إلى فريقنا`,
  asideLabel: 'إرسال طلب العرض',
  indicative: 'مبلغ تقديري',
  indicativeIn: (currency) => `مبلغ تقديري · ${currency}`,
  unpriced: (n) => `${count(n, { one: 'سطر واحد', two: 'سطران', few: 'أسطر', many: 'سطرًا', other: 'سطر' })} بسعر قيد التأكيد`,
  message: 'رسالة (اختيارية)',
  messagePlaceholder: 'الحجم، التعبئة، تاريخ التسليم…',
  send: (n) => `أرسل طلبي · ${count(n, { one: 'منتج واحد', two: 'منتجان', few: 'منتجات', many: 'منتجًا', other: 'منتج' })}`,
  createToSend: 'أنشئ حسابي للإرسال',
  footWithPhone: (phone) => `لا يُدفع أي شيء هنا. سنراسلك عبر WhatsApp على الرقم ${phone} لتأكيد الأسعار والكميات والنقل.`,
  foot: 'لا يُدفع أي شيء هنا. سنراسلك عبر WhatsApp لتأكيد الأسعار والكميات والنقل.',
  confirm: {
    label: 'تأكيد إرسال طلب العرض',
    title: 'إرسال طلب العرض؟',
    intro: (incoterm) => `شرط التسليم ${incoterm}. راجع القائمة: ستصل إلى فريقنا كما هي.`,
    sending: 'جارٍ الإرسال…',
    confirm: 'تأكيد الإرسال',
  },
  quote: (text) => `«${text}»`,
  qty: {
    kg: (n) => `${n}\u00A0كغ`,
    containers: (c, n) => count(c, { one: 'حاوية واحدة', two: 'حاويتان', few: 'حاويات', many: 'حاوية', other: 'حاوية' }, n),
    perKg: 'للكيلوغرام',
    perContainer: 'للحاوية',
  },
  check: {
    notPositive: (isKg, current) => `أدخل عددًا من ${isKg ? 'الكيلوغرامات' : 'الحاويات'} أكبر من صفر. تبقى الكمية ${current}.`,
    belowMin: (min, mode) => `الحد الأدنى${(mode && MODE_BY[mode]) || ''} هو ${min}: رُفعت الكمية إلى ${min}.`,
    aboveMax: (max) => `حتى ${max} لكل سطر: خُفّضت الكمية إلى ${max}. إذا كنت تحتاج إلى أكثر، فاذكر ذلك في طلبك.`,
    offStep: (typed, step, qty) => `${typed} ليس من مضاعفات ${step}: قُرّبت الكمية إلى ${qty}.`,
    container: (qty) => `لا يمكن تقسيم الحاوية: قُرّبت الكمية إلى ${qty}.`,
  },
  missing: {
    thanks: 'شكرًا، تم تسجيل طلبك.',
    duplicate: 'سبق أن طلبت هذا المنتج: نحن نحتفظ بطلبك.',
    sent: 'أُرسل طلبك إلى فريقنا.',
    comeBack: 'سنعاود التواصل معك فور توفّر هذا المنتج.',
    errorProduct: 'يرجى إدخال اسم المنتج الذي تبحث عنه.',
    errorContact: 'يرجى إدخال رقم هاتف أو بريد إلكتروني لنتواصل معك.',
    title: 'هذا المنتج غير موجود في الكتالوج؟',
    intro: 'أخبرنا بما تبحث عنه: سنتواصل معك فور توفّره.',
    productPlaceholder: 'ما المنتج الذي تبحث عنه؟',
    productLabel: 'المنتج المطلوب',
    detailsPlaceholder: 'تفاصيل (اختياري)',
    detailsLabel: 'تفاصيل',
    name: 'اسمك',
    phone: 'الهاتف',
    emailPlaceholder: 'البريد الإلكتروني (اختياري إذا أدخلت رقم الهاتف)',
    emailLabel: 'البريد الإلكتروني',
    submit: 'أريد أن تتواصلوا معي',
  },
};

import type { Dict } from '../fr';

export const common: Dict['common'] = {
  back: 'رجوع', continue: 'متابعة', close: 'إغلاق', cancel: 'إلغاء', save: 'حفظ', send: 'إرسال', edit: 'تعديل', remove: 'إزالة', seeAll: 'عرض الكل', loading: 'جارٍ التحميل…', optional: 'اختياري.', search: 'بحث', language: 'اللغة', chooseLanguage: 'اختيار اللغة',
  particuliers: 'الأفراد', professionnels: 'المحترفون', grossistesImportateurs: 'تجار الجملة والمستوردون', createAccount: 'إنشاء حسابي', priceOnRequest: 'السعر عند الطلب', priceToComplete: 'السعر قريبًا',
};

export const header: Dict['header'] = {
  homeLabel: 'TROPICAURA، الرئيسية',
  switchToParticuliers: 'الانتقال إلى فضاء الأفراد',
  switchToPros: 'الانتقال إلى فضاء تجار الجملة والمستوردين',
  switchLabel: (current, other) => `${current} — الانتقال إلى فضاء ${other}`,
  otherParticuliers: 'الأفراد',
  otherPros: 'تجار الجملة والمستوردين',
  sections: 'أقسام الموقع', market: 'السوق', videos: 'الفيديوهات', searchPlaceholder: 'بحث', searchLabel: 'ابحث عن فاكهة أو خضار', mainNav: 'التنقل الرئيسي',
  favorites: 'المفضلة', orders: 'الطلبات', proRequestsSent: 'طلباتي المرسلة', profile: 'الملف الشخصي',
};

export const auth: Dict['auth'] = {
  title: 'إنشاء حسابي',
  steps: { 1: 'من أنت', 2: 'معلوماتك', 3: 'طريقة الدخول', 4: 'التوصية' },
  stepOf: (step, total) => `الخطوة ${step} من ${total}`,
  progress: (step, total, title) => `الخطوة ${step} من ${total}: ${title}`,
  accountType: 'نوع الحساب',
  particulier: 'فرد', particulierDetail: 'منتجات مجففة ومصنعة، تُوصَل إلى منزلك.',
  pro: 'محترف', proDetail: 'تاجر جملة أو مستورد: كميات، EXW أو FOB، جوًا أو بحرًا.',
  activity: 'نشاطك', grossiste: 'تاجر جملة', importateur: 'مستورد',
  name: 'اسمك', company: 'الشركة', phone: 'الهاتف', whatsapp: 'واتساب', whatsappHint: 'سنراسلك على هذا الرقم.',
  email: 'البريد الإلكتروني', emailPlaceholder: 'name@example.com', country: 'البلد', countryHint: 'يحدد المنتجات والأسعار والعملة المعروضة.', chooseCountry: 'اختر بلدًا',
  language: 'اللغة', languageHint: 'يظهر الموقع كله ورسائلنا بهذه اللغة. يمكنك تغييرها في أي وقت.',
  loginIntro: 'كيف ستعود إلى حسابك؟ بلا رسائل SMS مدفوعة: يتم الدخول برقمك أو ببريدك الإلكتروني.',
  loginChoice: 'طريقة الدخول', loginPhone: 'رقم الهاتف', loginPhoneDetail: (phone) => `يُعثر على حسابك بالرقم ${phone}.`,
  loginEmail: 'البريد الإلكتروني', loginEmailDetail: 'ببريدك الإلكتروني — بلا تكلفة رسائل SMS.', yourEmail: 'بريدك الإلكتروني',
  shareIntro: 'الخطوة الأخيرة، اختيارية: عرّف أحبّاءك على Tropicaura عبر واتساب — مجانًا.',
  shareButton: 'المشاركة عبر واتساب',
  shareText: (url) => `اكتشف Tropicaura: فواكه وخضروات من السنغال، طازجة ومجففة ومصنعة. ${url}`,
  create: 'إنشاء حسابي',
  errors: {
    name: 'أدخل اسمك.', company: 'أدخل اسم شركتك.',
    phone: 'أدخل رقمًا مع رمز البلد، مثلًا ‎+221 77 123 45 67.',
    country: 'اختر بلدك: العروض والمنتجات تعتمد عليه.',
    email: 'يبدو هذا العنوان غير مكتمل. صحّحه أو اترك الحقل فارغًا.',
    whatsapp: 'أدخل رقم واتساب مع رمز البلد: عليه سنراسلك.',
    loginEmail: 'أدخل بريدًا إلكترونيًا صالحًا لطريقة الدخول هذه.',
  },
};

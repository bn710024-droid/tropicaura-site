import type { Dict } from '../fr';

const days = (n: number) => {
  switch (new Intl.PluralRules('ar').select(n)) {
    case 'one':
      return 'يوم';
    case 'two':
      return 'يومان';
    case 'few':
      return 'أيام';
    default:
      return 'يومًا';
  }
};

export const suivi: Dict['suivi'] = {
  steps: { attente: 'قيد التأكيد', confirmee: 'مؤكَّد', preparation: 'التحضير', expediee: 'في الطريق', livree: 'تم التسليم', annulee: 'ملغى' },
  transit: { moto: 'في الطريق', avion: 'في الجو', bateau: 'في البحر' },
  stepsLabel: 'مراحل الطلب',
  stepOf: (step, total, label) => `المرحلة ${step} من ${total}: ${label}`,
  titles: {
    attente: 'قيد التأكيد',
    attentePro: 'طلب العرض قيد المعالجة',
    confirmee: 'تم تأكيد الطلب',
    preparation: 'قيد التحضير',
    moto: 'المندوب في طريقه إليك',
    avion: 'طلبك في الجو',
    bateau: 'طلبك في البحر',
    livree: 'تم تسليم الطلب',
    annulee: 'تم إلغاء الطلب',
  },
  notices: {
    attente: 'نراجع طلبك الآن، وسنُعلمك فور تأكيده.',
    confirmee: 'تم تأكيد طلبك، وسنبدأ بتحضيره قريبًا.',
    preparation: 'نحضّر منتجاتك بعناية.',
    moto: 'المندوب في طريقه إليك بطلبك.',
    avion: 'طلبك في رحلته جوًّا.',
    bateau: 'طلبك في رحلته بحرًا.',
    livree: 'وصل طلبك. بالهناء والشفاء!',
    annulee: 'تم إلغاء طلبك.',
  },
  stampValidated: 'مؤكَّد',
  stampDelivered: 'تم التسليم',
  offline: 'غير متصل',
  cue: 'عرض طلبي',
  courierTitle: 'مندوب التوصيل',
  courierEta: (min) => `يصل خلال ~${min} دقيقة`,
  call: 'اتصال',
  noteLabel: 'ملاحظة للمندوب',
  notePlaceholder: 'رمز البوابة، الطابق، علامة مميّزة…',
  noteSaved: 'تم الحفظ',
  noteError: 'تعذّر الإرسال، أعد المحاولة',
  save: 'حفظ',
  ratingDialog: 'قيّم التسليم',
  ratingTitle: 'كيف كانت تجربة التسليم؟',
  ratingGroup: 'التقييم من 5',
  ratingStar: (n) => {
    switch (new Intl.PluralRules('ar').select(n)) {
      case 'one':
        return 'نجمة واحدة';
      case 'two':
        return 'نجمتان';
      case 'few':
        return `${n} نجوم`;
      default:
        return `${n} نجمة`;
    }
  },
  ratingPlaceholder: 'كلمة للمندوب (اختياري)',
  ratingComment: 'تعليق',
  ratingError: 'تعذّر الإرسال، أعد المحاولة.',
  later: 'لاحقًا',
  send: 'إرسال',
  orderSteps: { attente: 'قيد التأكيد', confirmee: 'مؤكَّد', preparation: 'قيد التحضير', expediee: 'تم الشحن', livree: 'تم التسليم' },
  fallbackClient: 'عميل',
  fallbackVideo: 'فيديو',
  pro: {
    steps: { interet: 'تم استلام الطلب', contacte: 'تم التواصل', discussion: 'قيد التفاوض', contrat: 'تم إبرام العقد', preparation: 'التحضير', livraison: 'قيد الشحن', livree: 'تم التسليم', annulee: 'مغلق' },
    now: {
      interet: { title: 'استلمنا طلبك', text: 'يطّلع فريقنا عليه، ثم يراسلك عبر WhatsApp. لا يُدفع أي مبلغ هنا.' },
      contacte: { title: 'راسلناك', text: 'تفقّد رسائلك على WhatsApp وردّ علينا لنمضي قدمًا.' },
      discussion: { title: 'نتباحث معك', text: 'الكميات والأسعار والنقل والدفع تُتّفق عليها مع فريقنا عبر WhatsApp.' },
      contrat: { title: 'تم إبرام العقد', text: 'أصبح طلبك نهائيًا، ويبدأ التحضير الآن.' },
      preparation: { title: 'نحضّر طلبك', text: 'الفرز حسب الحجم، والتعبئة، وإعداد المستندات.' },
      livraison: { title: 'طلبك في الطريق', text: 'يُشحن وفق شروط عقدك.' },
      livree: { title: 'تم تسليم طلبك', text: 'شكرًا لثقتك.' },
      annulee: { title: 'أُغلق الطلب دون متابعة', text: 'يمكنك إرسال طلب جديد متى شئت.' },
    },
    sentOn: (ref, day) => `${ref} · أُرسل في ${day}`,
    writeTo: 'نراسلك على الرقم',
    numberMissing: 'الرقم غير موجود',
    edit: 'تعديل',
    add: 'إضافة',
    whatsappLabel: 'رقمك على WhatsApp',
    sending: 'جارٍ الإرسال…',
    errPhone: 'أدخل رقمًا مع رمز الدولة.',
    errSend: 'تعذّر إرسال الرقم. تحقّق من الاتصال، ثم أعد المحاولة.',
    saved: 'تم حفظ الرقم: سنراسلك عليه',
    asked: 'ما تطلبه',
    estimate: 'التقدير',
    again: 'إعادة هذا الطلب',
    stepsOf: (ref) => `مراحل طلب العرض ${ref}`,
  },
  campaign: {
    range: (from, to) => `من ${from} إلى ${to}`,
    startsOn: (day) => `ابتداءً من ${day}`,
    since: (day) => `منذ ${day}`,
    until: (day) => `حتى ${day}`,
    daysToStart: (n) => `${days(n)} على بدء موسم الحصاد`,
    daysToEnd: (n) => `${days(n)} على نهاية موسم الحصاد`,
    coming: 'موسم الحصاد يقترب',
    running: 'موسم الحصاد جارٍ',
    inDays: (n) => {
      switch (new Intl.PluralRules('ar').select(n)) {
        case 'one':
          return 'خلال يوم واحد';
        case 'two':
          return 'خلال يومين';
        case 'few':
          return `خلال ${n} أيام`;
        default:
          return `خلال ${n} يومًا`;
      }
    },
  },
};

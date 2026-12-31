import type {
  ArtistProfileItem,
  CalendarDayHighlight,
  CalendarEventItem,
  EcosystemCardItem,
  FaqItem,
  NavItem,
  OfficialAnnouncement,
  SectionHeaderMeta,
  VenueItem,
} from '../src/types/cms.ts';

export const NEW_OFFICIAL_LOGO_URL = '/assets/brand/mokpro-logo-512.webp';
export const NEW_OFFICIAL_LOGO_HEADER_URL = '/assets/brand/mokpro-logo-256.webp';
export const NEW_OFFICIAL_LOGO_MASTER_URL = '/assets/aistudio/1798712264395_df04d8c1.jpg';
export const NEW_OG_IMAGE_URL = '/assets/brand/mokpro-og.jpg';
export const TAQ_BOSTAN_ENHANCED = '/assets/aistudio/mokpro_hero_taq_bostan_enhanced.png';
export const APP_SHOWCASE_IMG = '/src/assets/images/app_showcase_main_1798562737973.jpg';
export const STUDIO_IMG = '/src/assets/images/about_mok_studio_1798562738700.jpg';
export const ACADEMY_IMG = '/src/assets/images/video_thumb_academy_1798562738329.jpg';
export const THEORY_IMG = '/src/assets/images/video_thumb_theory_1798562738921.jpg';
export const NEWS_RELEASE_IMG = '/src/assets/images/news_thumb_release_1798562738104.jpg';

export const DEFAULT_HOME_SECTION_ORDER: string[] = [
  'hero',
  'announcements',
  'videos',
  'app_intro',
  'exhibitions',
  'groups',
  'organizations',
  'projects',
  'events',
  'activities',
  'houses',
  'clubs',
  'venues',
  'news',
  'artists',
  'feedback',
  'faq',
  'app_cta',
];

export const DEFAULT_PERSIAN_NAV: NavItem[] = [
  { id: 'nav-home', label: { fa: 'خانه', en: 'خانه' }, href: '/', isExternal: false, hidden: false, order: 1 },
  { id: 'nav-videos', label: { fa: 'رسانه و ویدیو', en: 'رسانه و ویدیو' }, href: '/#videos', isExternal: false, hidden: false, order: 2 },
  { id: 'nav-orgs', label: { fa: 'تشکل‌ها و گروه‌ها', en: 'تشکل‌ها و گروه‌ها' }, href: '/#organizations', isExternal: false, hidden: false, order: 3 },
  { id: 'nav-events', label: { fa: 'رویدادها و تقویم', en: 'رویدادها و تقویم' }, href: '/#events', isExternal: false, hidden: false, order: 4 },
  { id: 'nav-houses', label: { fa: 'خانه‌های ساز', en: 'خانه‌های ساز' }, href: '/#houses', isExternal: false, hidden: false, order: 5 },
  { id: 'nav-artists', label: { fa: 'هنرمندان', en: 'هنرمندان' }, href: '/#artists', isExternal: false, hidden: false, order: 6 },
  { id: 'nav-faq', label: { fa: 'پرسش‌های متداول', en: 'پرسش‌های متداول' }, href: '/#faq', isExternal: false, hidden: false, order: 7 },
];

export const DEFAULT_SECTION_META: Record<string, SectionHeaderMeta> = {
  hero: {
    title: 'فراتر از موسیقی، شبکه‌ای برای ساختن آینده موسیقی',
    subtitle:
      'موک پرو درگاه رسمی معرفی اپلیکیشن MOK و اکوسیستم جامعه موسیقی استان کرمانشاه است؛ بستری برای آشنایی با تشکل‌ها، گروه‌نوازی‌ها، نمایشگاه‌ها، رویدادها و خانه‌های تخصصی ساز.',
    ctaLabel: 'نصب اپلیکیشن MOK',
    ctaUrl: '/download',
  },
  announcements: {
    title: 'اطلاعیه‌های رسمی',
    subtitle: 'تازه‌ترین خبرها، فراخوان‌ها و اعلان‌های رسمی پلتفرم MOKPRO و اپلیکیشن MOK.',
  },
  videos: {
    title: 'ویدیوها، گفتگوها و گزارش‌های هنری',
    subtitle: 'منتخب ویدیوهای موسیقی، گفتگو با هنرمندان، گزارش‌های فرهنگی و پشت‌صحنه رویدادها.',
  },
  app_intro: {
    title: 'اپلیکیشن MOK؛ دنیای کامل جامعه موسیقی در دستان شما',
    subtitle:
      'برای مشاهده امکانات کامل، عضویت در تشکل‌ها، پیگیری رویدادها و مشارکت در فعالیت‌های جامعه موسیقی، اپلیکیشن MOK را نصب کنید.',
    ctaLabel: 'دریافت و نصب اپلیکیشن MOK',
    ctaUrl: '/download',
  },
  exhibitions: {
    title: 'نمایشگاه‌های موسیقی',
    subtitle:
      'آشنایی با نمایشگاه‌های تخصصی ساز، کتاب، لوازم جانبی، هنرهای تجسمی و رویدادهای فرهنگی در اپلیکیشن MOK.',
  },
  groups: {
    title: 'گروه‌نوازی‌ها و اجراهای گروهی',
    subtitle:
      'معرفی شاخه‌ها و گروه‌های فعال اجرا و هم‌نوازی در اپلیکیشن MOK؛ از موسیقی کودک و سرود تا کوارتت، پاپ و تلفیقی.',
  },
  organizations: {
    title: 'جامعه موسیقی کرمانشاه را در MOK بشناسید',
    subtitle:
      'از تشکل‌های موسیقی و گروه‌های نوازندگی تا خانه‌های تخصصی سازها و باشگاه‌های موسیقی؛ دنیای گسترده‌ای از فعالیت‌های هنری در اپلیکیشن MOK منتظر شماست.',
  },
  projects: {
    title: 'پروژه‌ها و ابتکارات ویژه',
    subtitle: 'طرح‌ها و سامانه‌های راهبردی موک پرو برای هم‌افزایی، کشف ظرفیت‌ها و توسعه فرهنگی.',
  },
  events: {
    title: 'رویدادها و تقویم موسیقی',
    subtitle:
      'تقویم کامل ماهانه شمسی برای مشاهده برنامه‌ها، کنسرت‌ها، کارگاه‌ها و نمایشگاه‌های موسیقی استان کرمانشاه.',
  },
  activities: {
    title: 'فعالیت‌ها، کارگاه‌ها، آرک موزیک و کلینیک موزیک',
    subtitle: 'مروری بر گستره برنامه‌های تخصصی، آموزشی، پژوهشی و هنری اکوسیستم MOK.',
  },
  houses: {
    title: 'خانه‌های تخصصی نوازندگان و سازها',
    subtitle: 'اجتماعات تخصصی هر ساز برای هم‌اندیشی، تبادل تجربه و رشد هنرجویان و نوازندگان.',
  },
  clubs: {
    title: 'کلوب‌های موسیقی',
    subtitle: 'فضای تخصصی دوستداران و فعالان سبک‌های گوناگون موسیقی در اپلیکیشن MOK.',
  },
  venues: {
    title: 'تالارها و فضاهای اجرای زنده',
    subtitle: 'معرفی سالن‌ها و فضاهای استاندارد برگزاری کنسرت، نشست و اجراهای گروهی.',
  },
  news: {
    title: 'موسیقی، اخبار هنری و برگزیدگان ماه',
    subtitle: 'پوشش تازه‌ترین رویدادهای فرهنگی، برگزیدگان و ویدیوهای منتخب ماه.',
  },
  artists: {
    title: 'شبکه هنرمندان و نوازندگان',
    subtitle: 'معرفی نوازندگان، خوانندگان و مدرسین فعال در جامعه موسیقی کرمانشاه.',
  },
  feedback: {
    title: 'دیدگاه اعضای جامعه موسیقی',
    subtitle: 'نظرات تأییدشده همراهان و امکان ارسال دیدگاه جدید برای بررسی توسط مدیریت.',
  },
  faq: {
    title: 'پرسش‌های متداول',
    subtitle: 'پاسخ پرسش‌های شما درباره MOK، جامعه موسیقی و فعالیت‌های ما.',
  },
  app_cta: {
    title: 'برای ورود به دنیای کامل موسیقی کرمانشاه، MOK را نصب کنید',
    subtitle:
      'تمامی خدمات عضویت در تشکل‌ها، گروه‌نوازی‌ها، ثبت‌نام در رویدادها، کارگاه‌ها و نمایشگاه‌ها از طریق اپلیکیشن MOK ارائه می‌شود.',
    ctaLabel: 'مشاهده و نصب اپلیکیشن MOK',
    ctaUrl: '/download',
  },
};

export const DEFAULT_ANNOUNCEMENTS: OfficialAnnouncement[] = [
  {
    id: 'ann-release-official',
    title: 'انتشار نسخه رسمی اپلیکیشن MOK',
    description:
      'برای مشاهده امکانات کامل، عضویت در تشکل‌ها، گروه‌نوازی‌ها و پیگیری رویدادهای موسیقی استان کرمانشاه، نسخه رسمی اپلیکیشن MOK هم‌اکنون آماده دریافت است.',
    date: '۱۴۰۵/۱۰/۱۰',
    linkUrl: '/download',
    linkLabel: 'دریافت اپلیکیشن',
    priority: 'pinned',
    dismissible: true,
    status: 'published',
    order: 1,
  },
  {
    id: 'ann-inline-portal',
    title: 'پورتال جدید معرفی اکوسیستم موسیقی کرمانشاه',
    description:
      'ساختار وب‌سایت MOKPRO برای معرفی شفاف بخش‌های اپلیکیشن MOK، تقویم شمسی رویدادها، نمایشگاه‌ها و خانه‌های تخصصی ساز به‌روزرسانی شد.',
    date: '۱۴۰۵/۱۰/۱۰',
    linkUrl: '/#app-intro',
    linkLabel: 'آشنایی با بخش‌ها',
    priority: 'important',
    dismissible: true,
    status: 'published',
    order: 2,
  },
];

export const DEFAULT_EXHIBITIONS: EcosystemCardItem[] = [
  {
    id: 'exh-instruments',
    title: 'نمایشگاه سازهای موسیقی',
    category: 'سازها',
    shortDescription: 'معرفی سازهای ایرانی، محلی و کلاسیک، کارگاه‌های سازسازی و آشنایی با ویژگی‌های صوتی سازها.',
    imageUrl: STUDIO_IMG,
    iconKey: 'music',
    order: 1,
  },
  {
    id: 'exh-books',
    title: 'نمایشگاه کتاب موسیقی',
    category: 'کتاب و منابع',
    shortDescription: 'گردآوری کتاب‌های تئوری، نت‌ها، پژوهش‌های موسیقی اقوام و منابع آموزشی برای هنرجویان و مدرسین.',
    imageUrl: THEORY_IMG,
    iconKey: 'book',
    order: 2,
  },
  {
    id: 'exh-accessories',
    title: 'نمایشگاه لوازم جانبی موسیقی',
    category: 'تجهیزات جانبی',
    shortDescription: 'معرفی لوازم تخصصی نگهداری ساز، سیم، آرشه، مضراب، کاور و تجهیزات تمرینی.',
    imageUrl: ACADEMY_IMG,
    iconKey: 'sliders',
    order: 3,
  },
  {
    id: 'exh-instrument-art',
    title: 'نمایشگاه نقاشی ساز',
    category: 'هنرهای تجسمی',
    shortDescription: 'آثار نقاشی، طراحی و نگارگری با الهام از فرم، خطوط و زیبایی‌شناسی سازهای موسیقی.',
    imageUrl: NEWS_RELEASE_IMG,
    iconKey: 'palette',
    order: 4,
  },
  {
    id: 'exh-cultural',
    title: 'نمایشگاه‌های هنری و فرهنگی',
    category: 'فرهنگ و هنر',
    shortDescription: 'رویدادهای ترکیبی موسیقی، عکاسی، اسناد تاریخی و آیین‌های فرهنگی استان کرمانشاه.',
    imageUrl: TAQ_BOSTAN_ENHANCED,
    iconKey: 'sparkles',
    order: 5,
  },
];

export const DEFAULT_GROUP_PERFORMANCES: EcosystemCardItem[] = [
  { id: 'grp-fusion', title: 'تلفیقی', category: 'هم‌نوازی تلفیقی', shortDescription: 'آمیزش سازها و زبان‌های موسیقایی ایرانی، محلی و مدرن در اجراهای صحنه‌ای.', imageUrl: STUDIO_IMG, order: 1 },
  { id: 'grp-kids-ensemble', title: 'گروه‌نوازی کودک', category: 'کودک و نوجوان', shortDescription: 'تقویت حس ریتم، گوش موسیقی و کار گروهی برای هنرجویان خردسال و کودک.', imageUrl: ACADEMY_IMG, order: 2 },
  { id: 'grp-pop-adult', title: 'پاپ بزرگسال', category: 'بزرگسالان', shortDescription: 'اجرای تنظیم‌های پاپ و قطعات معاصر در قالب گروه‌های نوازندگی بزرگسال.', imageUrl: NEWS_RELEASE_IMG, order: 3 },
  { id: 'grp-quartet-adult', title: 'کوارتت بزرگسال', category: 'مجلسی', shortDescription: 'هم‌نوازی چهارنفره با تمرکز بر دقت آکوستیک، پارتیتورخوانی و انسجام اجرایی.', imageUrl: THEORY_IMG, order: 4 },
  { id: 'grp-percussion-orch', title: 'ارکستر کوبه‌ای', category: 'کوبه‌ای', shortDescription: 'هم‌نوازی سازهای کوبه‌ای ایرانی و جهانی با انرژی ریتمیک و آرایش ارکسترال.', imageUrl: TAQ_BOSTAN_ENHANCED, order: 5 },
  { id: 'grp-anthem', title: 'گروه سرود', category: 'آوازی', shortDescription: 'اجرای هم‌سرایی و قطعات گروهی مناسبتی و فرهنگی در مقیاس جمعی.', imageUrl: APP_SHOWCASE_IMG, order: 6 },
  { id: 'grp-choir', title: 'آواز گروهی', category: 'آواز و کرال', shortDescription: 'تمرین هارمونی صوتی، صداسازی گروهی و اجرای رپرتوار کرال و آوازی.', imageUrl: STUDIO_IMG, order: 7 },
  { id: 'grp-kids-pop-mid', title: 'پاپ کودک متوسط', category: 'کودک — سطح متوسط', shortDescription: 'گروه اجرای پاپ ویژه کودکان آشنا با مبانی نت‌خوانی و هم‌نوازی پایه.', imageUrl: ACADEMY_IMG, order: 8 },
  { id: 'grp-kids-pop-beg', title: 'پاپ مبتدی کودک', category: 'کودک — سطح مقدماتی', shortDescription: 'گام نخست برای ورود کودکان به تجربه شیرین اجرای گروهی و صحنه.', imageUrl: THEORY_IMG, order: 9 },
  { id: 'grp-choir-asadzadeh', title: 'آواز گروهی استاد اسدزاده', category: 'آواز گروهی ویژه', shortDescription: 'کارگاه و گروه آواز جمعی با هدایت هنری و تمرکز بر کیفیت بیان آوازی.', imageUrl: NEWS_RELEASE_IMG, order: 10 },
  { id: 'grp-taranom-harsin', title: 'گروه‌نوازی ترنم زاگرس هرسین', category: 'گروه منطقه‌ای', shortDescription: 'گروه هم‌نوازی فعال در هرسین با تکیه بر ظرفیت‌های موسیقایی منطقه زاگرس.', imageUrl: TAQ_BOSTAN_ENHANCED, order: 11 },
];

export const DEFAULT_ORGANIZATION_CATEGORIES: EcosystemCardItem[] = [
  { id: 'orgcat-school', title: 'تشکل دانش‌آموزی', category: 'نسل نو', shortDescription: 'بستر کشف و پرورش استعدادهای موسیقی در میان دانش‌آموزان مدارس استان کرمانشاه.', iconKey: 'graduation', order: 1 },
  { id: 'orgcat-university', title: 'تشکل دانشجویی', category: 'دانشگاهی', shortDescription: 'کانون‌های موسیقی، نشست‌های نقد و هم‌نوازی‌های فعال در فضای دانشگاهی.', iconKey: 'book', order: 2 },
  { id: 'orgcat-civic', title: 'تشکل شهروندی', category: 'جامعه شهری', shortDescription: 'همراهی علاقه‌مندان، مخاطبان و فعالان اجتماعی برای پویایی فرهنگ شنیداری شهر.', iconKey: 'users', order: 3 },
  { id: 'orgcat-performers', title: 'تشکل نوازندگان', category: 'اجرا و صحنه', shortDescription: 'شبکه تخصصی نوازندگان سازهای ایرانی، محلی و کلاسیک برای هم‌نوازی و اجرا.', iconKey: 'music', order: 4 },
  { id: 'orgcat-musicians', title: 'تشکل موزیسین‌ها', category: 'حرفه‌ای و تخصصی', shortDescription: 'گردهمایی آهنگسازان، تنظیم‌کنندگان، مدرسین و پژوهشگران موسیقی استان.', iconKey: 'award', order: 5 },
];

export const DEFAULT_PROJECTS: EcosystemCardItem[] = [
  {
    id: 'prj-ambassadors',
    title: 'پورتال سفیران',
    category: 'طرح راهبردی',
    shortDescription: 'شبکه معرفی و هماهنگی سفیران فرهنگی و موسیقایی در شهرها، مراکز آموزشی و تشکل‌های استان.',
    imageUrl: TAQ_BOSTAN_ENHANCED,
    iconKey: 'compass',
    order: 1,
  },
  {
    id: 'prj-golden-angels',
    title: 'گلدن انجلس',
    category: 'پروژه ویژه',
    shortDescription: 'برنامه‌ای برای حمایت هدفمند، پرورش و همراهی با چهره‌ها و پروژه‌های خلاقانه موسیقی.',
    imageUrl: STUDIO_IMG,
    iconKey: 'sparkles',
    order: 2,
  },
  {
    id: 'prj-atlases',
    title: 'اطلس‌ها',
    category: 'مستندسازی و پژوهش',
    shortDescription: 'ساماندهی نقشه‌ها، آرشیوها و مستندات تخصصی موسیقی، نوازندگان و پیشینه فرهنگی مناطق.',
    imageUrl: THEORY_IMG,
    iconKey: 'map',
    order: 3,
  },
];

export const DEFAULT_ACTIVITIES: EcosystemCardItem[] = [
  { id: 'act-events', title: 'رویدادها', category: 'اکوسیستم MOK', shortDescription: 'اطلاع‌رسانی و پوشش جامع برنامه‌های هنری، اجراها و گردهمایی‌های موسیقی.', iconKey: 'calendar', order: 1 },
  { id: 'act-open-forums', title: 'کرسی‌های آزاداندیشی', category: 'گفتگو و نقد', shortDescription: 'فضای تعامل آزاد برای بررسی دغدغه‌ها، آموزش و آینده موسیقی استان.', iconKey: 'message', order: 2 },
  { id: 'act-oon-ba-man', title: 'پویش «اون با من»', category: 'پویش فرهنگی', shortDescription: 'حرکت جمعی و مشارکتی با هدف تقویت همدلی و دسترسی فرهنگی در جامعه موسیقی.', iconKey: 'heart', order: 3 },
  { id: 'act-winnerless', title: 'مسابقه بی‌برنده', category: 'رویداد خلاق', shortDescription: 'تجربه‌ای متفاوت با تمرکز بر یادگیری، رشد جمعی و لذت خلق اثر به جای رقابت صرف.', iconKey: 'award', order: 4 },
  { id: 'act-panjereh', title: 'رویداد پنجره', category: 'نمایش و روایت', shortDescription: 'دریچه‌ای تازه به سوی معرفی آثار، دیدگاه‌ها و روایت‌های هنری جامعه موسیقی.', iconKey: 'sparkles', order: 5 },
  { id: 'act-ksh-nights', title: 'شب‌های موسیقی کرمانشاه', category: 'اجرای صحنه‌ای', shortDescription: 'سلسله اجراها و دورهمی‌های موسیقایی با حضور گروه‌ها و هنرمندان استان.', iconKey: 'music', order: 6 },
  { id: 'act-public-workshops', title: 'کارگاه‌های موسیقی عمومی', category: 'آموزش عمومی', shortDescription: 'دوره‌ها و جلسات آشنایی با موسیقی، ریتم و شنیدن آگاهانه برای عموم علاقه‌مندان.', iconKey: 'users', order: 7 },
  { id: 'act-private-workshops', title: 'کارگاه‌های موسیقی اختصاصی', category: 'آموزش تخصصی', shortDescription: 'مسترکلاس‌ها و کارگاه‌های مهارت‌افزایی ویژه نوازندگان و هنرجویان سطوح تخصصی.', iconKey: 'graduation', order: 8 },
  { id: 'act-ark-music', title: 'آرک موزیک', category: 'ساختار تخصصی', shortDescription: 'بخش ویژه خلق، تجربه و ارائه پروژه‌های موسیقایی در اکوسیستم MOK.', iconKey: 'layers', order: 9 },
  { id: 'act-music-clinic', title: 'کلینیک موزیک', category: 'مشاوره و بررسی', shortDescription: 'نشست‌های آسیب‌شناسی تکنیک، صدادهی، تمرین و ارتقای مهارت‌های اجرایی.', iconKey: 'mic', order: 10 },
  { id: 'act-talent', title: 'طرح بزرگ استعدادیابی', category: 'استعدادیابی', shortDescription: 'شناسایی، ارزیابی و هدایت استعدادهای جوان موسیقی در سراسر استان کرمانشاه.', iconKey: 'star', order: 11 },
];

export const DEFAULT_MUSIC_HOUSES: EcosystemCardItem[] = [
  { id: 'hs-violin', title: 'خانه ویولن', category: 'زهی آرشه‌ای', shortDescription: 'اجتماع تخصصی نوازندگان و علاقه‌مندان ویولن در شاخه‌های کلاسیک و ایرانی.', iconKey: 'music', order: 1 },
  { id: 'hs-piano', title: 'خانه پیانو', category: 'کلاویه', shortDescription: 'فضای تبادل تجربه، رپرتوار و برنامه‌های اجرایی پیانیست‌ها.', iconKey: 'music', order: 2 },
  { id: 'hs-guitar', title: 'خانه گیتار', category: 'زهی زخمه ای', shortDescription: 'گردهمایی نوازندگان گیتار کلاسیک، فلامنکو، آکوستیک و پاپ.', iconKey: 'music', order: 3 },
  { id: 'hs-flute', title: 'خانه فلوت', category: 'بادی', shortDescription: 'جامعه هنرجویان و نوازندگان فلوت و سازهای بادی مرتبط.', iconKey: 'music', order: 4 },
  { id: 'hs-avaz', title: 'خانه آواز', category: 'آواز ایرانی', shortDescription: 'کانون آشنایی با ردیف آوازی، تکنیک‌های تنفس و بیان اصیل ایرانی.', iconKey: 'mic', order: 5 },
  { id: 'hs-singers', title: 'خانه خوانندگان', category: 'خوانندگی', shortDescription: 'بستر رشد، تمرین و اجرای مشترک خوانندگان سبک‌های گوناگون.', iconKey: 'mic', order: 6 },
  { id: 'hs-santoor', title: 'خانه سنتور', category: 'زهی مضرابی', shortDescription: 'محفل تخصصی سنتورنوازان برای هم‌نوازی، آموزش و تبادل آثار.', iconKey: 'music', order: 7 },
  { id: 'hs-tar-setar', title: 'خانه تار و سه‌تار', category: 'ایرانی اصیل', shortDescription: 'پایگاه تخصصی نوازندگان تار و سه‌تار و پژوهشگران موسیقی دستگاهی.', iconKey: 'music', order: 8 },
  { id: 'hs-daf', title: 'خانه دف', category: 'کوبه‌ای سنتی', shortDescription: 'اجتماع دف‌نوازان با ریشه‌های عمیق در فرهنگ و موسیقی کرمانشاه.', iconKey: 'music', order: 9 },
  { id: 'hs-percussion', title: 'خانه سازهای کوبه‌ای', category: 'کوبه‌ای', shortDescription: 'شبکه نوازندگان تنبک، کاخن، درامز و سازهای کوبه‌ای مدرن و بومی.', iconKey: 'music', order: 10 },
  { id: 'hs-saray', title: 'سرای نوازندگان', category: 'جامع', shortDescription: 'خانه مشترک تمامی نوازندگان برای تعامل بین‌رشته‌ای و شکل‌گیری گروه‌های تازه.', iconKey: 'users', order: 11 },
];

export const DEFAULT_MUSIC_CLUBS: EcosystemCardItem[] = [
  { id: 'clb-traditional', title: 'کلوب سنتی', category: 'سبک موسیقی', shortDescription: 'پاتوق تخصصی علاقه‌مندان موسیقی دستگاهی، مقامی و ردیف اصیل ایرانی.', iconKey: 'music', order: 1 },
  { id: 'clb-pop', title: 'کلوب پاپ', category: 'سبک موسیقی', shortDescription: 'فضای تعامل و اشتراک‌گذاری آثار برای دوستداران موسیقی پاپ معاصر.', iconKey: 'radio', order: 2 },
  { id: 'clb-rock', title: 'کلوب راک', category: 'سبک موسیقی', shortDescription: 'محفل علاقه‌مندان گیتار الکتریک، بندهای مستقل و جریان‌های راک.', iconKey: 'headphones', order: 3 },
  { id: 'clb-classical', title: 'کلوب کلاسیک', category: 'سبک موسیقی', shortDescription: 'جمع دوستداران موسیقی کلاسیک، مجلسی، سمفونیک و شنیدن تحلیلی.', iconKey: 'music', order: 4 },
  { id: 'clb-fusion', title: 'کلوب تلفیقی', category: 'سبک موسیقی', shortDescription: 'آزمایشگاه فکری برای ترکیب سازهای ایرانی و جهانی و صداهای نو.', iconKey: 'sparkles', order: 5 },
  { id: 'clb-folk', title: 'کلوب محلی', category: 'سبک موسیقی', shortDescription: 'نگهداشت و معرفی نغمه‌ها، مقام‌ها و آیین‌های موسیقایی بومی کرمانشاه.', iconKey: 'compass', order: 6 },
];

export const DEFAULT_VENUES: VenueItem[] = [];

export const DEFAULT_EVENTS: CalendarEventItem[] = [];

export const DEFAULT_CALENDAR_HIGHLIGHTS: CalendarDayHighlight[] = [];

export const DEFAULT_ARTISTS: ArtistProfileItem[] = [];

export const DEFAULT_FAQS_V4: FaqItem[] = [
  {
    id: 'faq-v4-1',
    question: { fa: 'اپلیکیشن MOK چیست؟', en: 'اپلیکیشن MOK چیست؟' },
    answer: {
      fa: 'MOK اپلیکیشن رسمی جامعه موسیقی استان کرمانشاه است که تشکل‌ها، گروه‌نوازی‌ها، خانه‌های تخصصی ساز، کلوب‌ها، نمایشگاه‌ها، کارگاه‌ها و رویدادهای موسیقی را در یک بستر منظم گرد هم می‌آورد.',
      en: 'MOK اپلیکیشن رسمی جامعه موسیقی استان کرمانشاه است.',
    },
    category: { fa: 'آشنایی با MOK', en: 'آشنایی با MOK' },
    order: 1,
    status: 'published',
  },
  {
    id: 'faq-v4-2',
    question: { fa: 'چگونه می‌توانم اپلیکیشن MOK را نصب کنم؟', en: 'چگونه می‌توانم اپلیکیشن MOK را نصب کنم؟' },
    answer: {
      fa: 'از طریق دکمه «نصب اپلیکیشن MOK» در همین وب‌سایت وارد صفحه دریافت شده و نسخه رسمی منتشرشده توسط تیم MOKPRO را دریافت و نصب کنید.',
      en: 'از طریق صفحه دریافت نسخه رسمی.',
    },
    category: { fa: 'نصب و دریافت', en: 'نصب و دریافت' },
    order: 2,
    status: 'published',
  },
  {
    id: 'faq-v4-3',
    question: { fa: 'چگونه می‌توانم به یک تشکل موسیقی بپیوندم؟', en: 'چگونه می‌توانم به یک تشکل موسیقی بپیوندم؟' },
    answer: {
      fa: 'عضویت در تشکل‌ها (دانش‌آموزی، دانشجویی، شهروندی، نوازندگان و موزیسین‌ها) مستقیماً از طریق اپلیکیشن MOK انجام می‌شود. پس از نصب اپلیکیشن می‌توانید درخواست خود را ثبت کنید.',
      en: 'عضویت از طریق اپلیکیشن MOK انجام می‌شود.',
    },
    category: { fa: 'تشکل‌ها', en: 'تشکل‌ها' },
    order: 3,
    status: 'published',
  },
  {
    id: 'faq-v4-4',
    question: { fa: 'چگونه می‌توانم در گروه‌نوازی‌ها شرکت کنم؟', en: 'چگونه می‌توانم در گروه‌نوازی‌ها شرکت کنم؟' },
    answer: {
      fa: 'فهرست گروه‌های فعال در همین وب‌سایت معرفی شده است. برای مشاهده شرایط عضویت، زمان تمرین‌ها و ارسال درخواست مشارکت، وارد اپلیکیشن MOK شوید.',
      en: 'از طریق اپلیکیشن MOK.',
    },
    category: { fa: 'گروه‌نوازی‌ها', en: 'گروه‌نوازی‌ها' },
    order: 4,
    status: 'published',
  },
  {
    id: 'faq-v4-5',
    question: { fa: 'فعالیت‌های موسیقی MOK شامل چه مواردی است؟', en: 'فعالیت‌های موسیقی MOK شامل چه مواردی است؟' },
    answer: {
      fa: 'فعالیت‌های MOK شامل رویدادها، کرسی‌های آزاداندیشی، پویش «اون با من»، مسابقه بی‌برنده، رویداد پنجره، شب‌های موسیقی کرمانشاه، کارگاه‌های عمومی و اختصاصی، آرک موزیک، کلینیک موزیک و طرح بزرگ استعدادیابی است.',
      en: 'مجموعه کامل فعالیت‌ها در صفحه اصلی معرفی شده است.',
    },
    category: { fa: 'فعالیت‌ها', en: 'فعالیت‌ها' },
    order: 5,
    status: 'published',
  },
  {
    id: 'faq-v4-6',
    question: { fa: 'چگونه می‌توانم از رویدادها و کنسرت‌ها مطلع شوم؟', en: 'چگونه می‌توانم از رویدادها و کنسرت‌ها مطلع شوم؟' },
    answer: {
      fa: 'تقویم ماهانه شمسی در همین وب‌سایت و همچنین بخش اطلاعیه‌های رسمی، برنامه‌های منتشرشده توسط مدیریت را نمایش می‌دهند. برای پیگیری کامل و دریافت اعلان‌ها، اپلیکیشن MOK را نصب کنید.',
      en: 'از طریق تقویم وب‌سایت و اپلیکیشن MOK.',
    },
    category: { fa: 'رویدادها', en: 'رویدادها' },
    order: 6,
    status: 'published',
  },
  {
    id: 'faq-v4-7',
    question: { fa: 'چگونه می‌توانم در کارگاه‌های موسیقی شرکت کنم؟', en: 'چگونه می‌توانم در کارگاه‌های موسیقی شرکت کنم؟' },
    answer: {
      fa: 'اطلاعات برگزاری کارگاه‌های موسیقی عمومی و اختصاصی در بخش رویدادها و داخل اپلیکیشن MOK منتشر می‌شود و امکان ثبت درخواست از طریق اپلیکیشن فراهم خواهد بود.',
      en: 'از طریق اپلیکیشن MOK.',
    },
    category: { fa: 'کارگاه‌ها', en: 'کارگاه‌ها' },
    order: 7,
    status: 'published',
  },
  {
    id: 'faq-v4-8',
    question: { fa: 'آیا هنرمندان و نوازندگان می‌توانند آثار خود را معرفی کنند؟', en: 'آیا هنرمندان و نوازندگان می‌توانند آثار خود را معرفی کنند؟' },
    answer: {
      fa: 'بله؛ پروفایل هنرمندان، ویدیوهای منتخب ماه و معرفی آثار از طریق هماهنگی با تیم مدیریت MOKPRO و بخش‌های اختصاصی اپلیکیشن MOK قابل انتشار است.',
      en: 'بله از طریق تیم مدیریت MOKPRO و اپلیکیشن MOK.',
    },
    category: { fa: 'هنرمندان', en: 'هنرمندان' },
    order: 8,
    status: 'published',
  },
  {
    id: 'faq-v4-9',
    question: { fa: 'چگونه می‌توانم یک پرسش یا پیشنهاد ثبت کنم؟', en: 'چگونه می‌توانم یک پرسش یا پیشنهاد ثبت کنم؟' },
    answer: {
      fa: 'در همین بخش «پرسش‌های متداول» می‌توانید پرسش خود را از طریق فرم ارسال پرسش ثبت کنید تا پس از بررسی مدیریت پاسخ داده شود. همچنین می‌توانید از بخش دیدگاه‌ها نظر خود را بفرستید.',
      en: 'از طریق فرم ارسال پرسش در همین بخش.',
    },
    category: { fa: 'ارتباط و پشتیبانی', en: 'ارتباط و پشتیبانی' },
    order: 9,
    status: 'published',
  },
  {
    id: 'faq-v4-10',
    question: { fa: 'چگونه می‌توانم با پشتیبانی MOK ارتباط برقرار کنم؟', en: 'چگونه می‌توانم با پشتیبانی MOK ارتباط برقرار کنم؟' },
    answer: {
      fa: 'از طریق راه‌های ارتباطی درج‌شده در فوتر وب‌سایت (ایمیل، شماره پشتیبانی و شبکه‌های اجتماعی رسمی) و همچنین صفحه تماس با ما می‌توانید با تیم پشتیبانی در ارتباط باشید.',
      en: 'از طریق فوتر و صفحه تماس با ما.',
    },
    category: { fa: 'ارتباط و پشتیبانی', en: 'ارتباط و پشتیبانی' },
    order: 10,
    status: 'published',
  },
];

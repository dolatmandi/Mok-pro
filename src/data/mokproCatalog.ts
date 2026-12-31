import type { Locale, LocalizedText } from '../types/cms';

export const OFFICIAL_REFERENCE_ARTWORK = '/assets/aistudio/1798667652612_c0b9daa8.jpg';
export const TAQ_BOSTAN_PHOTO = '/assets/aistudio/mokpro_hero_taq_bostan_enhanced.png';
export const ABOUT_STUDIO_PHOTO = '/src/assets/images/about_mok_studio_1798562738700.jpg';
export const ACADEMY_THUMB = '/src/assets/images/video_thumb_academy_1798562738329.jpg';
export const THEORY_THUMB = '/src/assets/images/video_thumb_theory_1798562738921.jpg';
export const SHOWCASE_PHOTO = '/src/assets/images/app_showcase_main_1798562737973.jpg';
export const RELEASE_PHOTO = '/src/assets/images/news_thumb_release_1798562738104.jpg';

export type OrganizationCategory =
  | 'association'
  | 'cultural'
  | 'institute'
  | 'traditional'
  | 'contemporary'
  | 'student'
  | 'ensemble';

export interface MokOrganization {
  id: string;
  slug: string;
  monogram: string;
  name: LocalizedText;
  category: OrganizationCategory;
  categoryLabel: LocalizedText;
  city: LocalizedText;
  shortDescription: LocalizedText;
  about: LocalizedText;
  foundedYear: string;
  focusAreas: LocalizedText[];
  email: string;
  phone: string;
  address: LocalizedText;
  socials: { telegram?: string; instagram?: string; website?: string };
  featured?: boolean;
  isSample: true;
}

export type EventCategory =
  | 'concert'
  | 'festival'
  | 'traditional'
  | 'ensemble'
  | 'workshop'
  | 'gathering'
  | 'discussion';

export interface MokEvent {
  id: string;
  slug: string;
  title: LocalizedText;
  category: EventCategory;
  categoryLabel: LocalizedText;
  dateIso: string; // YYYY-MM-DD
  displayDate: LocalizedText;
  dayBadge: LocalizedText;
  monthBadge: LocalizedText;
  time: LocalizedText;
  venue: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  organizer: LocalizedText;
  registrationStatus: 'open' | 'soon' | 'closed' | 'past';
  imageUrl: string;
  featured?: boolean;
  isSample: true;
}

export type EducationCategory =
  | 'training'
  | 'instrument'
  | 'theory'
  | 'workshop'
  | 'research'
  | 'article';

export interface MokEducationResource {
  id: string;
  title: LocalizedText;
  category: EducationCategory;
  categoryLabel: LocalizedText;
  level: LocalizedText;
  duration: LocalizedText;
  author: LocalizedText;
  summary: LocalizedText;
  content: LocalizedText;
  imageUrl: string;
  publishedDate: LocalizedText;
  isSample: true;
}

export interface MokArtist {
  id: string;
  monogram: string;
  name: LocalizedText;
  specialty: LocalizedText;
  instruments: LocalizedText[];
  city: LocalizedText;
  bio: LocalizedText;
  portfolioHighlights: LocalizedText[];
  collaborationTopics: LocalizedText[];
  contactEmail: string;
  socials: { instagram?: string; telegram?: string };
  isSample: true;
}

export interface MokTestimonial {
  id: string;
  monogram: string;
  name: LocalizedText;
  role: LocalizedText;
  organization: LocalizedText;
  quote: LocalizedText;
  isSample: true;
}

export const SAMPLE_ORGANIZATIONS: MokOrganization[] = [
  {
    id: 'org-kermanshah-forum',
    slug: 'kermanshah-music-association-sample',
    monogram: 'AK',
    name: {
      fa: 'نمونه تشکل: کانون هماهنگی انجمن‌های موسیقی',
      en: 'Sample Profile: Music Associations Coordination Council',
    },
    category: 'association',
    categoryLabel: { fa: 'انجمن موسیقی', en: 'Music Association' },
    city: { fa: 'کرمانشاه', en: 'Kermanshah' },
    shortDescription: {
      fa: 'پروفایل نمایشی برای معرفی انجمن‌های صنفی، شوراهای تخصصی و شبکه‌های هماهنگی موسیقی استان.',
      en: 'Demonstration profile representing provincial music associations and coordination councils.',
    },
    about: {
      fa: 'این صفحه صرفاً یک نمونه نمایشی جهت نشان‌دادن ساختار معرفی تشکل‌ها در موک پرو است. پس از ثبت اطلاعات رسمی تشکل‌ها توسط نمایندگان معتبر، پروفایل‌های واقعی جایگزین خواهند شد.',
      en: 'This is a demonstration profile illustrating how authentic organizations will be presented inside MOKPRO once submitted and verified by their representatives.',
    },
    foundedYear: '—',
    focusAreas: [
      { fa: 'هم‌افزایی تشکل‌ها', en: 'Association Networking' },
      { fa: 'نشست‌های تخصصی', en: 'Professional Forums' },
      { fa: 'حمایت از حقوق هنرمندان', en: 'Artist Advocacy' },
    ],
    email: 'info@mokpro.ir',
    phone: '+98 83 0000 0000',
    address: {
      fa: 'کرمانشاه — نشانی رسمی پس از تکمیل پروفایل درج می‌شود',
      en: 'Kermanshah — Official address added upon verification',
    },
    socials: { telegram: 'https://t.me/mokpro', instagram: 'https://instagram.com/mokpro.ir' },
    featured: true,
    isSample: true,
  },
  {
    id: 'org-zagros-traditional',
    slug: 'traditional-heritage-ensemble-sample',
    monogram: 'ZT',
    name: {
      fa: 'نمونه گروه: گروه موسیقی سنتی و مقامی زاگرس',
      en: 'Sample Ensemble: Zagros Traditional & Maqam Ensemble',
    },
    category: 'traditional',
    categoryLabel: { fa: 'موسیقی سنتی و مقامی', en: 'Traditional Ensemble' },
    city: { fa: 'کرمانشاه', en: 'Kermanshah' },
    shortDescription: {
      fa: 'الگوی معرفی گروه‌های تنبور، تار، دف و رپرتوار کهن موسیقی کردی و دستگاهی کرمانشاه.',
      en: 'Profile template for tanbur, tar, daf, and classical Kurdish & Persian repertoire ensembles.',
    },
    about: {
      fa: 'این پروفایل نمایشی نحوه معرفی اعضای گروه، اجراهای پیشین، رپرتوار، سازبندی و راه‌های دعوت به همکاری یا کنسرت را در پلتفرم موک پرو نمایش می‌دهد.',
      en: 'This sample entry showcases ensemble instrumentation, repertoire notes, performance archives, and booking contact workflows.',
    },
    foundedYear: '—',
    focusAreas: [
      { fa: 'موسیقی مقامی تنبور', en: 'Tanbur Maqam Repertoire' },
      { fa: 'پژوهش آوازی', en: 'Vocal Heritage Research' },
      { fa: 'کنسرت‌های صحنه‌ای', en: 'Stage Concerts' },
    ],
    email: 'info@mokpro.ir',
    phone: '+98 83 0000 0000',
    address: {
      fa: 'کرمانشاه — خانه فرهنگ (نمونه)',
      en: 'Kermanshah — Cultural Center (Sample)',
    },
    socials: { instagram: 'https://instagram.com/mokpro.ir' },
    featured: true,
    isSample: true,
  },
  {
    id: 'org-academy-sample',
    slug: 'music-education-institute-sample',
    monogram: 'MI',
    name: {
      fa: 'نمونه آموزشگاه: مرکز آموزش و پژوهش موسیقی',
      en: 'Sample Institute: Music Education & Research Center',
    },
    category: 'institute',
    categoryLabel: { fa: 'آموزشگاه و مرکز آموزشی', en: 'Music Institute' },
    city: { fa: 'اسلام‌آباد غرب', en: 'Eslamabad-e Gharb' },
    shortDescription: {
      fa: 'الگوی معرفی آموزشگاه‌های مجاز، دوره‌های ساز، سلفژ، تئوری و کارگاه‌های مسترکلاس در شهرستان‌ها.',
      en: 'Template for accredited music institutes offering instrument training, theory, and masterclasses.',
    },
    about: {
      fa: 'مراکز آموزشی استان می‌توانند سرفصل دوره‌ها، معرفی مدرسین، برنامه کارگاه‌ها و اطلاعات پذیرش هنرجویان خود را پس از ثبت رسمی در این قالب نمایش دهند.',
      en: 'Accredited institutes can publish curricula, faculty introductions, workshop schedules, and enrollment contacts in this structured layout.',
    },
    foundedYear: '—',
    focusAreas: [
      { fa: 'آموزش سازهای ایرانی و کلاسیک', en: 'Persian & Classical Instruments' },
      { fa: 'تئوری و هارمونی', en: 'Theory & Harmony' },
      { fa: 'کارگاه‌های نوجوانان', en: 'Youth Workshops' },
    ],
    email: 'info@mokpro.ir',
    phone: '+98 83 0000 0000',
    address: {
      fa: 'اسلام‌آباد غرب — نشانی نمونه',
      en: 'Eslamabad-e Gharb — Sample Address',
    },
    socials: { telegram: 'https://t.me/mokpro' },
    featured: true,
    isSample: true,
  },
  {
    id: 'org-student-society',
    slug: 'student-music-society-sample',
    monogram: 'SM',
    name: {
      fa: 'نمونه کانون: انجمن موسیقی دانشجویی استان',
      en: 'Sample Society: Provincial Student Music Society',
    },
    category: 'student',
    categoryLabel: { fa: 'تشکل دانشجویی', en: 'Student Organization' },
    city: { fa: 'کرمانشاه', en: 'Kermanshah' },
    shortDescription: {
      fa: 'نمونه پروفایل برای کانون‌های دانشجویی، گروه‌های هم‌نوازی دانشگاهی و نشست‌های نقد موسیقی.',
      en: 'Sample listing for university music societies, campus ensembles, and student listening forums.',
    },
    about: {
      fa: 'کانون‌های دانشجویی نقش مهمی در پرورش نسل جدید آهنگسازان، نوازندگان و پژوهشگران دارند و می‌توانند برنامه‌های دانشگاهی خود را در موک پرو منتشر کنند.',
      en: 'Student music societies cultivate emerging composers, performers, and researchers through campus concerts and critical listening sessions.',
    },
    foundedYear: '—',
    focusAreas: [
      { fa: 'کرسی‌های نقد و گفتگو', en: 'Critical Discussion Panels' },
      { fa: 'هم‌نوازی دانشجویی', en: 'Campus Ensembles' },
      { fa: 'پژوهش بین‌رشته‌ای', en: 'Interdisciplinary Research' },
    ],
    email: 'info@mokpro.ir',
    phone: '+98 83 0000 0000',
    address: {
      fa: 'کرمانشاه — محدوده دانشگاهی (نمونه)',
      en: 'Kermanshah — University District (Sample)',
    },
    socials: { instagram: 'https://instagram.com/mokpro.ir' },
    isSample: true,
  },
  {
    id: 'org-contemporary-lab',
    slug: 'contemporary-sound-group-sample',
    monogram: 'CG',
    name: {
      fa: 'نمونه گروه: مجموعه موسیقی معاصر و تلفیقی',
      en: 'Sample Group: Contemporary & Fusion Music Collective',
    },
    category: 'contemporary',
    categoryLabel: { fa: 'موسیقی معاصر و تلفیقی', en: 'Contemporary Group' },
    city: { fa: 'کنگاور', en: 'Kangavar' },
    shortDescription: {
      fa: 'الگوی معرفی گروه‌های خلاق معاصر، آهنگسازی نوین و پروژه‌های تلفیقی بین فرهنگ‌های موسیقایی.',
      en: 'Template for contemporary collectives, original composition labs, and cross-genre ensembles.',
    },
    about: {
      fa: 'این پروفایل نمایشی برای معرفی گروه‌های مستقل معاصر و تسهیل همکاری میان آهنگسازان، صدابرداران و نوازندگان استان طراحی شده است.',
      en: 'Designed to help independent contemporary collectives showcase original works and connect with composers, engineers, and performers.',
    },
    foundedYear: '—',
    focusAreas: [
      { fa: 'آهنگسازی معاصر', en: 'Contemporary Composition' },
      { fa: 'موسیقی فیلم و تئاتر', en: 'Film & Stage Scoring' },
      { fa: 'پروژه‌های تلفیقی', en: 'Fusion Collaborations' },
    ],
    email: 'info@mokpro.ir',
    phone: '+98 83 0000 0000',
    address: {
      fa: 'کنگاور — نشانی نمونه',
      en: 'Kangavar — Sample Address',
    },
    socials: { telegram: 'https://t.me/mokpro' },
    isSample: true,
  },
  {
    id: 'org-cultural-house',
    slug: 'cultural-music-institution-sample',
    monogram: 'CH',
    name: {
      fa: 'نمونه نهاد: خانه فرهنگ و هنرهای موسیقایی',
      en: 'Sample Institution: House of Musical Arts & Culture',
    },
    category: 'cultural',
    categoryLabel: { fa: 'نهاد فرهنگی', en: 'Cultural Organization' },
    city: { fa: 'پاوه', en: 'Paveh' },
    shortDescription: {
      fa: 'الگوی معرفی مؤسسات فرهنگی حامی برگزاری جشنواره‌های محلی، کارگاه‌ها و آرشیو شفاهی موسیقی.',
      en: 'Template for cultural institutions supporting regional festivals, workshops, and oral music archives.',
    },
    about: {
      fa: 'مؤسسات فرهنگی استان کرمانشاه می‌توانند با ثبت پروفایل رسمی، رویدادها، فراخوان‌ها و برنامه‌های حمایتی خود را در دسترس جامعه موسیقی قرار دهند.',
      en: 'Cultural institutions across Kermanshah can publish open calls, regional festivals, and preservation programs directly to the music community.',
    },
    foundedYear: '—',
    focusAreas: [
      { fa: 'آرشیو موسیقی بومی', en: 'Regional Oral Archives' },
      { fa: 'جشنواره‌های فرهنگی', en: 'Cultural Festivals' },
      { fa: 'حمایت از پژوهشگران', en: 'Research Grants' },
    ],
    email: 'info@mokpro.ir',
    phone: '+98 83 0000 0000',
    address: {
      fa: 'پاوه — نشانی نمونه',
      en: 'Paveh — Sample Address',
    },
    socials: { instagram: 'https://instagram.com/mokpro.ir', telegram: 'https://t.me/mokpro' },
    isSample: true,
  },
];

export const SAMPLE_EVENTS: MokEvent[] = [
  {
    id: 'evt-music-nights',
    slug: 'kermanshah-music-nights',
    title: {
      fa: 'شب‌های موسیقی کرمانشاه',
      en: 'Kermanshah Music Nights',
    },
    category: 'concert',
    categoryLabel: { fa: 'کنسرت', en: 'Concert' },
    dateIso: '2027-02-18',
    displayDate: { fa: '۲۹ بهمن ۱۴۰۵ (نمونه)', en: 'Feb 18, 2027 (Sample)' },
    dayBadge: { fa: '۲۹', en: '18' },
    monthBadge: { fa: 'بهمن', en: 'FEB' },
    time: { fa: 'ساعت ۱۹:۰۰ تا ۲۱:۳۰', en: '19:00 – 21:30' },
    venue: { fa: 'تالار اصلی مجتمع فرهنگی هنری کرمانشاه (نمونه)', en: 'Main Cultural Auditorium, Kermanshah (Sample)' },
    summary: {
      fa: 'شب اجرای مشترک گروه‌های برگزیده موسیقی سنتی، مقامی و معاصر استان کرمانشاه در فضایی فرهنگی و صمیمی.',
      en: 'An evening showcase uniting traditional, maqam, and contemporary ensembles from across Kermanshah province.',
    },
    description: {
      fa: 'این رویداد یک برنامه نمونه برای نمایش قابلیت تقویم و ثبت‌نام رویدادهای موک پرو است. جزئیات نهایی، لیست نوازندگان و ظرفیت سالن پس از تأیید رسمی برگزارکنندگان منتشر خواهد شد.',
      en: 'This is a demonstration event showcasing MOKPRO scheduling and attendance registration. Final lineup, hall capacity, and ticketing details will be published upon official confirmation.',
    },
    organizer: { fa: 'شبکه تشکل‌های موسیقی کرمانشاه (نمونه)', en: 'Kermanshah Music Organizations Network (Sample)' },
    registrationStatus: 'open',
    imageUrl: TAQ_BOSTAN_PHOTO,
    featured: true,
    isSample: true,
  },
  {
    id: 'evt-open-discussions',
    slug: 'open-music-discussions',
    title: {
      fa: 'کرسی‌های آزاداندیشی موسیقی',
      en: 'Open Music Discussion Sessions',
    },
    category: 'discussion',
    categoryLabel: { fa: 'نشست و کرسی آزاداندیشی', en: 'Open Discussion' },
    dateIso: '2027-02-26',
    displayDate: { fa: '۷ اسفند ۱۴۰۵ (نمونه)', en: 'Feb 26, 2027 (Sample)' },
    dayBadge: { fa: '۰۷', en: '26' },
    monthBadge: { fa: 'اسفند', en: 'FEB' },
    time: { fa: 'ساعت ۱۷:۰۰ تا ۱۹:۰۰', en: '17:00 – 19:00' },
    venue: { fa: 'سالن نشست‌های خانه فرهنگ کرمانشاه (نمونه)', en: 'Kermanshah House of Culture Seminar Hall (Sample)' },
    summary: {
      fa: 'گفتگوی آزاد و تخصصی درباره چالش‌های تشکل‌های موسیقی، آموزش استاندارد و آینده اجراهای صحنه‌ای در استان.',
      en: 'An open forum examining organizational sustainability, music pedagogy standards, and live performance futures.',
    },
    description: {
      fa: 'کرسی‌های آزاداندیشی فرصتی برای شنیدن دیدگاه‌های هنرمندان، مدرسین، دانشجویان و نمایندگان تشکل‌ها با هدف هم‌فکری و تدوین پیشنهادهای عملی است (اطلاعات نمایشی).',
      en: 'Open discussion panels invite musicians, instructors, students, and organization delegates to exchange ideas and shape practical proposals (sample listing).',
    },
    organizer: { fa: 'کارگروه پژوهش و هم‌اندیشی (نمونه)', en: 'Research & Dialogue Working Group (Sample)' },
    registrationStatus: 'open',
    imageUrl: ABOUT_STUDIO_PHOTO,
    featured: true,
    isSample: true,
  },
  {
    id: 'evt-ensemble-festival',
    slug: 'ensemble-performance-festival',
    title: {
      fa: 'جشنواره گروه‌نوازی',
      en: 'Ensemble Performance Festival',
    },
    category: 'festival',
    categoryLabel: { fa: 'جشنواره موسیقی', en: 'Music Festival' },
    dateIso: '2027-03-10',
    displayDate: { fa: '۱۹ اسفند ۱۴۰۵ (نمونه)', en: 'Mar 10, 2027 (Sample)' },
    dayBadge: { fa: '۱۹', en: '10' },
    monthBadge: { fa: 'اسفند', en: 'MAR' },
    time: { fa: 'ساعت ۱۵:۰۰ تا ۲۱:۰۰', en: '15:00 – 21:00' },
    venue: { fa: 'مجموعه هنری طاق‌بستان / سالن همایش‌ها (نمونه)', en: 'Taq-e Bostan Cultural Hall (Sample)' },
    summary: {
      fa: 'گردهمایی گروه‌های هم‌نوازی جوان و باسابقه با هدف تبادل تجربه، اجرای آثار تازه و معرفی استعدادهای نو.',
      en: 'A gathering of emerging and established ensembles celebrating collaboration, new compositions, and live performance.',
    },
    description: {
      fa: 'جشنواره گروه‌نوازی شامل بخش‌های موسیقی سنتی، مقامی، کلاسیک و معاصر است. ارسال اثر و ثبت‌نام اولیه گروه‌ها پس از اعلام فراخوان رسمی آغاز می‌شود.',
      en: 'Covering traditional, maqam, classical, and contemporary categories. Group submissions open once the official call is published (sample entry).',
    },
    organizer: { fa: 'دبیرخانه جشنواره استانی (نمونه)', en: 'Provincial Festival Secretariat (Sample)' },
    registrationStatus: 'soon',
    imageUrl: ACADEMY_THUMB,
    featured: true,
    isSample: true,
  },
  {
    id: 'evt-specialized-forums',
    slug: 'specialized-music-forums',
    title: {
      fa: 'نشست‌های تخصصی موسیقی',
      en: 'Specialized Music Forums',
    },
    category: 'workshop',
    categoryLabel: { fa: 'کارگاه آموزشی', en: 'Workshop' },
    dateIso: '2027-01-14',
    displayDate: { fa: '۲۴ دی ۱۴۰۵ (نمونه گذشته)', en: 'Jan 14, 2027 (Past Sample)' },
    dayBadge: { fa: '۲۴', en: '14' },
    monthBadge: { fa: 'دی', en: 'JAN' },
    time: { fa: 'ساعت ۱۶:۳۰ تا ۱۸:۳۰', en: '16:30 – 18:30' },
    venue: { fa: 'سالن کنفرانس مرکز آموزش موسیقی (نمونه)', en: 'Music Education Center Conference Room (Sample)' },
    summary: {
      fa: 'مروری بر اصول صدابرداری زنده، تنظیم برای گروه‌های کوچک و استانداردسازی کارگاه‌های آموزشی در استان.',
      en: 'A technical forum reviewing live sound fundamentals, small-ensemble arranging, and workshop standards.',
    },
    description: {
      fa: 'این رویداد به عنوان نمونه رویدادهای برگزارشده گذشته نمایش داده می‌شود تا کاربران بتوانند آرشیو و گزارش نشست‌های تخصصی را مرور کنند.',
      en: 'Displayed as a sample past event demonstrating how MOKPRO archives completed forums and workshops.',
    },
    organizer: { fa: 'واحد آموزش و پژوهش (نمونه)', en: 'Education & Research Unit (Sample)' },
    registrationStatus: 'past',
    imageUrl: THEORY_THUMB,
    isSample: true,
  },
];

export const SAMPLE_EDUCATION: MokEducationResource[] = [
  {
    id: 'edu-tanbur-heritage',
    title: {
      fa: 'آشنایی با رپرتوار و ساختار مقام‌های تنبور',
      en: 'Introduction to Tanbur Maqam Structure & Repertoire',
    },
    category: 'research',
    categoryLabel: { fa: 'پژوهش و اسناد', en: 'Research' },
    level: { fa: 'عمومی و پژوهشی', en: 'General / Research' },
    duration: { fa: '۱۲ دقیقه مطالعه', en: '12 min read' },
    author: { fa: 'واحد پژوهش موک پرو (نمونه)', en: 'MOKPRO Research Desk (Sample)' },
    summary: {
      fa: 'مروری مستند بر جایگاه تاریخی تنبور در فرهنگ کرمانشاه، اصول فواصل، ریتم و روش‌های صحیح آرشیو شفاهی.',
      en: 'A structured overview of the historical role of the tanbur in Kermanshah culture, interval systems, and oral archive methods.',
    },
    content: {
      fa: 'این مطلب آموزشی نمونه است. ساختار مرکز آموزش موک پرو امکان انتشار مقالات پژوهشی، نت‌های مرجع، منابع صوتی و یادداشت‌های تخصصی اساتید استان را در قالب دسته‌بندی‌شده و قابل جستجو فراهم می‌کند.\n\nدر نسخه‌های تکمیلی، هر منبع آموزشی دارای فایل ضمیمه، کتاب‌نامه، معرفی مدرس و مسیر یادگیری مرتبط خواهد بود.',
      en: 'This is a sample educational article. The MOKPRO Education Center is architected to publish peer-reviewed essays, reference scores, audio demonstrations, and workshop notes from regional instructors.\n\nIn verified listings, each entry supports attachments, bibliographies, instructor credits, and related learning tracks.',
    },
    imageUrl: TAQ_BOSTAN_PHOTO,
    publishedDate: { fa: 'آذر ۱۴۰۵', en: 'Dec 2026' },
    isSample: true,
  },
  {
    id: 'edu-theory-foundations',
    title: {
      fa: 'مبانی تئوری موسیقی، ریتم‌خوانی و سلفژ کاربردی',
      en: 'Applied Music Theory, Rhythm Reading & Solfege',
    },
    category: 'theory',
    categoryLabel: { fa: 'تئوری موسیقی', en: 'Music Theory' },
    level: { fa: 'مقدماتی تا متوسط', en: 'Beginner – Intermediate' },
    duration: { fa: '۸ فصل آموزشی', en: '8 lessons' },
    author: { fa: 'کارگروه آموزش موک پرو (نمونه)', en: 'MOKPRO Education Team (Sample)' },
    summary: {
      fa: 'آموزش گام‌به‌گام نت‌خوانی، وزن‌های ترکیبی در موسیقی ایران و تمرین‌های شنوایی برای نوازندگان و هنرجویان.',
      en: 'Step-by-step notation reading, asymmetric rhythms in Iranian music, and ear-training drills for students.',
    },
    content: {
      fa: 'شناخت دقیق ریتم و ساختار فواصل، زیربنای اجرای گروهی حرفه‌ای است. این منبع نمونه شامل فهرست پیشنهادی سرفصل‌ها برای هنرجویان آموزشگاه‌ها و گروه‌های هم‌نوازی است:\n\n۱. الفبای نت‌خوانی و کلید سل و فا\n۲. میزان‌های ساده و ترکیبی و اوزان لنگ\n۳. فواصل موسیقایی و مقدمات گوش‌سازی\n۴. هم‌نوازی و هماهنگی داینامیک در گروه.',
      en: 'Accurate rhythm and interval literacy form the backbone of ensemble performance. This sample syllabus outlines foundational topics:\n\n1. Staff notation, treble and bass clefs\n2. Simple, compound, and additive rhythmic meters\n3. Musical intervals and active ear training\n4. Ensemble blending and dynamic balance.',
    },
    imageUrl: THEORY_THUMB,
    publishedDate: { fa: 'دی ۱۴۰۵', en: 'Jan 2027' },
    isSample: true,
  },
  {
    id: 'edu-ensemble-workshop',
    title: {
      fa: 'کارگاه اصول گروه‌نوازی و آماده‌سازی کنسرت',
      en: 'Ensemble Rehearsal & Stage Preparation Workshop',
    },
    category: 'workshop',
    categoryLabel: { fa: 'کارگاه', en: 'Workshop' },
    level: { fa: 'متوسط تا پیشرفته', en: 'Intermediate – Advanced' },
    duration: { fa: '۶ ساعت کارگاهی', en: '6-hour workshop' },
    author: { fa: 'بخش کارگاه‌ها (نمونه)', en: 'Workshops Division (Sample)' },
    summary: {
      fa: 'راهنمای تمرین مؤثر، تنظیم پارتیتور، هماهنگی روی صحنه و همکاری با تیم صدابرداری در اجراهای زنده.',
      en: 'Practical guidance on productive rehearsals, score preparation, stage etiquette, and live sound coordination.',
    },
    content: {
      fa: 'این کارگاه نمایشی مراحل طراحی تمرین‌های هفتگی، تقسیم نقش‌های اجرایی، تست صدا پیش از اجرا و ارزیابی پس از کنسرت را پوشش می‌دهد.',
      en: 'This sample workshop covers weekly rehearsal planning, part delegation, pre-show soundchecks, and post-concert review practices.',
    },
    imageUrl: ACADEMY_THUMB,
    publishedDate: { fa: 'بهمن ۱۴۰۵', en: 'Feb 2027' },
    isSample: true,
  },
  {
    id: 'edu-instrument-care',
    title: {
      fa: 'اصول نگهداری، کوک و آکوستیک سازهای سنتی',
      en: 'Acoustic Care, Tuning & Maintenance of Traditional Instruments',
    },
    category: 'instrument',
    categoryLabel: { fa: 'آموزش ساز', en: 'Instruments' },
    level: { fa: 'همه سطوح', en: 'All Levels' },
    duration: { fa: '۱۰ دقیقه مطالعه', en: '10 min read' },
    author: { fa: 'انجمن سازندگان و نوازندگان (نمونه)', en: 'Luthiers & Performers Note (Sample)' },
    summary: {
      fa: 'نکات کاربردی درباره رطوبت، دما، تعویض سیم و حفظ کیفیت صدادهی سازهای چوبی و پوستی در اقلیم کرمانشاه.',
      en: 'Practical guidance on humidity, temperature, string replacement, and tone care for wooden and frame instruments.',
    },
    content: {
      fa: 'شرایط اقلیمی و تغییرات فصلی دما تأثیر مستقیمی بر چوب، پوست و کوک سازهای سنتی دارد. رعایت اصول نگهداری روزانه طول عمر ساز و پایداری صدای آن در اجراها را تضمین می‌کند (محتوای نمایشی).',
      en: 'Seasonal temperature and humidity shifts affect instrument wood, skins, and tuning stability. Consistent daily care protects resonance and playability (sample resource).',
    },
    imageUrl: ABOUT_STUDIO_PHOTO,
    publishedDate: { fa: 'آذر ۱۴۰۵', en: 'Dec 2026' },
    isSample: true,
  },
];

export const SAMPLE_ARTISTS: MokArtist[] = [
  {
    id: 'art-sample-1',
    monogram: 'N1',
    name: { fa: 'پروفایل نمونه هنرمند ۱ (تنبور و آواز)', en: 'Sample Artist Profile 1 (Tanbur & Vocal)' },
    specialty: { fa: 'نوازنده و پژوهشگر موسیقی مقامی', en: 'Traditional Performer & Researcher' },
    instruments: [{ fa: 'تنبور', en: 'Tanbur' }, { fa: 'آواز', en: 'Vocal' }],
    city: { fa: 'کرمانشاه', en: 'Kermanshah' },
    bio: {
      fa: 'نمونه نمایشی جهت نشان‌دادن نحوه معرفی نوازندگان، سوابق اجرایی، سازهای تخصصی و فرصت‌های همکاری در شبکه موک پرو.',
      en: 'Demonstration card showing how individual musicians, their repertoire, instruments, and collaboration availability appear on MOKPRO.',
    },
    portfolioHighlights: [
      { fa: 'آماده درج آرشیو کنسرت‌ها و آلبوم‌ها', en: 'Ready for concert & album archives' },
      { fa: 'قابل اتصال به لینک‌های صوتی و تصویری', en: 'Supports audio & video portfolio links' },
    ],
    collaborationTopics: [
      { fa: 'هم‌نوازی گروهی', en: 'Ensemble Performance' },
      { fa: 'کارگاه‌های آموزشی', en: 'Masterclasses & Workshops' },
    ],
    contactEmail: 'info@mokpro.ir',
    socials: { instagram: 'https://instagram.com/mokpro.ir' },
    isSample: true,
  },
  {
    id: 'art-sample-2',
    monogram: 'N2',
    name: { fa: 'پروفایل نمونه هنرمند ۲ (تار و تنظیم)', en: 'Sample Artist Profile 2 (Tar & Arranging)' },
    specialty: { fa: 'آهنگساز، تنظیم‌کننده و مدرس', en: 'Composer, Arranger & Instructor' },
    instruments: [{ fa: 'تار', en: 'Tar' }, { fa: 'سه‌تار', en: 'Setar' }],
    city: { fa: 'اسلام‌آباد غرب', en: 'Eslamabad-e Gharb' },
    bio: {
      fa: 'نمونه نمایشی برای مدرسین و تنظیم‌کنندگانی که مایل به همکاری در پروژه‌های ارکسترال، موسیقی فیلم و آموزش تخصصی هستند.',
      en: 'Demonstration profile for composers and instructors open to orchestral arrangements, scoring, and mentorship.',
    },
    portfolioHighlights: [
      { fa: 'آماده نمایش پارتیتورها و آثار منتشرشده', en: 'Ready for published scores & releases' },
      { fa: 'معرفی سوابق تدریس و کارگاه‌ها', en: 'Teaching credentials & workshop list' },
    ],
    collaborationTopics: [
      { fa: 'آهنگسازی و تنظیم', en: 'Composition & Arranging' },
      { fa: 'پروژه‌های ضبط استودیویی', en: 'Studio Recording Projects' },
    ],
    contactEmail: 'info@mokpro.ir',
    socials: { telegram: 'https://t.me/mokpro' },
    isSample: true,
  },
  {
    id: 'art-sample-3',
    monogram: 'N3',
    name: { fa: 'پروفایل نمونه هنرمند ۳ (ویولن و موسیقی معاصر)', en: 'Sample Artist Profile 3 (Violin & Contemporary)' },
    specialty: { fa: 'نوازنده کلاسیک و موسیقی تلفیقی', en: 'Classical & Fusion Performer' },
    instruments: [{ fa: 'ویولن', en: 'Violin' }, { fa: 'کمانچه', en: 'Kamancheh' }],
    city: { fa: 'کرمانشاه', en: 'Kermanshah' },
    bio: {
      fa: 'نمونه نمایشی برای ارتباط میان نوازندگان سازهای کلاسیک، ایرانی و معاصر و تشکیل آنسامبل‌های جدید در استان کرمانشاه.',
      en: 'Demonstration profile connecting classical, Iranian, and contemporary string players to form new regional ensembles.',
    },
    portfolioHighlights: [
      { fa: 'قابل تکمیل با ویدیوهای اجرا', en: 'Supports live performance clips' },
      { fa: 'آماده اتصال به تقویم اجراها', en: 'Links directly to upcoming events' },
    ],
    collaborationTopics: [
      { fa: 'تشکیل آنسامبل', en: 'Ensemble Formation' },
      { fa: 'موسیقی تلفیقی و مجلسی', en: 'Chamber & Fusion Projects' },
    ],
    contactEmail: 'info@mokpro.ir',
    socials: { instagram: 'https://instagram.com/mokpro.ir' },
    isSample: true,
  },
  {
    id: 'art-sample-4',
    monogram: 'N4',
    name: { fa: 'پروفایل نمونه هنرمند ۴ (دف و کوبه‌ای)', en: 'Sample Artist Profile 4 (Daf & Percussion)' },
    specialty: { fa: 'نوازنده سازهای کوبه‌ای و مربی ریتم', en: 'Percussionist & Rhythm Educator' },
    instruments: [{ fa: 'دف', en: 'Daf' }, { fa: 'تنبک', en: 'Tombak' }],
    city: { fa: 'پاوه', en: 'Paveh' },
    bio: {
      fa: 'نمونه نمایشی برای معرفی نوازندگان سازهای کوبه‌ای، گروه‌های دف‌نوازی و مربیان کارگاه‌های ریتم در سراسر استان.',
      en: 'Demonstration listing for percussionists, daf ensembles, and rhythm workshop leaders across the province.',
    },
    portfolioHighlights: [
      { fa: 'معرفی دوره‌های گروهی ریتم', en: 'Group rhythm workshop listings' },
      { fa: 'آماده ثبت همکاری جشنواره‌ای', en: 'Available for festival collaborations' },
    ],
    collaborationTopics: [
      { fa: 'گروه‌های کوبه‌ای', en: 'Percussion Ensembles' },
      { fa: 'کارگاه ریتم‌خوانی', en: 'Rhythm Literacy Workshops' },
    ],
    contactEmail: 'info@mokpro.ir',
    socials: { telegram: 'https://t.me/mokpro' },
    isSample: true,
  },
];

export const SAMPLE_TESTIMONIALS: MokTestimonial[] = [
  {
    id: 'tst-1',
    monogram: 'ن‌م',
    name: { fa: 'دیدگاه نمونه ۱ — نماینده تشکل موسیقی', en: 'Sample Quote 1 — Organization Representative' },
    role: { fa: 'نماینده انجمن (متن نمایشی)', en: 'Association Representative (Demo)' },
    organization: { fa: 'کانون نمونه کرمانشاه', en: 'Sample Kermanshah Council' },
    quote: {
      fa: '«ایجاد یک مرجع واحد و شفاف برای معرفی تشکل‌ها و زمان‌بندی رویدادهای استان، هماهنگی و هم‌افزایی میان گروه‌ها را بسیار ساده‌تر و حرفه‌ای‌تر می‌کند.»',
      en: '"Having one dignified, unified directory for organizations and provincial event schedules makes coordination across ensembles far more professional."',
    },
    isSample: true,
  },
  {
    id: 'tst-2',
    monogram: 'م‌ک',
    name: { fa: 'دیدگاه نمونه ۲ — مدرس و پژوهشگر موسیقی', en: 'Sample Quote 2 — Music Instructor & Researcher' },
    role: { fa: 'مدرس ساز و تئوری (متن نمایشی)', en: 'Music Educator (Demo)' },
    organization: { fa: 'بخش آموزش نمونه', en: 'Sample Education Center' },
    quote: {
      fa: '«اتصال منابع آموزشی، پژوهش‌های موسیقی منطقه و معرفی کارگاه‌های تخصصی در یک بستر قابل جستجو، به هنرجویان مسیر یادگیری روشنی می‌دهد.»',
      en: '"Bringing educational materials, regional research, and specialized workshops into one searchable archive gives students a much clearer path."',
    },
    isSample: true,
  },
  {
    id: 'tst-3',
    monogram: 'هـ‌ن',
    name: { fa: 'دیدگاه نمونه ۳ — نوازنده و فعال فرهنگی', en: 'Sample Quote 3 — Musician & Cultural Member' },
    role: { fa: 'نوازنده گروه (متن نمایشی)', en: 'Ensemble Performer (Demo)' },
    organization: { fa: 'جامعه هنرمندان کرمانشاه', en: 'Kermanshah Artist Community' },
    quote: {
      fa: '«موک پرو با پیوند دادن هویت فرهنگی کرمانشاه و ابزارهای دیجیتال روز، بستری شایسته برای دیده شدن استعدادهای جوان و آغاز همکاری‌های تازه می‌سازد.»',
      en: '"By bridging Kermanshah’s cultural heritage with modern digital tools, MOKPRO creates a worthy home for emerging talent and new collaborations."',
    },
    isSample: true,
  },
];

export const PLATFORM_STATS = [
  {
    id: 'stat-orgs',
    value: 6,
    suffix: '+',
    label: { fa: 'قالب تشکل آماده ثبت', en: 'Org Profiles Ready' },
    note: { fa: 'نمونه نمایشی', en: 'Sample baseline' },
  },
  {
    id: 'stat-artists',
    value: 4,
    suffix: '+',
    label: { fa: 'ساختار پروفایل هنرمند', en: 'Artist Profile Slots' },
    note: { fa: 'قابل توسعه', en: 'Editable' },
  },
  {
    id: 'stat-events',
    value: 4,
    suffix: '',
    label: { fa: 'رویداد و نشست نمونه', en: 'Sample Events' },
    note: { fa: 'تقویم زنده', en: 'Calendar ready' },
  },
  {
    id: 'stat-edu',
    value: 4,
    suffix: '+',
    label: { fa: 'منبع آموزشی پایه', en: 'Education Guides' },
    note: { fa: 'قابل جستجو', en: 'Searchable' },
  },
];

export function localizeDigits(input: string | number, locale: Locale): string {
  const s = String(input);
  if (locale !== 'fa') return s;
  return s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

export function getOrgCities(locale: Locale): string[] {
  const set = new Set<string>();
  for (const org of SAMPLE_ORGANIZATIONS) {
    set.add(org.city[locale]);
  }
  return Array.from(set);
}

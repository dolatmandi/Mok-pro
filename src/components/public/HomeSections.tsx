import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Compass,
  Download,
  GraduationCap,
  Headphones,
  Heart,
  Layers,
  MapPin,
  MessageCircle,
  Mic,
  Music,
  Palette,
  Play,
  Radio,
  Sliders,
  Sparkles,
  Star,
  Users,
  Video,
  X,
} from 'lucide-react';
import type {
  ArtistProfileItem,
  CmsState,
  CommunityFeedbackPublic,
  EcosystemCardItem,
  VideoItem,
} from '../../types/cms';
import { t } from '../../lib/utils';
import { MokBrandMark, SafeImage } from '../shared/MokBrandMark';
import { useInlineCms } from '../inline/InlineCmsContext';
import { CardEditControls, SectionEditControls } from '../inline/InlineEditorUI';
import { JalaliEventCalendar } from './JalaliEventCalendar';
import {
  AnnouncementsStrip,
  CommunityFeedbackSection,
  FaqAccordionSection,
} from './CommunitySections';
import { toFaDigits } from '../../lib/jalali';

const APP_INVITE_COPY =
  'برای مشاهده امکانات کامل و مشارکت در فعالیت‌های جامعه موسیقی، اپلیکیشن MOK را نصب کنید.';

function resolveIcon(key?: string) {
  switch (key) {
    case 'book':
      return BookOpen;
    case 'sliders':
      return Sliders;
    case 'palette':
      return Palette;
    case 'sparkles':
      return Sparkles;
    case 'graduation':
      return GraduationCap;
    case 'users':
      return Users;
    case 'award':
      return Award;
    case 'compass':
      return Compass;
    case 'map':
      return MapPin;
    case 'calendar':
      return Calendar;
    case 'message':
      return MessageCircle;
    case 'heart':
      return Heart;
    case 'layers':
      return Layers;
    case 'mic':
      return Mic;
    case 'star':
      return Star;
    case 'radio':
      return Radio;
    case 'headphones':
      return Headphones;
    default:
      return Music;
  }
}

interface HomeSectionsProps {
  state: CmsState;
  approvedFeedback: CommunityFeedbackPublic[];
  onNavigate: (path: string) => void;
  onPlayVideo: (video: VideoItem) => void;
}

export function HomeSections({
  state,
  approvedFeedback,
  onNavigate,
  onPlayVideo,
}: HomeSectionsProps) {
  const { editMode, openEditor, publishNow } = useInlineCms();
  const [activeArtist, setActiveArtist] = useState<ArtistProfileItem | null>(null);
  const [activeItemModal, setActiveItemModal] = useState<{
    item: EcosystemCardItem;
    label: string;
  } | null>(null);

  const appInstallUrl = state.settings.appInstallUrl || '/download';
  const meta = (key: string, fallbackTitle: string, fallbackSubtitle = '') => ({
    title: state.sectionMeta?.[key]?.title || fallbackTitle,
    subtitle: state.sectionMeta?.[key]?.subtitle || fallbackSubtitle,
    ctaLabel: state.sectionMeta?.[key]?.ctaLabel || 'نصب اپلیکیشن MOK',
    ctaUrl: state.sectionMeta?.[key]?.ctaUrl || appInstallUrl,
  });

  const handleInstall = (customUrl?: string) => {
    const dest = customUrl || appInstallUrl;
    if (dest.startsWith('http://') || dest.startsWith('https://')) {
      window.open(dest, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate(dest || '/download');
    }
  };

  const mutateAndPublish = async (updater: (next: CmsState) => void, label: string) => {
    const next = structuredClone(state);
    updater(next);
    await publishNow(next, label);
  };

  const deleteEcoItem = (
    collection:
      | 'exhibitions'
      | 'groupPerformances'
      | 'organizationCategories'
      | 'projects'
      | 'activities'
      | 'musicHouses'
      | 'musicClubs',
    id: string
  ) => {
    mutateAndPublish((n) => {
      n[collection] = (n[collection] || []).filter((x) => x.id !== id);
    }, 'حذف آیتم');
  };

  const toggleHideEcoItem = (
    collection:
      | 'exhibitions'
      | 'groupPerformances'
      | 'organizationCategories'
      | 'projects'
      | 'activities'
      | 'musicHouses'
      | 'musicClubs',
    id: string
  ) => {
    mutateAndPublish((n) => {
      const target = (n[collection] || []).find((x) => x.id === id);
      if (target) target.hidden = !target.hidden;
    }, 'تغییر وضعیت نمایش');
  };

  const moveEcoItem = (
    collection:
      | 'exhibitions'
      | 'groupPerformances'
      | 'organizationCategories'
      | 'projects'
      | 'activities'
      | 'musicHouses'
      | 'musicClubs',
    id: string,
    dir: -1 | 1
  ) => {
    mutateAndPublish((n) => {
      const list = [...(n[collection] || [])].sort((a, b) => a.order - b.order);
      const idx = list.findIndex((x) => x.id === id);
      const swapIdx = idx + dir;
      if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;
      [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
      list.forEach((x, i) => {
        x.order = i + 1;
      });
      n[collection] = list;
    }, 'تغییر ترتیب');
  };

  const renderAppInviteStrip = (compact = false) => (
    <div
      className={`mt-8 rounded-xl border border-[#D4AF37]/30 bg-[#F8F5EC]/75 px-5 py-4 flex flex-wrap items-center justify-between gap-4 ${
        compact ? 'text-xs' : 'text-xs sm:text-sm'
      }`}
    >
      <p className="text-[#0F2042] font-medium leading-6">{APP_INVITE_COPY}</p>
      <button
        type="button"
        onClick={() => handleInstall()}
        className="h-9 px-4 rounded-lg bg-[#0F2042] hover:bg-[#152B52] text-[#E5C158] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition"
      >
        <Download className="w-3.5 h-3.5" />
        <span>نصب اپلیکیشن MOK</span>
      </button>
    </div>
  );

  const videos = state.videos.filter((v) => (editMode ? true : v.status === 'published'));
  const featuredVideos = videos.filter((v) => v.featured);
  const news = state.news.filter((n) => (editMode ? true : n.status === 'published')).slice(0, 6);
  const exhibitions = [...(state.exhibitions || [])].filter((x) => (editMode ? true : !x.hidden)).sort((a, b) => a.order - b.order);
  const groups = [...(state.groupPerformances || [])].filter((x) => (editMode ? true : !x.hidden)).sort((a, b) => a.order - b.order);
  const orgCategories = [...(state.organizationCategories || [])].filter((x) => (editMode ? true : !x.hidden)).sort((a, b) => a.order - b.order);
  const projects = [...(state.projects || [])].filter((x) => (editMode ? true : !x.hidden)).sort((a, b) => a.order - b.order);
  const activities = [...(state.activities || [])].filter((x) => (editMode ? true : !x.hidden)).sort((a, b) => a.order - b.order);
  const houses = [...(state.musicHouses || [])].filter((x) => (editMode ? true : !x.hidden)).sort((a, b) => a.order - b.order);
  const clubs = [...(state.musicClubs || [])].filter((x) => (editMode ? true : !x.hidden)).sort((a, b) => a.order - b.order);
  const venues = [...(state.venues || [])].filter((x) => (editMode ? true : !x.hidden)).sort((a, b) => a.order - b.order);
  const events = [...(state.events || [])].filter((x) => (editMode ? true : x.status === 'published' && !x.hidden)).sort((a, b) => a.order - b.order);
  const artists = [...(state.artists || [])].filter((x) => (editMode ? true : x.status === 'published' && !x.hidden)).sort((a, b) => a.order - b.order);

  const heroMeta = meta(
    'hero',
    'فراتر از موسیقی، شبکه‌ای برای ساختن آینده موسیقی',
    'موک پرو درگاه رسمی معرفی اپلیکیشن MOK و اکوسیستم جامعه موسیقی استان کرمانشاه است؛ بستری برای آشنایی با تشکل‌ها، گروه‌نوازی‌ها، نمایشگاه‌ها، رویدادها و خانه‌های تخصصی ساز.'
  );

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION */}
      <section
        id="hero"
        className="relative overflow-hidden border-b border-[#D4AF37]/25"
        style={{
          background:
            'radial-gradient(ellipse at 25% 18%, rgba(212,175,55,0.12) 0%, rgba(248,245,236,0.92) 45%, #FFFFFF 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:py-16 lg:py-20">
          <SectionEditControls
            sectionKey="hero"
            sectionLabel="بخش معرفی اصلی (Hero)"
            onEditHeader={() => openEditor({ kind: 'hero', label: 'Hero' })}
            extraButtons={
              <button
                type="button"
                onClick={() => openEditor({ kind: 'branding', label: 'لوگو و برند' })}
                className="h-7 px-2.5 rounded border border-[#D4AF37]/40 bg-white font-medium cursor-pointer"
              >
                مدیریت لوگوی رسمی
              </button>
            }
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Copy column */}
            <div className="lg:col-span-7 space-y-5 text-right">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#8A6D1B]">
                <span className="h-[1px] w-7 bg-[#D4AF37]" />
                <span>درگاه رسمی اپلیکیشن MOK · استان کرمانشاه</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F2042] leading-[1.35]">
                {heroMeta.title}
              </h1>
              <p className="text-sm sm:text-base leading-8 text-[#374151] max-w-2xl">
                {heroMeta.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleInstall(heroMeta.ctaUrl)}
                  className="h-12 px-6 rounded-xl bg-[#0F2042] hover:bg-[#152B52] text-[#E5C158] text-sm font-extrabold inline-flex items-center gap-2 shadow-md transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{heroMeta.ctaLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => document.getElementById('videos')?.scrollIntoView({ behavior: 'smooth' })}
                  className="h-12 px-6 rounded-xl border border-[#D4AF37]/60 bg-white hover:bg-[#F8F5EC] text-[#0F2042] text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer"
                >
                  <Play className="w-4 h-4 text-[#8A6D1B]" />
                  <span>تماشای ویدیوها و گزارش‌ها</span>
                </button>
              </div>
              <div className="pt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#5B6472] border-t border-[#D4AF37]/20">
                <span>· {toFaDigits(groups.length)} شاخه گروه‌نوازی</span>
                <span>· {toFaDigits(houses.length)} خانه تخصصی ساز</span>
                <span>· {toFaDigits(clubs.length)} کلوب موسیقی</span>
                <span>· {toFaDigits(activities.length)} برنامه و فعالیت</span>
              </div>
            </div>

            {/* Official Logo Composition */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="relative p-4 sm:p-6">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(212,175,55,0.2) 0%, rgba(212,175,55,0.03) 60%, transparent 78%)',
                  }}
                />
                <MokBrandMark
                  logoUrl={state.settings.logoUrl}
                  size={280}
                  className="relative w-56 h-56 sm:w-72 sm:h-72 lg:w-[320px] lg:h-[320px] drop-shadow-xl"
                  alt="لوگوی رسمی MOKPRO — جامعه موسیقی کرمانشاه"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OFFICIAL ANNOUNCEMENTS BANNER */}
      <AnnouncementsStrip
        announcements={state.announcements || []}
        onNavigate={onNavigate}
        onDelete={(id) =>
          mutateAndPublish((n) => {
            n.announcements = (n.announcements || []).filter((a) => a.id !== id);
          }, 'حذف اطلاعیه')
        }
        onToggleStatus={(id) =>
          mutateAndPublish((n) => {
            const target = (n.announcements || []).find((a) => a.id === id);
            if (target) target.status = target.status === 'published' ? 'draft' : 'published';
          }, 'تغییر وضعیت اطلاعیه')
        }
      />

      {/* 3. VIDEOS, INTERVIEWS & ARTISTIC REPORTS (MOVED NEAR TOP!) */}
      <section id="videos" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <SectionEditControls
          sectionKey="videos"
          sectionLabel="ویدیوها، گفتگوها و گزارش‌های هنری"
          onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'videos', label: 'ویدیوها' })}
          onAdd={() => openEditor({ kind: 'video', id: 'new' })}
          addLabel="افزودن ویدیو"
        />
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
              {meta('videos', 'ویدیوها، گفتگوها و گزارش‌های هنری').title}
            </h2>
            <p className="text-sm text-[#4B5563] leading-7">
              {meta('videos', '', 'منتخب ویدیوهای موسیقی، گفتگو با هنرمندان، گزارش‌های فرهنگی و پشت‌صحنه رویدادها.').subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/videos')}
            className="text-xs font-bold text-[#8A6D1B] hover:text-[#0F2042] cursor-pointer"
          >
            مشاهده آرشیو کامل ویدیوها ←
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((vid) => (
            <article
              key={vid.id}
              className="relative group rounded-2xl border border-[#D4AF37]/25 bg-white overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
            >
              <CardEditControls
                onEdit={() => openEditor({ kind: 'video', id: vid.id })}
                onDelete={() =>
                  mutateAndPublish((n) => {
                    n.videos = n.videos.filter((x) => x.id !== vid.id);
                  }, 'حذف ویدیو')
                }
                compact
              />
              <button
                type="button"
                onClick={() => onPlayVideo(vid)}
                className="relative aspect-video w-full bg-[#0F2042] overflow-hidden cursor-pointer text-right"
              >
                <SafeImage
                  src={vid.thumbnailUrl}
                  alt={t(vid.title, 'fa')}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                  fallbackTitle={t(vid.title, 'fa')}
                />
                <div className="absolute inset-0 bg-[#0B1530]/35 group-hover:bg-[#0B1530]/25 transition flex items-center justify-center">
                  <span className="w-14 h-14 rounded-full bg-white/95 text-[#0F2042] flex items-center justify-center shadow-lg group-hover:scale-105 transition">
                    <Play className="w-6 h-6 mr-0.5 fill-current" />
                  </span>
                </div>
                {vid.duration && (
                  <span className="absolute bottom-2.5 left-2.5 rounded bg-[#0B1530]/85 text-white text-[11px] px-2 py-0.5 font-mono">
                    {toFaDigits(vid.duration)}
                  </span>
                )}
              </button>
              <div className="p-4 space-y-1.5 flex-1 flex flex-col">
                <div className="text-[11px] font-semibold text-[#8A6D1B]">
                  {t(vid.category, 'fa', 'ویدیو هنری')}
                  {vid.featured ? ' · منتخب ماه' : ''}
                </div>
                <h3 className="text-sm font-extrabold text-[#0F2042] leading-6">
                  {t(vid.title, 'fa')}
                </h3>
                <p className="text-xs text-[#4B5563] leading-6 line-clamp-2">
                  {t(vid.description, 'fa')}
                </p>
              </div>
            </article>
          ))}
        </div>
        {renderAppInviteStrip(true)}
      </section>

      {/* 4. INTRODUCTION TO MOK APPLICATION */}
      <section id="app-intro" className="bg-[#F8F5EC]/65 border-y border-[#D4AF37]/20 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionEditControls
            sectionKey="app_intro"
            sectionLabel="معرفی اپلیکیشن MOK"
            onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'app_intro', label: 'معرفی اپلیکیشن MOK' })}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042] leading-snug">
                {meta('app_intro', 'اپلیکیشن MOK؛ دنیای کامل جامعه موسیقی در دستان شما').title}
              </h2>
              <p className="text-sm leading-8 text-[#374151]">
                {meta('app_intro', '', APP_INVITE_COPY).subtitle}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-[#242936] pt-1">
                <li>· دسترسی متمرکز به تشکل‌های دانش‌آموزی، دانشجویی، شهروندی، نوازندگان و موزیسین‌ها</li>
                <li>· مشاهده کامل گروه‌نوازی‌ها، خانه‌های تخصصی ساز و کلوب‌های موسیقی</li>
                <li>· اطلاع‌رسانی رویدادها، نمایشگاه‌ها، کارگاه‌های عمومی و اختصاصی</li>
                <li>· بستر رسمی همکاری، معرفی آثار و ارتباط با جامعه موسیقی کرمانشاه</li>
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleInstall()}
                  className="h-11 px-6 rounded-xl bg-[#0F2042] hover:bg-[#152B52] text-[#E5C158] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>دریافت و نصب اپلیکیشن MOK</span>
                </button>
              </div>
            </div>
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/30 shadow-md bg-white">
                <SafeImage
                  src="/src/assets/images/app_showcase_main_1798562737973.jpg"
                  alt="نمایی از اپلیکیشن MOK"
                  className="w-full h-56 sm:h-64 object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/30 shadow-md bg-white mt-6">
                <SafeImage
                  src="/assets/aistudio/mokpro_hero_taq_bostan_enhanced.png"
                  alt="هویت فرهنگی کرمانشاه و طاق‌بستان"
                  className="w-full h-56 sm:h-64 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MUSIC EXHIBITIONS */}
      <section id="exhibitions" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <SectionEditControls
          sectionKey="exhibitions"
          sectionLabel="نمایشگاه‌های موسیقی"
          onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'exhibitions', label: 'نمایشگاه‌های موسیقی' })}
          onAdd={() => openEditor({ kind: 'ecosystem_item', collection: 'exhibitions', collectionLabel: 'نمایشگاه', id: 'new' })}
          addLabel="افزودن نمایشگاه"
        />
        <div className="max-w-2xl mb-8 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
            {meta('exhibitions', 'نمایشگاه‌های موسیقی').title}
          </h2>
          <p className="text-sm text-[#4B5563] leading-7">
            {meta('exhibitions', '', 'آشنایی با نمایشگاه‌های تخصصی ساز، کتاب، لوازم جانبی، هنرهای تجسمی و رویدادهای فرهنگی در اپلیکیشن MOK.').subtitle}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {exhibitions.map((item) => {
            const Icon = resolveIcon(item.iconKey);
            return (
              <article
                key={item.id}
                onClick={() => setActiveItemModal({ item, label: 'نمایشگاه موسیقی' })}
                className="relative group rounded-2xl border border-[#D4AF37]/25 bg-white overflow-hidden shadow-xs hover:shadow-md transition cursor-pointer flex flex-col"
              >
                <CardEditControls
                  onEdit={() => openEditor({ kind: 'ecosystem_item', collection: 'exhibitions', collectionLabel: 'نمایشگاه', id: item.id })}
                  onToggleHide={() => toggleHideEcoItem('exhibitions', item.id)}
                  isHidden={item.hidden}
                  onMovePrev={() => moveEcoItem('exhibitions', item.id, -1)}
                  onMoveNext={() => moveEcoItem('exhibitions', item.id, 1)}
                  onDelete={() => deleteEcoItem('exhibitions', item.id)}
                  compact
                />
                <div className="h-44 bg-[#0F2042] overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="p-4 space-y-2 flex-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#8A6D1B]">
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.category || 'نمایشگاه'}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#0F2042]">{item.title}</h3>
                  <p className="text-xs text-[#4B5563] leading-6">{item.shortDescription}</p>
                </div>
              </article>
            );
          })}
        </div>
        {renderAppInviteStrip()}
      </section>

      {/* 6. GROUP PERFORMANCES (ALL 11 REQUIRED GROUPS) */}
      <section id="groups" className="bg-[#F8F5EC]/55 border-y border-[#D4AF37]/20 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionEditControls
            sectionKey="groups"
            sectionLabel="گروه‌نوازی‌ها"
            onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'groups', label: 'گروه‌نوازی‌ها' })}
            onAdd={() => openEditor({ kind: 'ecosystem_item', collection: 'groupPerformances', collectionLabel: 'گروه‌نوازی', id: 'new' })}
            addLabel="افزودن گروه"
          />
          <div className="max-w-2xl mb-8 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
              {meta('groups', 'گروه‌نوازی‌ها و اجراهای گروهی').title}
            </h2>
            <p className="text-sm text-[#4B5563] leading-7">
              {meta('groups', '', 'معرفی شاخه‌ها و گروه‌های فعال اجرا و هم‌نوازی در اپلیکیشن MOK.').subtitle}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {groups.map((item) => (
              <article
                key={item.id}
                onClick={() => setActiveItemModal({ item, label: 'گروه‌نوازی' })}
                className="relative group rounded-2xl border border-[#D4AF37]/25 bg-white overflow-hidden shadow-xs hover:shadow-md transition cursor-pointer flex flex-col"
              >
                <CardEditControls
                  onEdit={() => openEditor({ kind: 'ecosystem_item', collection: 'groupPerformances', collectionLabel: 'گروه‌نوازی', id: item.id })}
                  onToggleHide={() => toggleHideEcoItem('groupPerformances', item.id)}
                  isHidden={item.hidden}
                  onMovePrev={() => moveEcoItem('groupPerformances', item.id, -1)}
                  onMoveNext={() => moveEcoItem('groupPerformances', item.id, 1)}
                  onDelete={() => deleteEcoItem('groupPerformances', item.id)}
                  compact
                />
                <div className="h-36 bg-[#0F2042] overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <div className="text-[11px] font-semibold text-[#8A6D1B]">
                    {item.category || 'گروه‌نوازی'}
                  </div>
                  <h3 className="text-sm font-extrabold text-[#0F2042] leading-6">{item.title}</h3>
                  <p className="text-xs text-[#4B5563] leading-6 line-clamp-2">
                    {item.shortDescription}
                  </p>
                  {item.videoUrl && (
                    <div className="pt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#0F2042]">
                      <Video className="w-3 h-3 text-[#8A6D1B]" />
                      <span>دارای ویدیو معرفی</span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
          {renderAppInviteStrip()}
        </div>
      </section>

      {/* 7. MUSIC ORGANIZATIONS — RESTRUCTURED (NO FAKE PROFILES, NO SEARCH/FILTER!) */}
      <section id="organizations" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <SectionEditControls
          sectionKey="organizations"
          sectionLabel="تشکل‌های موسیقی در MOK"
          onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'organizations', label: 'تشکل‌ها' })}
          onAdd={() => openEditor({ kind: 'ecosystem_item', collection: 'organizationCategories', collectionLabel: 'دسته‌بندی تشکل', id: 'new' })}
          addLabel="افزودن تشکل"
        />
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-2.5">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
            {meta('organizations', 'جامعه موسیقی کرمانشاه را در MOK بشناسید').title}
          </h2>
          <p className="text-sm text-[#4B5563] leading-8">
            {meta(
              'organizations',
              '',
              'از تشکل‌های موسیقی و گروه‌های نوازندگی تا خانه‌های تخصصی سازها و باشگاه‌های موسیقی؛ دنیای گسترده‌ای از فعالیت‌های هنری در اپلیکیشن MOK منتظر شماست.'
            ).subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {orgCategories.map((item) => {
            const Icon = resolveIcon(item.iconKey);
            return (
              <article
                key={item.id}
                onClick={() => setActiveItemModal({ item, label: 'تشکل موسیقی' })}
                className="relative rounded-2xl border border-[#D4AF37]/30 bg-white p-5 text-center shadow-xs hover:border-[#0F2042]/40 hover:shadow-md transition cursor-pointer flex flex-col items-center gap-3"
              >
                <CardEditControls
                  onEdit={() => openEditor({ kind: 'ecosystem_item', collection: 'organizationCategories', collectionLabel: 'تشکل', id: item.id })}
                  onToggleHide={() => toggleHideEcoItem('organizationCategories', item.id)}
                  isHidden={item.hidden}
                  onDelete={() => deleteEcoItem('organizationCategories', item.id)}
                  compact
                />
                <div className="w-12 h-12 rounded-xl bg-[#0F2042] text-[#E5C158] flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-[#0F2042]">{item.title}</h3>
                  <p className="text-xs text-[#4B5563] leading-6">{item.shortDescription}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl bg-[#0F2042] text-[#F8F5EC] border border-[#D4AF37]/35 p-6 sm:p-8 text-center space-y-3">
          <h3 className="text-base sm:text-lg font-extrabold text-[#E5C158]">
            دوست دارید عضو یک تشکل شوید، به گروه‌های موسیقی بپیوندید یا در فعالیت‌های هنری مشارکت کنید؟
          </h3>
          <p className="text-xs sm:text-sm text-[#F8F5EC]/85">
            ابتدا اپلیکیشن MOK را نصب کنید و درخواست خود را از طریق برنامه ثبت کنید.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => handleInstall()}
              className="h-11 px-6 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B1530] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition"
            >
              <Download className="w-4 h-4" />
              <span>مشاهده و نصب اپلیکیشن MOK</span>
            </button>
          </div>
        </div>
      </section>

      {/* 8. PROJECTS & INITIATIVES */}
      <section id="projects" className="bg-[#F8F5EC]/55 border-y border-[#D4AF37]/20 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionEditControls
            sectionKey="projects"
            sectionLabel="پروژه‌ها و ابتکارات ویژه"
            onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'projects', label: 'پروژه‌ها' })}
            onAdd={() => openEditor({ kind: 'ecosystem_item', collection: 'projects', collectionLabel: 'پروژه', id: 'new' })}
            addLabel="افزودن پروژه"
          />
          <div className="max-w-2xl mb-8 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
              {meta('projects', 'پروژه‌ها و ابتکارات ویژه').title}
            </h2>
            <p className="text-sm text-[#4B5563] leading-7">
              {meta('projects', '', 'طرح‌ها و سامانه‌های راهبردی موک پرو برای هم‌افزایی و توسعه فرهنگی.').subtitle}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.map((item) => (
              <article
                key={item.id}
                onClick={() => setActiveItemModal({ item, label: 'پروژه ویژه' })}
                className="relative group rounded-2xl border border-[#D4AF37]/30 bg-white overflow-hidden shadow-xs hover:shadow-md transition cursor-pointer"
              >
                <CardEditControls
                  onEdit={() => openEditor({ kind: 'ecosystem_item', collection: 'projects', collectionLabel: 'پروژه', id: item.id })}
                  onToggleHide={() => toggleHideEcoItem('projects', item.id)}
                  isHidden={item.hidden}
                  onDelete={() => deleteEcoItem('projects', item.id)}
                  compact
                />
                <div className="h-44 bg-[#0F2042] overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="text-[11px] font-bold text-[#8A6D1B]">
                    {item.category || 'ابتکار ویژه'}
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0F2042]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#4B5563] leading-7">
                    {item.shortDescription}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. EVENTS & FULL MONTHLY JALALI CALENDAR */}
      <section id="events" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <SectionEditControls
          sectionKey="events"
          sectionLabel="رویدادها و تقویم موسیقی"
          onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'events', label: 'رویدادها و تقویم' })}
          onAdd={() => openEditor({ kind: 'event', id: 'new' })}
          addLabel="افزودن رویداد"
        />
        <div className="max-w-2xl mb-8 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
            {meta('events', 'رویدادها و تقویم موسیقی').title}
          </h2>
          <p className="text-sm text-[#4B5563] leading-7">
            {meta('events', '', 'تقویم کامل ماهانه شمسی برای مشاهده برنامه‌ها، کنسرت‌ها، کارگاه‌ها و نمایشگاه‌های موسیقی استان کرمانشاه.').subtitle}
          </p>
        </div>
        <JalaliEventCalendar
          events={events}
          highlights={state.calendarHighlights || []}
          appInstallUrl={appInstallUrl}
          onNavigate={onNavigate}
          onDeleteEvent={(id) =>
            mutateAndPublish((n) => {
              n.events = (n.events || []).filter((e) => e.id !== id);
            }, 'حذف رویداد')
          }
          onToggleHideEvent={(id) =>
            mutateAndPublish((n) => {
              const target = (n.events || []).find((e) => e.id === id);
              if (target) target.hidden = !target.hidden;
            }, 'تغییر وضعیت رویداد')
          }
        />
      </section>

      {/* 10. ACTIVITIES, WORKSHOPS, ARK MUSIC & MUSIC CLINIC (ALL 11 REQUIRED ITEMS) */}
      <section id="activities" className="bg-[#F8F5EC]/55 border-y border-[#D4AF37]/20 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionEditControls
            sectionKey="activities"
            sectionLabel="فعالیت‌ها، کارگاه‌ها، آرک موزیک و کلینیک موزیک"
            onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'activities', label: 'فعالیت‌ها و کارگاه‌ها' })}
            onAdd={() => openEditor({ kind: 'ecosystem_item', collection: 'activities', collectionLabel: 'فعالیت', id: 'new' })}
            addLabel="افزودن فعالیت"
          />
          <div className="max-w-2xl mb-8 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
              {meta('activities', 'فعالیت‌ها، کارگاه‌ها، آرک موزیک و کلینیک موزیک').title}
            </h2>
            <p className="text-sm text-[#4B5563] leading-7">
              {meta('activities', '', 'مروری بر گستره برنامه‌های تخصصی، آموزشی، پژوهشی و هنری اکوسیستم MOK.').subtitle}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {activities.map((item) => {
              const Icon = resolveIcon(item.iconKey);
              return (
                <article
                  key={item.id}
                  onClick={() => setActiveItemModal({ item, label: 'فعالیت MOK' })}
                  className="relative rounded-xl border border-[#D4AF37]/25 bg-white p-4 shadow-xs hover:border-[#0F2042]/35 transition cursor-pointer flex items-start gap-3"
                >
                  <CardEditControls
                    onEdit={() => openEditor({ kind: 'ecosystem_item', collection: 'activities', collectionLabel: 'فعالیت', id: item.id })}
                    onToggleHide={() => toggleHideEcoItem('activities', item.id)}
                    isHidden={item.hidden}
                    onDelete={() => deleteEcoItem('activities', item.id)}
                    compact
                  />
                  <div className="w-10 h-10 rounded-lg bg-[#F8F5EC] border border-[#D4AF37]/30 text-[#0F2042] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-[10px] font-semibold text-[#8A6D1B]">
                      {item.category || 'برنامه'}
                    </div>
                    <h3 className="text-sm font-extrabold text-[#0F2042] leading-6">{item.title}</h3>
                    <p className="text-xs text-[#4B5563] leading-6">{item.shortDescription}</p>
                  </div>
                </article>
              );
            })}
          </div>
          {renderAppInviteStrip()}
        </div>
      </section>

      {/* 11. HOUSES OF MUSICIANS (ALL 11 REQUIRED HOUSES) */}
      <section id="houses" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <SectionEditControls
          sectionKey="houses"
          sectionLabel="خانه‌های تخصصی نوازندگان و سازها"
          onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'houses', label: 'خانه‌های ساز' })}
          onAdd={() => openEditor({ kind: 'ecosystem_item', collection: 'musicHouses', collectionLabel: 'خانه ساز', id: 'new' })}
          addLabel="افزودن خانه"
        />
        <div className="max-w-2xl mb-8 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
            {meta('houses', 'خانه‌های تخصصی نوازندگان و سازها').title}
          </h2>
          <p className="text-sm text-[#4B5563] leading-7">
            {meta('houses', '', 'اجتماعات تخصصی هر ساز برای هم‌اندیشی، تبادل تجربه و رشد هنرجویان و نوازندگان.').subtitle}
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {houses.map((item) => {
            const Icon = resolveIcon(item.iconKey);
            return (
              <article
                key={item.id}
                onClick={() => setActiveItemModal({ item, label: 'خانه تخصصی' })}
                className="relative rounded-xl border border-[#D4AF37]/25 bg-white p-4 text-center hover:border-[#0F2042]/40 hover:shadow-sm transition cursor-pointer space-y-2"
              >
                <CardEditControls
                  onEdit={() => openEditor({ kind: 'ecosystem_item', collection: 'musicHouses', collectionLabel: 'خانه ساز', id: item.id })}
                  onToggleHide={() => toggleHideEcoItem('musicHouses', item.id)}
                  isHidden={item.hidden}
                  onDelete={() => deleteEcoItem('musicHouses', item.id)}
                  compact
                />
                <div className="w-10 h-10 mx-auto rounded-full bg-[#0F2042] text-[#E5C158] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-xs sm:text-sm font-extrabold text-[#0F2042]">{item.title}</h3>
                <p className="text-[11px] text-[#5B6472] leading-5 line-clamp-2">
                  {item.shortDescription}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 12. MUSIC CLUBS (ALL 6 REQUIRED CLUBS) */}
      <section id="clubs" className="bg-[#0F2042] text-[#F8F5EC] py-14 sm:py-16 border-y border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionEditControls
            sectionKey="clubs"
            sectionLabel="کلوب‌های موسیقی"
            onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'clubs', label: 'کلوب‌های موسیقی' })}
            onAdd={() => openEditor({ kind: 'ecosystem_item', collection: 'musicClubs', collectionLabel: 'کلوب موسیقی', id: 'new' })}
            addLabel="افزودن کلوب"
          />
          <div className="max-w-2xl mb-8 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#E5C158]">
              {meta('clubs', 'کلوب‌های موسیقی').title}
            </h2>
            <p className="text-sm text-[#F8F5EC]/80 leading-7">
              {meta('clubs', '', 'فضای تخصصی دوستداران و فعالان سبک‌های گوناگون موسیقی در اپلیکیشن MOK.').subtitle}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {clubs.map((item) => {
              const Icon = resolveIcon(item.iconKey);
              return (
                <article
                  key={item.id}
                  onClick={() => setActiveItemModal({ item, label: 'کلوب موسیقی' })}
                  className="relative rounded-xl border border-[#D4AF37]/35 bg-[#152B52]/70 p-4 text-center hover:border-[#E5C158] transition cursor-pointer space-y-2"
                >
                  <CardEditControls
                    onEdit={() => openEditor({ kind: 'ecosystem_item', collection: 'musicClubs', collectionLabel: 'کلوب', id: item.id })}
                    onToggleHide={() => toggleHideEcoItem('musicClubs', item.id)}
                    isHidden={item.hidden}
                    onDelete={() => deleteEcoItem('musicClubs', item.id)}
                    compact
                  />
                  <div className="w-10 h-10 mx-auto rounded-lg bg-[#D4AF37]/15 text-[#E5C158] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-extrabold text-white">{item.title}</h3>
                  <p className="text-[11px] text-[#F8F5EC]/75 leading-5 line-clamp-2">
                    {item.shortDescription}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. HALLS & LIVE PERFORMANCE VENUES (CMS-DRIVEN) */}
      <section id="venues" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <SectionEditControls
          sectionKey="venues"
          sectionLabel="تالارها و فضاهای اجرای زنده"
          onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'venues', label: 'تالارها و سالن‌ها' })}
          onAdd={() => openEditor({ kind: 'venue', id: 'new' })}
          addLabel="افزودن تالار"
        />
        <div className="max-w-2xl mb-8 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
            {meta('venues', 'تالارها و فضاهای اجرای زنده').title}
          </h2>
          <p className="text-sm text-[#4B5563] leading-7">
            {meta('venues', '', 'معرفی سالن‌ها و فضاهای استاندارد برگزاری کنسرت، نشست و اجراهای گروهی.').subtitle}
          </p>
        </div>
        {venues.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D4AF37]/40 bg-[#F8F5EC]/45 p-8 text-center space-y-2">
            <Building2 className="w-7 h-7 mx-auto text-[#8A6D1B]" />
            <p className="text-sm font-bold text-[#0F2042]">
              اطلاعات رسمی تالارها و سالن‌های اجرا از طریق پنل مدیریت و اپلیکیشن MOK تکمیل می‌شود.
            </p>
            <p className="text-xs text-[#5B6472]">
              مدیران مجاز می‌توانند از طریق حالت ویرایش مستقیم، تالارها و سالن‌های تأییدشده را اضافه یا منتشر کنند.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {venues.map((v) => (
              <article
                key={v.id}
                className="relative rounded-2xl border border-[#D4AF37]/25 bg-white overflow-hidden shadow-xs"
              >
                <CardEditControls
                  onEdit={() => openEditor({ kind: 'venue', id: v.id })}
                  onDelete={() =>
                    mutateAndPublish((n) => {
                      n.venues = (n.venues || []).filter((x) => x.id !== v.id);
                    }, 'حذف تالار')
                  }
                  compact
                />
                <div className="h-44 bg-[#0F2042]">
                  <SafeImage src={v.imageUrl} alt={v.name} className="w-full h-full object-cover" fallbackTitle={v.name} />
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#8A6D1B]">
                    {v.city}
                    {v.capacity ? ` · ظرفیت: ${toFaDigits(v.capacity)}` : ''}
                  </div>
                  <h3 className="text-base font-extrabold text-[#0F2042]">{v.name}</h3>
                  <p className="text-xs text-[#4B5563] leading-6">{v.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 14. NEWS & MONTHLY SELECTED VIDEOS */}
      <section id="news" className="bg-[#F8F5EC]/55 border-y border-[#D4AF37]/20 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionEditControls
            sectionKey="news"
            sectionLabel="موسیقی، اخبار هنری و برگزیدگان ماه"
            onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'news', label: 'اخبار و برگزیدگان' })}
            onAdd={() => openEditor({ kind: 'news', id: 'new' })}
            addLabel="افزودن خبر"
          />
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
                {meta('news', 'موسیقی، اخبار هنری و برگزیدگان ماه').title}
              </h2>
              <p className="text-sm text-[#4B5563] leading-7">
                {meta('news', '', 'پوشش تازه‌ترین رویدادهای فرهنگی، برگزیدگان و ویدیوهای منتخب ماه.').subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/news')}
              className="text-xs font-bold text-[#8A6D1B] hover:text-[#0F2042] cursor-pointer"
            >
              آرشیو کامل اخبار ←
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {news.map((article) => (
              <article
                key={article.id}
                onClick={() => onNavigate(`/news/${encodeURIComponent(article.slug)}`)}
                className="relative group rounded-2xl border border-[#D4AF37]/25 bg-white overflow-hidden shadow-xs hover:shadow-md transition cursor-pointer flex flex-col"
              >
                <CardEditControls
                  onEdit={() => openEditor({ kind: 'news', id: article.id })}
                  onDelete={() =>
                    mutateAndPublish((n) => {
                      n.news = n.news.filter((x) => x.id !== article.id);
                    }, 'حذف خبر')
                  }
                  compact
                />
                <div className="h-44 bg-[#0F2042] overflow-hidden">
                  <SafeImage
                    src={article.featuredImage}
                    alt={t(article.title, 'fa')}
                    className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                    fallbackTitle={t(article.title, 'fa')}
                  />
                </div>
                <div className="p-4 space-y-2 flex-1">
                  <div className="text-[11px] font-semibold text-[#8A6D1B]">
                    {t(article.category, 'fa')} · {toFaDigits(article.publishedAt)}
                  </div>
                  <h3 className="text-sm font-extrabold text-[#0F2042] leading-6">
                    {t(article.title, 'fa')}
                  </h3>
                  <p className="text-xs text-[#4B5563] leading-6 line-clamp-2">
                    {t(article.excerpt, 'fa')}
                  </p>
                </div>
              </article>
            ))}
          </div>
          {featuredVideos.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#D4AF37]/25">
              <h3 className="text-sm font-extrabold text-[#0F2042] mb-4">ویدیوهای منتخب ماه</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {featuredVideos.map((vid) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => onPlayVideo(vid)}
                    className="flex items-center gap-3 rounded-xl border border-[#D4AF37]/25 bg-white p-2.5 text-right hover:border-[#0F2042]/40 transition cursor-pointer"
                  >
                    <div className="w-24 h-16 rounded-lg overflow-hidden bg-[#0F2042] shrink-0">
                      <SafeImage src={vid.thumbnailUrl} alt={t(vid.title, 'fa')} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0F2042] truncate">{t(vid.title, 'fa')}</div>
                      <div className="text-[11px] text-[#8A6D1B] mt-0.5">پخش ویدیو منتخب</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 15. ARTIST & MUSICIAN NETWORK (COMPACT 2-COLUMN ON MOBILE!) */}
      <section id="artists" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <SectionEditControls
          sectionKey="artists"
          sectionLabel="شبکه هنرمندان و نوازندگان"
          onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'artists', label: 'شبکه هنرمندان' })}
          onAdd={() => openEditor({ kind: 'artist', id: 'new' })}
          addLabel="افزودن هنرمند"
        />
        <div className="max-w-2xl mb-8 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">
            {meta('artists', 'شبکه هنرمندان و نوازندگان').title}
          </h2>
          <p className="text-sm text-[#4B5563] leading-7">
            {meta('artists', '', 'معرفی نوازندگان، خوانندگان و مدرسین فعال در جامعه موسیقی کرمانشاه.').subtitle}
          </p>
        </div>

        {artists.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D4AF37]/40 bg-[#F8F5EC]/45 p-8 text-center space-y-2">
            <Users className="w-7 h-7 mx-auto text-[#8A6D1B]" />
            <p className="text-sm font-bold text-[#0F2042]">
              پروفایل هنرمندان پس از تأیید رسمی در این بخش منتشر می‌شود.
            </p>
            <p className="text-xs text-[#5B6472] leading-6">
              برای معرفی خود و مشارکت در شبکه هنرمندان، اپلیکیشن MOK را نصب کنید.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {artists.map((ar) => (
              <article
                key={ar.id}
                onClick={() => setActiveArtist(ar)}
                className="relative rounded-xl border border-[#D4AF37]/25 bg-white overflow-hidden shadow-xs hover:shadow-md transition cursor-pointer flex flex-col"
              >
                <CardEditControls
                  onEdit={() => openEditor({ kind: 'artist', id: ar.id })}
                  onDelete={() =>
                    mutateAndPublish((n) => {
                      n.artists = (n.artists || []).filter((x) => x.id !== ar.id);
                    }, 'حذف هنرمند')
                  }
                  compact
                />
                <div className="aspect-square bg-[#0F2042] overflow-hidden">
                  <SafeImage
                    src={ar.imageUrl}
                    alt={ar.name}
                    className="w-full h-full object-cover"
                    fallbackTitle={ar.name}
                  />
                </div>
                <div className="p-2.5 sm:p-3 space-y-0.5 text-center">
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#0F2042] truncate">
                    {ar.name}
                  </h3>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-[#8A6D1B] truncate">
                    {ar.instrument}
                  </div>
                  <div className="text-[10px] text-[#5B6472] truncate">{ar.specialty}</div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 16. COMMUNITY FEEDBACK */}
      <div className="bg-[#F8F5EC]/45 border-y border-[#D4AF37]/20">
        <CommunityFeedbackSection
          title={meta('feedback', 'دیدگاه اعضای جامعه موسیقی').title}
          subtitle={meta('feedback', '', 'نظرات تأییدشده همراهان و امکان ارسال دیدگاه جدید برای بررسی توسط مدیریت.').subtitle}
          approvedFeedback={approvedFeedback}
        />
      </div>

      {/* 17. FAQ SECTION */}
      <FaqAccordionSection
        title={meta('faq', 'پرسش‌های متداول').title}
        subtitle={meta('faq', '', 'پاسخ پرسش‌های شما درباره MOK، جامعه موسیقی و فعالیت‌های ما.').subtitle}
        state={state}
        onDeleteFaq={(id) =>
          mutateAndPublish((n) => {
            n.faqs = n.faqs.filter((f) => f.id !== id);
          }, 'حذف پرسش متداول')
        }
      />

      {/* 18. APPLICATION INSTALLATION CTA (REPLACES OLD MEMBERSHIP/ORG-REGISTRATION CTA) */}
      <section id="app-cta" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 pt-4">
        <SectionEditControls
          sectionKey="app_cta"
          sectionLabel="دعوت به نصب اپلیکیشن MOK"
          onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'app_cta', label: 'دعوت به نصب' })}
        />
        <div className="rounded-2xl bg-gradient-to-l from-[#0F2042] via-[#152B52] to-[#0B1530] border border-[#D4AF37]/45 p-8 sm:p-12 text-center text-[#F8F5EC] space-y-4 shadow-lg">
          <MokBrandMark logoUrl={state.settings.logoUrl} size={74} className="mx-auto ring-2 ring-[#D4AF37]/40 bg-white/95" compact />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#E5C158] max-w-2xl mx-auto leading-snug">
            {meta('app_cta', 'برای ورود به دنیای کامل موسیقی کرمانشاه، MOK را نصب کنید').title}
          </h2>
          <p className="text-xs sm:text-sm text-[#F8F5EC]/85 max-w-xl mx-auto leading-8">
            {meta(
              'app_cta',
              '',
              'تمامی خدمات عضویت در تشکل‌ها، گروه‌نوازی‌ها، ثبت‌نام در رویدادها، کارگاه‌ها و نمایشگاه‌ها از طریق اپلیکیشن MOK ارائه می‌شود.'
            ).subtitle}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleInstall(meta('app_cta', '').ctaUrl)}
              className="h-12 px-8 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B1530] text-sm font-extrabold inline-flex items-center gap-2 transition cursor-pointer shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>{meta('app_cta', '').ctaLabel}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Ecosystem Item Preview Modal */}
      {activeItemModal && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0B1530]/65 backdrop-blur-xs p-4"
          onClick={() => setActiveItemModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-[#D4AF37]/40 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {activeItemModal.item.imageUrl && (
              <div className="relative h-52 bg-[#0F2042]">
                <SafeImage
                  src={activeItemModal.item.imageUrl}
                  alt={activeItemModal.item.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveItemModal(null)}
                  className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/95 text-[#0F2042] inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#8A6D1B]">
                  {activeItemModal.item.category || activeItemModal.label}
                </span>
                {!activeItemModal.item.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setActiveItemModal(null)}
                    className="w-8 h-8 rounded-lg hover:bg-[#F8F5EC] inline-flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <h3 className="text-lg font-extrabold text-[#0F2042]">
                {activeItemModal.item.title}
              </h3>
              <p className="text-xs sm:text-sm leading-7 text-[#374151]">
                {activeItemModal.item.fullDescription || activeItemModal.item.shortDescription}
              </p>
              {activeItemModal.item.videoUrl && (
                <a
                  href={activeItemModal.item.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2042] hover:text-[#8A6D1B]"
                >
                  <Video className="w-4 h-4" /> مشاهده ویدیو معرفی
                </a>
              )}
              <div className="pt-3 border-t border-[#D4AF37]/20 space-y-2">
                <p className="text-xs text-[#4B5563]">{APP_INVITE_COPY}</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveItemModal(null);
                    handleInstall(activeItemModal.item.linkUrl || appInstallUrl);
                  }}
                  className="w-full h-10 rounded-lg bg-[#0F2042] text-[#E5C158] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>نصب اپلیکیشن MOK</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Artist Profile Modal */}
      {activeArtist && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0B1530]/65 backdrop-blur-xs p-4"
          onClick={() => setActiveArtist(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-[#D4AF37]/40 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 bg-[#0F2042]">
              <SafeImage src={activeArtist.imageUrl} alt={activeArtist.name} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setActiveArtist(null)}
                className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/95 text-[#0F2042] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-right">
              <div>
                <h3 className="text-lg font-extrabold text-[#0F2042]">{activeArtist.name}</h3>
                <p className="text-xs font-bold text-[#8A6D1B]">
                  {activeArtist.instrument} · {activeArtist.specialty}
                </p>
              </div>
              <p className="text-xs sm:text-sm leading-7 text-[#374151]">{activeArtist.bio}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {activeArtist.instagramUrl && (
                  <a href={activeArtist.instagramUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg border border-[#D4AF37]/40 text-xs font-semibold text-[#0F2042]">
                    اینستاگرام
                  </a>
                )}
                {activeArtist.telegramUrl && (
                  <a href={activeArtist.telegramUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg border border-[#D4AF37]/40 text-xs font-semibold text-[#0F2042]">
                    تلگرام
                  </a>
                )}
                {activeArtist.videoUrl && (
                  <a href={activeArtist.videoUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-[#0F2042] text-[#E5C158] text-xs font-semibold">
                    مشاهده ویدیو
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { Check, Rocket, Trash2, Upload, Video, X } from 'lucide-react';
import type {
  ArtistProfileItem,
  CalendarDayHighlight,
  CalendarEventItem,
  CalendarHighlightCategory,
  CmsState,
  EcosystemCardItem,
  FaqItem,
  NewsItem,
  OfficialAnnouncement,
  VenueItem,
  VideoItem,
} from '../../types/cms';
import { api } from '../../lib/api';
import { useInlineCms } from './InlineCmsContext';
import { formatJalaliFromIso, getTodayJalali, toFaDigits } from '../../lib/jalali';

interface InlineEditModalProps {
  state: CmsState;
}

const HIGHLIGHT_PRESETS: {
  id: CalendarHighlightCategory;
  label: string;
  color: string;
}[] = [
  { id: 'concert', label: 'کنسرت', color: '#0F2042' },
  { id: 'event', label: 'رویداد', color: '#C59B27' },
  { id: 'workshop', label: 'کارگاه', color: '#1E6091' },
  { id: 'exhibition', label: 'نمایشگاه', color: '#7A5414' },
  { id: 'announcement', label: 'اطلاعیه مهم', color: '#B42318' },
];

export function InlineEditModal({ state }: InlineEditModalProps) {
  const {
    activeEditor,
    closeEditor,
    publishNow,
    saving,
    communityFeedback,
    faqSubmissions,
    refreshModeration,
  } = useInlineCms();

  const [form, setForm] = useState<Record<string, any>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const [faqAnswers, setFaqAnswers] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement | null>(null);
  const videoFileRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetField = useRef<string>('imageUrl');

  useEffect(() => {
    setUploadErr('');
    if (!activeEditor) {
      setForm({});
      return;
    }

    if (activeEditor.kind === 'section_meta') {
      const m = state.sectionMeta?.[activeEditor.sectionKey] || {
        title: '',
        subtitle: '',
        ctaLabel: '',
        ctaUrl: '',
        hidden: false,
      };
      setForm({ ...m });
    } else if (activeEditor.kind === 'hero') {
      const m = state.sectionMeta?.hero || { title: '', subtitle: '', ctaLabel: 'نصب اپلیکیشن MOK', ctaUrl: '/download' };
      const heroSec = state.homeSections.find((s) => s.type === 'hero');
      setForm({
        title: m.title || heroSec?.title.fa || '',
        subtitle: m.subtitle || heroSec?.subtitle.fa || '',
        ctaLabel: m.ctaLabel || 'نصب اپلیکیشن MOK',
        ctaUrl: m.ctaUrl || state.settings.appInstallUrl || '/download',
        logoUrl: state.settings.logoUrl || '/assets/brand/mokpro-logo-512.webp',
        appInstallUrl: state.settings.appInstallUrl || '/download',
      });
    } else if (activeEditor.kind === 'branding') {
      setForm({
        logoUrl: state.settings.logoUrl || '/assets/brand/mokpro-logo-512.webp',
        appInstallUrl: state.settings.appInstallUrl || '/download',
        siteName: state.settings.siteName || 'MOKPRO',
      });
    } else if (activeEditor.kind === 'announcement') {
      if (activeEditor.id === 'new') {
        setForm({
          id: `ann-${Date.now()}`,
          title: '',
          description: '',
          date: formatJalaliFromIso(getTodayJalali().iso),
          linkUrl: '/download',
          linkLabel: 'مشاهده جزئیات',
          priority: 'important',
          dismissible: true,
          status: 'published',
          order: (state.announcements?.length || 0) + 1,
        });
      } else {
        const found = (state.announcements || []).find((a) => a.id === activeEditor.id);
        setForm(found ? { ...found } : {});
      }
    } else if (activeEditor.kind === 'ecosystem_item') {
      const list = state[activeEditor.collection] || [];
      if (activeEditor.id === 'new') {
        setForm({
          id: `${activeEditor.collection.slice(0, 4)}-${Date.now()}`,
          title: '',
          category: '',
          shortDescription: '',
          fullDescription: '',
          imageUrl: '',
          videoUrl: '',
          linkUrl: '',
          hidden: false,
          order: list.length + 1,
        });
      } else {
        const found = list.find((it) => it.id === activeEditor.id);
        setForm(found ? { ...found } : {});
      }
    } else if (activeEditor.kind === 'venue') {
      const list = state.venues || [];
      if (activeEditor.id === 'new') {
        setForm({
          id: `ven-${Date.now()}`,
          name: '',
          city: 'کرمانشاه',
          address: '',
          capacity: '',
          description: '',
          imageUrl: '',
          linkUrl: '',
          hidden: false,
          order: list.length + 1,
        });
      } else {
        const found = list.find((v) => v.id === activeEditor.id);
        setForm(found ? { ...found } : {});
      }
    } else if (activeEditor.kind === 'event') {
      const list = state.events || [];
      if (activeEditor.id === 'new') {
        setForm({
          id: `evt-${Date.now()}`,
          title: '',
          dateIso: activeEditor.defaultDateIso || getTodayJalali().iso,
          startTime: '۱۹:۰۰',
          endTime: '۲۱:۰۰',
          location: 'کرمانشاه',
          category: 'event',
          shortDescription: '',
          fullDescription: '',
          coverImage: '',
          videoUrl: '',
          status: 'published',
          hidden: false,
          order: list.length + 1,
        });
      } else {
        const found = list.find((e) => e.id === activeEditor.id);
        setForm(found ? { ...found } : {});
      }
    } else if (activeEditor.kind === 'calendar_day') {
      const existing = (state.calendarHighlights || []).find(
        (h) => h.dateIso === activeEditor.dateIso
      );
      setForm(
        existing
          ? { ...existing }
          : {
              id: `chl-${Date.now()}`,
              dateIso: activeEditor.dateIso,
              label: '',
              category: 'event',
              color: '#C59B27',
              note: '',
            }
      );
    } else if (activeEditor.kind === 'artist') {
      const list = state.artists || [];
      if (activeEditor.id === 'new') {
        setForm({
          id: `art-${Date.now()}`,
          name: '',
          specialty: '',
          instrument: '',
          bio: '',
          imageUrl: '',
          instagramUrl: '',
          telegramUrl: '',
          portfolioUrl: '',
          videoUrl: '',
          status: 'published',
          hidden: false,
          order: list.length + 1,
        });
      } else {
        const found = list.find((a) => a.id === activeEditor.id);
        setForm(found ? { ...found } : {});
      }
    } else if (activeEditor.kind === 'video') {
      if (activeEditor.id === 'new') {
        setForm({
          id: `vid-${Date.now()}`,
          title: '',
          description: '',
          category: 'گزارش هنری',
          thumbnailUrl: '',
          sourceType: 'embed',
          embedUrl: '',
          videoUrl: '',
          duration: '۰۳:۰۰',
          featured: false,
          status: 'published',
          order: state.videos.length + 1,
        });
      } else {
        const found = state.videos.find((v) => v.id === activeEditor.id);
        setForm(
          found
            ? {
                id: found.id,
                title: found.title.fa,
                description: found.description.fa,
                category: found.category.fa,
                thumbnailUrl: found.thumbnailUrl,
                sourceType: found.sourceType,
                embedUrl: found.embedUrl,
                videoUrl: found.videoUrl,
                duration: found.duration,
                featured: Boolean(found.featured),
                status: found.status,
                order: found.order,
              }
            : {}
        );
      }
    } else if (activeEditor.kind === 'news') {
      if (activeEditor.id === 'new') {
        setForm({
          id: `news-${Date.now()}`,
          slug: `news-${Date.now()}`,
          title: '',
          excerpt: '',
          category: 'اخبار موسیقی',
          featuredImage: '',
          author: 'تحریریه MOKPRO',
          status: 'published',
          body: '',
        });
      } else {
        const found = state.news.find((n) => n.id === activeEditor.id);
        setForm(
          found
            ? {
                id: found.id,
                slug: found.slug,
                title: found.title.fa,
                excerpt: found.excerpt.fa,
                category: found.category.fa,
                featuredImage: found.featuredImage,
                author: found.author,
                status: found.status,
                body: found.blocks
                  .filter((b) => b.text?.fa)
                  .map((b) => b.text!.fa)
                  .join('\n\n'),
              }
            : {}
        );
      }
    } else if (activeEditor.kind === 'faq') {
      if (activeEditor.id === 'new') {
        setForm({
          id: `faq-${Date.now()}`,
          question: '',
          answer: '',
          category: 'عمومی',
          status: 'published',
          order: state.faqs.length + 1,
        });
      } else {
        const found = state.faqs.find((f) => f.id === activeEditor.id);
        setForm(
          found
            ? {
                id: found.id,
                question: found.question.fa,
                answer: found.answer.fa,
                category: found.category.fa,
                status: found.status,
                order: found.order,
              }
            : {}
        );
      }
    } else if (activeEditor.kind === 'footer') {
      setForm({
        logoUrl: state.footer.logoUrl || state.settings.logoUrl,
        description: state.footer.description.fa || '',
        contactEmail: state.footer.contactEmail || '',
        contactPhone: state.footer.contactPhone || '',
        contactAddress: state.footer.contactAddress.fa || '',
        copyright: state.footer.copyright.fa || '',
        telegramUrl: state.settings.contactInfo?.telegramUrl || '',
        instagramUrl: state.settings.contactInfo?.instagramUrl || '',
        youtubeUrl: state.settings.contactInfo?.youtubeUrl || '',
        appInstallUrl: state.settings.appInstallUrl || '/download',
      });
    }
  }, [activeEditor, state]);

  if (!activeEditor) return null;

  const triggerUpload = (field: string) => {
    uploadTargetField.current = field;
    fileRef.current?.click();
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setUploadErr('');
    try {
      const res = await api.directReplaceImage({
        file,
        folder: activeEditor.kind === 'branding' || activeEditor.kind === 'hero' ? 'branding' : 'general',
        syncPublished: true,
      });
      setForm((prev) => ({ ...prev, [uploadTargetField.current]: res.url }));
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'خطا در بارگذاری تصویر');
    } finally {
      setUploading(false);
    }
  };

  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setUploadErr('');
    try {
      const res = await api.uploadVideo(file);
      setForm((prev) => ({ ...prev, videoUrl: res.videoUrl, sourceType: 'upload' }));
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'خطا در بارگذاری ویدیو');
    } finally {
      setUploading(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = structuredClone(state);
    let label = 'ویرایش مستقیم';

    if (activeEditor.kind === 'section_meta') {
      next.sectionMeta = next.sectionMeta || {};
      next.sectionMeta[activeEditor.sectionKey] = {
        title: String(form.title || ''),
        subtitle: String(form.subtitle || ''),
        ctaLabel: String(form.ctaLabel || ''),
        ctaUrl: String(form.ctaUrl || ''),
        hidden: Boolean(form.hidden),
      };
      label = `به‌روزرسانی عنوان بخش ${activeEditor.label}`;
    } else if (activeEditor.kind === 'hero') {
      next.sectionMeta = next.sectionMeta || {};
      next.sectionMeta.hero = {
        title: String(form.title || ''),
        subtitle: String(form.subtitle || ''),
        ctaLabel: String(form.ctaLabel || 'نصب اپلیکیشن MOK'),
        ctaUrl: String(form.ctaUrl || '/download'),
      };
      if (form.logoUrl) {
        next.settings.logoUrl = String(form.logoUrl);
        next.footer.logoUrl = String(form.logoUrl);
      }
      if (form.appInstallUrl) next.settings.appInstallUrl = String(form.appInstallUrl);
      label = 'ویرایش بخش اصلی (Hero) و لینک اپلیکیشن';
    } else if (activeEditor.kind === 'branding') {
      if (form.logoUrl) {
        next.settings.logoUrl = String(form.logoUrl);
        next.footer.logoUrl = String(form.logoUrl);
      }
      if (form.appInstallUrl) next.settings.appInstallUrl = String(form.appInstallUrl);
      if (form.siteName) next.settings.siteName = String(form.siteName);
      label = 'به‌روزرسانی لوگوی رسمی و تنظیمات برند';
    } else if (activeEditor.kind === 'announcement') {
      const list = [...(next.announcements || [])];
      const rec: OfficialAnnouncement = {
        id: String(form.id),
        title: String(form.title || '').trim(),
        description: String(form.description || '').trim(),
        date: String(form.date || ''),
        linkUrl: String(form.linkUrl || '').trim() || undefined,
        linkLabel: String(form.linkLabel || '').trim() || undefined,
        priority: form.priority || 'normal',
        dismissible: Boolean(form.dismissible),
        status: form.status === 'draft' ? 'draft' : 'published',
        order: Number(form.order) || list.length + 1,
      };
      const idx = list.findIndex((a) => a.id === rec.id);
      if (idx >= 0) list[idx] = rec;
      else list.unshift(rec);
      next.announcements = list;
      label = `انتشار اطلاعیه: ${rec.title}`;
    } else if (activeEditor.kind === 'ecosystem_item') {
      const list = [...(next[activeEditor.collection] || [])];
      const rec: EcosystemCardItem = {
        id: String(form.id),
        title: String(form.title || '').trim(),
        category: String(form.category || '').trim() || undefined,
        shortDescription: String(form.shortDescription || '').trim(),
        fullDescription: String(form.fullDescription || '').trim() || undefined,
        imageUrl: String(form.imageUrl || '').trim() || undefined,
        videoUrl: String(form.videoUrl || '').trim() || undefined,
        linkUrl: String(form.linkUrl || '').trim() || undefined,
        hidden: Boolean(form.hidden),
        order: Number(form.order) || list.length + 1,
      };
      const idx = list.findIndex((x) => x.id === rec.id);
      if (idx >= 0) list[idx] = rec;
      else list.push(rec);
      next[activeEditor.collection] = list;
      label = `ویرایش ${activeEditor.collectionLabel}: ${rec.title}`;
    } else if (activeEditor.kind === 'venue') {
      const list = [...(next.venues || [])];
      const rec: VenueItem = {
        id: String(form.id),
        name: String(form.name || '').trim(),
        city: String(form.city || 'کرمانشاه').trim(),
        address: String(form.address || '').trim() || undefined,
        capacity: String(form.capacity || '').trim() || undefined,
        description: String(form.description || '').trim(),
        imageUrl: String(form.imageUrl || '').trim() || undefined,
        linkUrl: String(form.linkUrl || '').trim() || undefined,
        hidden: Boolean(form.hidden),
        order: Number(form.order) || list.length + 1,
      };
      const idx = list.findIndex((x) => x.id === rec.id);
      if (idx >= 0) list[idx] = rec;
      else list.push(rec);
      next.venues = list;
      label = `ویرایش تالار: ${rec.name}`;
    } else if (activeEditor.kind === 'event') {
      const list = [...(next.events || [])];
      const rec: CalendarEventItem = {
        id: String(form.id),
        title: String(form.title || '').trim(),
        dateIso: String(form.dateIso || getTodayJalali().iso),
        startTime: String(form.startTime || '').trim(),
        endTime: String(form.endTime || '').trim() || undefined,
        location: String(form.location || '').trim(),
        category: (form.category || 'event') as CalendarHighlightCategory,
        shortDescription: String(form.shortDescription || '').trim(),
        fullDescription: String(form.fullDescription || '').trim(),
        coverImage: String(form.coverImage || '').trim() || undefined,
        videoUrl: String(form.videoUrl || '').trim() || undefined,
        status: form.status === 'draft' ? 'draft' : 'published',
        hidden: Boolean(form.hidden),
        order: Number(form.order) || list.length + 1,
      };
      const idx = list.findIndex((x) => x.id === rec.id);
      if (idx >= 0) list[idx] = rec;
      else list.push(rec);
      next.events = list;
      label = `ویرایش رویداد: ${rec.title}`;
    } else if (activeEditor.kind === 'calendar_day') {
      const list = [...(next.calendarHighlights || [])].filter(
        (h) => h.dateIso !== activeEditor.dateIso
      );
      if (String(form.label || '').trim()) {
        const rec: CalendarDayHighlight = {
          id: String(form.id || `chl-${Date.now()}`),
          dateIso: activeEditor.dateIso,
          label: String(form.label).trim(),
          category: (form.category || 'event') as CalendarHighlightCategory,
          color: String(form.color || '#C59B27'),
          note: String(form.note || '').trim() || undefined,
        };
        list.push(rec);
      }
      next.calendarHighlights = list;
      label = `رنگ‌بندی روز تقویم ${activeEditor.dateIso}`;
    } else if (activeEditor.kind === 'artist') {
      const list = [...(next.artists || [])];
      const rec: ArtistProfileItem = {
        id: String(form.id),
        name: String(form.name || '').trim(),
        specialty: String(form.specialty || '').trim(),
        instrument: String(form.instrument || '').trim(),
        bio: String(form.bio || '').trim(),
        imageUrl: String(form.imageUrl || '').trim() || undefined,
        instagramUrl: String(form.instagramUrl || '').trim() || undefined,
        telegramUrl: String(form.telegramUrl || '').trim() || undefined,
        portfolioUrl: String(form.portfolioUrl || '').trim() || undefined,
        videoUrl: String(form.videoUrl || '').trim() || undefined,
        status: form.status === 'draft' ? 'draft' : 'published',
        hidden: Boolean(form.hidden),
        order: Number(form.order) || list.length + 1,
      };
      const idx = list.findIndex((x) => x.id === rec.id);
      if (idx >= 0) list[idx] = rec;
      else list.push(rec);
      next.artists = list;
      label = `ویرایش هنرمند: ${rec.name}`;
    } else if (activeEditor.kind === 'video') {
      const rec: VideoItem = {
        id: String(form.id),
        title: { fa: String(form.title || ''), en: String(form.title || '') },
        description: { fa: String(form.description || ''), en: String(form.description || '') },
        category: { fa: String(form.category || 'ویدیو'), en: String(form.category || 'ویدیو') },
        tags: [],
        collection: 'selected',
        thumbnailUrl: String(form.thumbnailUrl || ''),
        sourceType: form.sourceType === 'upload' ? 'upload' : 'embed',
        videoUrl: String(form.videoUrl || ''),
        embedUrl: String(form.embedUrl || ''),
        featured: Boolean(form.featured),
        duration: String(form.duration || '۰۳:۰۰'),
        publishedAt: new Date().toISOString().slice(0, 10),
        status: form.status === 'draft' ? 'draft' : 'published',
        order: Number(form.order) || next.videos.length + 1,
      };
      const idx = next.videos.findIndex((v) => v.id === rec.id);
      if (idx >= 0) next.videos[idx] = rec;
      else next.videos.unshift(rec);
      label = `ویرایش ویدیو: ${rec.title.fa}`;
    } else if (activeEditor.kind === 'news') {
      const paragraphs = String(form.body || '')
        .split('\n\n')
        .map((p) => p.trim())
        .filter(Boolean);
      const rec: NewsItem = {
        id: String(form.id),
        slug: String(form.slug || form.id).replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g, '-'),
        title: { fa: String(form.title || ''), en: String(form.title || '') },
        excerpt: { fa: String(form.excerpt || ''), en: String(form.excerpt || '') },
        category: { fa: String(form.category || 'اخبار'), en: String(form.category || 'اخبار') },
        featuredImage: String(form.featuredImage || ''),
        author: String(form.author || 'تحریریه MOKPRO'),
        publishedAt: new Date().toISOString().slice(0, 10),
        status: form.status === 'draft' ? 'draft' : 'published',
        blocks: paragraphs.map((p, i) => ({
          id: `blk-${Date.now()}-${i}`,
          type: 'paragraph',
          text: { fa: p, en: p },
        })),
      };
      const idx = next.news.findIndex((n) => n.id === rec.id);
      if (idx >= 0) next.news[idx] = rec;
      else next.news.unshift(rec);
      label = `ویرایش خبر: ${rec.title.fa}`;
    } else if (activeEditor.kind === 'faq') {
      const rec: FaqItem = {
        id: String(form.id),
        question: { fa: String(form.question || ''), en: String(form.question || '') },
        answer: { fa: String(form.answer || ''), en: String(form.answer || '') },
        category: { fa: String(form.category || 'عمومی'), en: String(form.category || 'عمومی') },
        status: form.status === 'draft' ? 'draft' : 'published',
        order: Number(form.order) || next.faqs.length + 1,
      };
      const idx = next.faqs.findIndex((f) => f.id === rec.id);
      if (idx >= 0) next.faqs[idx] = rec;
      else next.faqs.push(rec);
      label = `ویرایش پرسش متداول`;
    } else if (activeEditor.kind === 'footer') {
      if (form.logoUrl) next.footer.logoUrl = String(form.logoUrl);
      next.footer.description = { fa: String(form.description || ''), en: String(form.description || '') };
      next.footer.contactEmail = String(form.contactEmail || '');
      next.footer.contactPhone = String(form.contactPhone || '');
      next.footer.contactAddress = {
        fa: String(form.contactAddress || ''),
        en: String(form.contactAddress || ''),
      };
      next.footer.copyright = { fa: String(form.copyright || ''), en: String(form.copyright || '') };
      next.settings.contactInfo = {
        ...(next.settings.contactInfo as any),
        primaryEmail: String(form.contactEmail || ''),
        primaryPhone: String(form.contactPhone || ''),
        telegramUrl: String(form.telegramUrl || ''),
        instagramUrl: String(form.instagramUrl || ''),
        youtubeUrl: String(form.youtubeUrl || ''),
      };
      if (form.appInstallUrl) next.settings.appInstallUrl = String(form.appInstallUrl);
      next.footer.socialLinks = [
        ...(form.telegramUrl ? [{ id: 'soc-tg', platform: 'telegram', label: 'تلگرام', url: String(form.telegramUrl) }] : []),
        ...(form.instagramUrl ? [{ id: 'soc-ig', platform: 'instagram', label: 'اینستاگرام', url: String(form.instagramUrl) }] : []),
        ...(form.youtubeUrl ? [{ id: 'soc-yt', platform: 'youtube', label: 'یوتیوب', url: String(form.youtubeUrl) }] : []),
      ];
      label = 'ویرایش فوتر و اطلاعات تماس';
    }

    const ok = await publishNow(next, label);
    if (ok) closeEditor();
  };

  const removeCalendarHighlight = async () => {
    if (activeEditor.kind !== 'calendar_day') return;
    const next = structuredClone(state);
    next.calendarHighlights = (next.calendarHighlights || []).filter(
      (h) => h.dateIso !== activeEditor.dateIso
    );
    const ok = await publishNow(next, `حذف رنگ‌بندی روز ${activeEditor.dateIso}`);
    if (ok) closeEditor();
  };

  const inputCls =
    'w-full rounded-lg border border-[#D4AF37]/35 bg-[#FBFBFD] px-3 py-2 text-sm text-[#0F2042] focus:outline-none focus:border-[#0F2042]';

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-[#0B1530]/55 backdrop-blur-xs"
      onClick={closeEditor}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        className="hidden"
        onChange={handleImageFileChange}
      />
      <input
        ref={videoFileRef}
        type="file"
        accept="video/mp4,video/webm"
        className="hidden"
        onChange={handleVideoFileChange}
      />

      <div
        className="w-full max-w-lg h-full bg-white text-[#0F2042] border-r border-[#D4AF37]/40 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#0F2042] text-[#F8F5EC] border-b border-[#D4AF37]/40 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-[#E5C158] truncate">
              {activeEditor.kind === 'section_meta' && `ویرایش بخش: ${activeEditor.label}`}
              {activeEditor.kind === 'hero' && 'ویرایش بخش معرفی اصلی و لینک اپلیکیشن'}
              {activeEditor.kind === 'branding' && 'مدیریت لوگوی رسمی و برند MOKPRO'}
              {activeEditor.kind === 'announcement' && 'ویرایش اطلاعیه رسمی'}
              {activeEditor.kind === 'ecosystem_item' && `ویرایش ${activeEditor.collectionLabel}`}
              {activeEditor.kind === 'venue' && 'ویرایش تالار / سالن اجرا'}
              {activeEditor.kind === 'event' && 'ویرایش رویداد تقویم'}
              {activeEditor.kind === 'calendar_day' && `رنگ‌بندی روز ${formatJalaliFromIso(activeEditor.dateIso)}`}
              {activeEditor.kind === 'artist' && 'ویرایش پروفایل هنرمند'}
              {activeEditor.kind === 'video' && 'ویرایش ویدیو / مصاحبه'}
              {activeEditor.kind === 'news' && 'ویرایش خبر / گزارش'}
              {activeEditor.kind === 'faq' && 'ویرایش پرسش متداول'}
              {activeEditor.kind === 'footer' && 'ویرایش فوتر، تماس و شبکه‌های اجتماعی'}
              {activeEditor.kind === 'feedback_moderation' && 'مدیریت دیدگاه‌های کاربران'}
              {activeEditor.kind === 'faq_moderation' && 'مدیریت پرسش‌های ارسال‌شده'}
            </h2>
            <p className="text-[11px] text-[#F8F5EC]/70 mt-0.5">
              تغییرات پس از کلیک روی «انتشار» بلافاصله ذخیره و نمایش داده می‌شوند.
            </p>
          </div>
          <button
            type="button"
            onClick={closeEditor}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#F8F5EC]/80 hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeEditor.kind === 'feedback_moderation' ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {communityFeedback.length === 0 ? (
              <p className="text-xs text-[#5B6472] py-10 text-center">هنوز دیدگاهی ثبت نشده است.</p>
            ) : (
              communityFeedback.map((fb) => (
                <div key={fb.id} className="rounded-xl border border-[#D4AF37]/30 bg-[#FBFBFD] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold">{fb.name}</span>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#D4AF37]/30 text-[10px]">
                      {fb.status === 'approved' ? 'تأییدشده' : fb.status === 'rejected' ? 'ردشده' : 'در انتظار'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#5B6472]" dir="ltr">شماره تماس محرمانه: {fb.phone}</div>
                  <p className="text-xs leading-6 text-[#242936]">{fb.message}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.moderateFeedback(fb.id, { status: 'approved' });
                        await refreshModeration();
                      }}
                      className="h-8 px-3 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> تایید و انتشار
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.moderateFeedback(fb.id, { status: 'rejected' });
                        await refreshModeration();
                      }}
                      className="h-8 px-3 rounded-lg border border-amber-400 text-amber-800 text-xs font-semibold cursor-pointer"
                    >
                      رد
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.deleteFeedback(fb.id);
                        await refreshModeration();
                      }}
                      className="h-8 px-2.5 rounded-lg border border-red-300 text-red-700 text-xs cursor-pointer mr-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : activeEditor.kind === 'faq_moderation' ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {faqSubmissions.length === 0 ? (
              <p className="text-xs text-[#5B6472] py-10 text-center">هنوز پرسشی از سوی کاربران ثبت نشده است.</p>
            ) : (
              faqSubmissions.map((fq) => (
                <div key={fq.id} className="rounded-xl border border-[#D4AF37]/30 bg-[#FBFBFD] p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">{fq.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white border border-[#D4AF37]/30">
                      {fq.status === 'approved' ? 'منتشرشده' : fq.status === 'rejected' ? 'ردشده' : 'در انتظار'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#5B6472]" dir="ltr">تماس محرمانه: {fq.contact}</div>
                  <p className="text-xs font-semibold text-[#0F2042]">{fq.question}</p>
                  {fq.status !== 'approved' && (
                    <textarea
                      rows={3}
                      placeholder="پاسخ رسمی را بنویسید..."
                      value={faqAnswers[fq.id] ?? fq.answer ?? ''}
                      onChange={(e) => setFaqAnswers((p) => ({ ...p, [fq.id]: e.target.value }))}
                      className={inputCls}
                    />
                  )}
                  <div className="flex items-center gap-2 pt-1">
                    {fq.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={async () => {
                          const answer = (faqAnswers[fq.id] ?? '').trim();
                          if (!answer) return;
                          await api.moderateFaqSubmission(fq.id, { status: 'approved', answer });
                          await refreshModeration();
                        }}
                        className="h-8 px-3 rounded-lg bg-[#0F2042] text-[#E5C158] text-xs font-bold cursor-pointer"
                      >
                        تأیید و افزودن به پرسش‌های متداول
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await api.moderateFaqSubmission(fq.id, { status: 'rejected' });
                        await refreshModeration();
                      }}
                      className="h-8 px-2.5 rounded-lg border border-amber-400 text-amber-800 text-xs cursor-pointer"
                    >
                      رد
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.deleteFaqSubmission(fq.id);
                        await refreshModeration();
                      }}
                      className="h-8 px-2.5 rounded-lg border border-red-300 text-red-700 text-xs cursor-pointer mr-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <form onSubmit={handlePublish} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {uploadErr && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {uploadErr}
                </div>
              )}

              {(activeEditor.kind === 'section_meta' || activeEditor.kind === 'hero') && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">عنوان بخش</span>
                    <input
                      type="text"
                      value={form.title || ''}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className={inputCls}
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">توضیحات / زیرعنوان</span>
                    <textarea
                      rows={3}
                      value={form.subtitle || ''}
                      onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                      className={inputCls}
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">متن دکمه</span>
                    <input
                      type="text"
                      value={form.ctaLabel || ''}
                      onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                      className={inputCls}
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">لینک دکمه</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.ctaUrl || ''}
                      onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
                      className={inputCls}
                    />
                  </label>
                </>
              )}

              {(activeEditor.kind === 'hero' || activeEditor.kind === 'branding' || activeEditor.kind === 'footer') && (
                <div className="space-y-2 rounded-xl border border-[#D4AF37]/30 bg-[#F8F5EC]/60 p-3.5">
                  <span className="text-xs font-bold block">لوگوی رسمی وب‌سایت</span>
                  <div className="flex items-center gap-3">
                    {form.logoUrl && (
                      <img src={form.logoUrl} alt="logo" className="w-14 h-14 rounded-full object-contain bg-white border border-[#D4AF37]/40 p-0.5" />
                    )}
                    <button
                      type="button"
                      onClick={() => triggerUpload('logoUrl')}
                      disabled={uploading}
                      className="h-9 px-3 rounded-lg bg-[#0F2042] text-[#E5C158] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? 'در حال آپلود...' : 'بارگذاری لوگوی جدید'}</span>
                    </button>
                  </div>
                </div>
              )}

              {(activeEditor.kind === 'hero' || activeEditor.kind === 'branding' || activeEditor.kind === 'footer') && (
                <label className="block space-y-1 text-xs">
                  <span className="font-semibold">آدرس صفحه نصب اپلیکیشن MOK</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.appInstallUrl || '/download'}
                    onChange={(e) => setForm({ ...form, appInstallUrl: e.target.value })}
                    className={inputCls}
                  />
                </label>
              )}

              {activeEditor.kind === 'announcement' && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">عنوان اطلاعیه</span>
                    <input type="text" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">متن اطلاعیه</span>
                    <textarea rows={3} required value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">تاریخ (شمسی)</span>
                      <input type="text" value={form.date || ''} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputCls} />
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">اولویت</span>
                      <select value={form.priority || 'normal'} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={inputCls}>
                        <option value="pinned">سنجاق‌شده (Pinned)</option>
                        <option value="important">مهم</option>
                        <option value="normal">عادی</option>
                      </select>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">لینک (اختیاری)</span>
                      <input type="text" dir="ltr" value={form.linkUrl || ''} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} className={inputCls} />
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">متن لینک</span>
                      <input type="text" value={form.linkLabel || ''} onChange={(e) => setForm({ ...form, linkLabel: e.target.value })} className={inputCls} />
                    </label>
                  </div>
                  <div className="flex items-center gap-5 text-xs">
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={Boolean(form.dismissible)} onChange={(e) => setForm({ ...form, dismissible: e.target.checked })} />
                      <span>قابل بستن توسط کاربر</span>
                    </label>
                    <select value={form.status || 'published'} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded border border-[#D4AF37]/40 px-2 py-1 text-xs">
                      <option value="published">منتشرشده</option>
                      <option value="draft">پیش‌نویس</option>
                    </select>
                  </div>
                </>
              )}

              {activeEditor.kind === 'ecosystem_item' && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">عنوان</span>
                    <input type="text" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">دسته‌بندی / برچسب</span>
                    <input type="text" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">توضیح کوتاه</span>
                    <textarea rows={3} required value={form.shortDescription || ''} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">اطلاعات تکمیلی (اختیاری)</span>
                    <textarea rows={3} value={form.fullDescription || ''} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} className={inputCls} />
                  </label>
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold block">تصویر کاور</span>
                    <div className="flex gap-2">
                      <input type="text" dir="ltr" value={form.imageUrl || ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className={inputCls} placeholder="/assets/..." />
                      <button type="button" onClick={() => triggerUpload('imageUrl')} disabled={uploading} className="px-3 rounded-lg bg-[#0F2042] text-[#E5C158] shrink-0 cursor-pointer inline-flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold block">لینک یا آپلود ویدیو معرفی (اختیاری)</span>
                    <div className="flex gap-2">
                      <input type="text" dir="ltr" value={form.videoUrl || ''} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} className={inputCls} />
                      <button type="button" onClick={() => videoFileRef.current?.click()} disabled={uploading} className="px-3 rounded-lg border border-[#D4AF37]/40 shrink-0 cursor-pointer inline-flex items-center gap-1">
                        <Video className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">لینک دلخواه (اختیاری)</span>
                    <input type="text" dir="ltr" value={form.linkUrl || ''} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} className={inputCls} />
                  </label>
                </>
              )}

              {activeEditor.kind === 'venue' && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">نام تالار یا فضا</span>
                    <input type="text" required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">شهر</span>
                      <input type="text" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls} />
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">ظرفیت (اختیاری)</span>
                      <input type="text" value={form.capacity || ''} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className={inputCls} />
                    </label>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">نشانی</span>
                    <input type="text" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">توضیحات</span>
                    <textarea rows={3} required value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
                  </label>
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold block">تصویر</span>
                    <div className="flex gap-2">
                      <input type="text" dir="ltr" value={form.imageUrl || ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className={inputCls} />
                      <button type="button" onClick={() => triggerUpload('imageUrl')} className="px-3 rounded-lg bg-[#0F2042] text-[#E5C158] shrink-0 cursor-pointer"><Upload className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </>
              )}

              {activeEditor.kind === 'event' && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">عنوان رویداد</span>
                    <input type="text" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">تاریخ (میلادی ISO برای تقویم)</span>
                      <input type="date" dir="ltr" required value={form.dateIso || ''} onChange={(e) => setForm({ ...form, dateIso: e.target.value })} className={inputCls} />
                      <span className="text-[11px] text-[#8A6D1B]">معادل شمسی: {formatJalaliFromIso(form.dateIso || '')}</span>
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">دسته‌بندی</span>
                      <select value={form.category || 'event'} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                        {HIGHLIGHT_PRESETS.map((p) => (
                          <option key={p.id} value={p.id}>{p.label}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">ساعت شروع</span>
                      <input type="text" value={form.startTime || ''} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className={inputCls} />
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">ساعت پایان (اختیاری)</span>
                      <input type="text" value={form.endTime || ''} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className={inputCls} />
                    </label>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">مکان برگزاری</span>
                    <input type="text" required value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">توضیح کوتاه</span>
                    <textarea rows={2} required value={form.shortDescription || ''} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">توضیح کامل</span>
                    <textarea rows={4} required value={form.fullDescription || ''} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} className={inputCls} />
                  </label>
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold block">تصویر کاور رویداد</span>
                    <div className="flex gap-2">
                      <input type="text" dir="ltr" value={form.coverImage || ''} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} className={inputCls} />
                      <button type="button" onClick={() => triggerUpload('coverImage')} className="px-3 rounded-lg bg-[#0F2042] text-[#E5C158] shrink-0 cursor-pointer"><Upload className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">ویدیو (اختیاری)</span>
                    <input type="text" dir="ltr" value={form.videoUrl || ''} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} className={inputCls} />
                  </label>
                </>
              )}

              {activeEditor.kind === 'calendar_day' && (
                <>
                  <p className="text-xs text-[#5B6472]">
                    تاریخ انتخاب‌شده: <strong>{formatJalaliFromIso(activeEditor.dateIso, true)}</strong>
                  </p>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">عنوان / وضعیت روز</span>
                    <input type="text" value={form.label || ''} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="مثلاً کنسرت ویژه یا کارگاه" className={inputCls} />
                  </label>
                  <div className="space-y-2 text-xs">
                    <span className="font-semibold block">انتخاب نوع و رنگ نشانگر</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {HIGHLIGHT_PRESETS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setForm({ ...form, category: p.id, color: p.color, label: form.label || p.label })}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-2 cursor-pointer ${
                            form.category === p.id ? 'border-[#0F2042] bg-[#F8F5EC]' : 'border-[#D4AF37]/30'
                          }`}
                        >
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                          <span>{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">رنگ دلخواه</span>
                    <input type="color" value={form.color || '#C59B27'} onChange={(e) => setForm({ ...form, color: e.target.value })} className="h-10 w-24 rounded cursor-pointer border border-[#D4AF37]/40" />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">یادداشت کوتاه</span>
                    <textarea rows={2} value={form.note || ''} onChange={(e) => setForm({ ...form, note: e.target.value })} className={inputCls} />
                  </label>
                  <button
                    type="button"
                    onClick={removeCalendarHighlight}
                    className="h-9 px-3 rounded-lg border border-red-300 text-red-700 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> حذف رنگ‌بندی این روز
                  </button>
                </>
              )}

              {activeEditor.kind === 'artist' && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">نام هنرمند</span>
                    <input type="text" required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">تخصص</span>
                      <input type="text" required value={form.specialty || ''} onChange={(e) => setForm({ ...form, specialty: e.target.value })} className={inputCls} />
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">ساز</span>
                      <input type="text" required value={form.instrument || ''} onChange={(e) => setForm({ ...form, instrument: e.target.value })} className={inputCls} />
                    </label>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">معرفی کوتاه</span>
                    <textarea rows={3} required value={form.bio || ''} onChange={(e) => setForm({ ...form, bio: e.target.value })} className={inputCls} />
                  </label>
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold block">تصویر پروفایل</span>
                    <div className="flex gap-2">
                      <input type="text" dir="ltr" value={form.imageUrl || ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className={inputCls} />
                      <button type="button" onClick={() => triggerUpload('imageUrl')} className="px-3 rounded-lg bg-[#0F2042] text-[#E5C158] shrink-0 cursor-pointer"><Upload className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">اینستاگرام (اختیاری)</span>
                      <input type="text" dir="ltr" value={form.instagramUrl || ''} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} className={inputCls} />
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">تلگرام (اختیاری)</span>
                      <input type="text" dir="ltr" value={form.telegramUrl || ''} onChange={(e) => setForm({ ...form, telegramUrl: e.target.value })} className={inputCls} />
                    </label>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">لینک نمونه کار / ویدیو (اختیاری)</span>
                    <input type="text" dir="ltr" value={form.videoUrl || ''} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} className={inputCls} />
                  </label>
                </>
              )}

              {activeEditor.kind === 'video' && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">عنوان ویدیو</span>
                    <input type="text" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">دسته‌بندی</span>
                      <input type="text" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} />
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">مدت زمان</span>
                      <input type="text" value={form.duration || ''} onChange={(e) => setForm({ ...form, duration: e.target.value })} className={inputCls} />
                    </label>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">توضیحات</span>
                    <textarea rows={3} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
                  </label>
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold block">تصویر بندانگشتی (Thumbnail)</span>
                    <div className="flex gap-2">
                      <input type="text" dir="ltr" value={form.thumbnailUrl || ''} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} className={inputCls} />
                      <button type="button" onClick={() => triggerUpload('thumbnailUrl')} className="px-3 rounded-lg bg-[#0F2042] text-[#E5C158] shrink-0 cursor-pointer"><Upload className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">لینک امبد (آپارات / یوتیوب / ویمئو)</span>
                    <input type="text" dir="ltr" value={form.embedUrl || ''} onChange={(e) => setForm({ ...form, embedUrl: e.target.value, sourceType: 'embed' })} className={inputCls} />
                  </label>
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold block">یا آپلود مستقیم ویدیو (MP4/WebM)</span>
                    <button type="button" onClick={() => videoFileRef.current?.click()} disabled={uploading} className="h-9 px-3 rounded-lg border border-[#D4AF37]/40 inline-flex items-center gap-1.5 cursor-pointer">
                      <Video className="w-3.5 h-3.5" />
                      <span>{uploading ? 'در حال آپلود...' : 'انتخاب فایل ویدیو'}</span>
                    </button>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                    <span>نمایش به عنوان ویدیو منتخب ماه</span>
                  </label>
                </>
              )}

              {activeEditor.kind === 'news' && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">عنوان خبر</span>
                    <input type="text" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">خلاصه</span>
                    <textarea rows={2} required value={form.excerpt || ''} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">متن کامل</span>
                    <textarea rows={5} value={form.body || ''} onChange={(e) => setForm({ ...form, body: e.target.value })} className={inputCls} />
                  </label>
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold block">تصویر شاخص</span>
                    <div className="flex gap-2">
                      <input type="text" dir="ltr" value={form.featuredImage || ''} onChange={(e) => setForm({ ...form, featuredImage: e.target.value })} className={inputCls} />
                      <button type="button" onClick={() => triggerUpload('featuredImage')} className="px-3 rounded-lg bg-[#0F2042] text-[#E5C158] shrink-0 cursor-pointer"><Upload className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </>
              )}

              {activeEditor.kind === 'faq' && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">پرسش</span>
                    <input type="text" required value={form.question || ''} onChange={(e) => setForm({ ...form, question: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">پاسخ</span>
                    <textarea rows={4} required value={form.answer || ''} onChange={(e) => setForm({ ...form, answer: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">دسته‌بندی</span>
                    <input type="text" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} />
                  </label>
                </>
              )}

              {activeEditor.kind === 'footer' && (
                <>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">توضیحات فوتر</span>
                    <textarea rows={3} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">ایمیل پشتیبانی</span>
                      <input type="email" dir="ltr" value={form.contactEmail || ''} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className={inputCls} />
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">شماره تماس</span>
                      <input type="text" dir="ltr" value={form.contactPhone || ''} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className={inputCls} />
                    </label>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">نشانی</span>
                    <input type="text" value={form.contactAddress || ''} onChange={(e) => setForm({ ...form, contactAddress: e.target.value })} className={inputCls} />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">لینک تلگرام</span>
                      <input type="text" dir="ltr" value={form.telegramUrl || ''} onChange={(e) => setForm({ ...form, telegramUrl: e.target.value })} className={inputCls} />
                    </label>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">لینک اینستاگرام</span>
                      <input type="text" dir="ltr" value={form.instagramUrl || ''} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} className={inputCls} />
                    </label>
                  </div>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">لینک یوتیوب</span>
                    <input type="text" dir="ltr" value={form.youtubeUrl || ''} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} className={inputCls} />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">متن کپی‌رایت</span>
                    <input type="text" value={form.copyright || ''} onChange={(e) => setForm({ ...form, copyright: e.target.value })} className={inputCls} />
                  </label>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-[#D4AF37]/30 bg-[#F8F5EC]/70 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={closeEditor}
                className="h-10 px-4 rounded-lg border border-[#D4AF37]/40 bg-white text-xs font-semibold text-[#0F2042] cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="h-10 px-5 rounded-lg bg-[#0F2042] hover:bg-[#152B52] text-[#E5C158] text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>{saving ? 'در حال انتشار...' : 'انتشار'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export { toFaDigits };

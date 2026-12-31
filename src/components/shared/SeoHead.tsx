import { useEffect } from 'react';
import type { CmsState } from '../../types/cms';
import { t } from '../../lib/utils';

interface SeoHeadProps {
  state: CmsState;
  currentPath: string;
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => {
      if (k !== 'content') el!.setAttribute(k, v);
    });
    document.head.appendChild(el);
  }
  if (attrs.content !== undefined) {
    el.setAttribute('content', attrs.content);
  }
}

export function SeoHead({ state, currentPath }: SeoHeadProps) {
  useEffect(() => {
    const baseUrl = (state.seo.canonicalUrl || 'https://mokpro.ir').replace(/\/$/, '');
    const cleanPath = currentPath.startsWith('/admin') ? '/' : currentPath;
    const canonicalHref = `${baseUrl}${cleanPath === '/' ? '' : cleanPath}`;
    const brandName = state.settings.siteName || 'MOKPRO';
    const logoAbsolute = (state.settings.logoUrl || '/assets/brand/mokpro-logo-512.webp').startsWith('http')
      ? state.settings.logoUrl
      : `${baseUrl}${state.settings.logoUrl || '/assets/brand/mokpro-logo-512.webp'}`;

    let title = t(state.seo.siteTitle, 'fa', 'MOKPRO — درگاه رسمی اپلیکیشن MOK و جامعه موسیقی کرمانشاه');
    let description = t(
      state.seo.metaDescription,
      'fa',
      'معرفی اپلیکیشن MOK، تشکل‌ها، گروه‌نوازی‌ها، نمایشگاه‌های موسیقی، رویدادها، تقویم شمسی و خانه‌های تخصصی ساز استان کرمانشاه.'
    );
    let keywords = t(state.seo.keywords, 'fa', 'MOKPRO, MOK, موسیقی کرمانشاه, تشکل‌های موسیقی');

    const jsonLdGraph: Record<string, unknown>[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: brandName,
        url: baseUrl,
        logo: logoAbsolute,
        email: state.settings.supportEmail || 'info@mokpro.ir',
        description,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: brandName,
        url: baseUrl,
        description,
        inLanguage: 'fa-IR',
      },
    ];

    if (currentPath === '/download') {
      const latest =
        state.apks.find((a) => a.status === 'published' && a.isRecommended) ||
        state.apks.find((a) => a.status === 'published');
      title = `دریافت و نصب اپلیکیشن MOK | ${brandName}`;
      jsonLdGraph.push({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'اپلیکیشن MOK',
        operatingSystem: latest?.minAndroid || 'Android 8.0+',
        applicationCategory: 'MusicApplication',
        softwareVersion: latest?.version || '1.0.0',
        url: canonicalHref,
      });
    } else if (currentPath === '/faq') {
      title = `پرسش‌های متداول | ${brandName}`;
      const faqs = state.faqs.filter((f) => f.status === 'published').slice(0, 12);
      jsonLdGraph.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: t(f.question, 'fa'),
          acceptedAnswer: { '@type': 'Answer', text: t(f.answer, 'fa') },
        })),
      });
    } else if (currentPath.startsWith('/news/')) {
      const slug = decodeURIComponent(currentPath.slice('/news/'.length));
      const article = state.news.find((n) => n.slug === slug && n.status === 'published');
      if (article) {
        title = `${t(article.title, 'fa')} | ${brandName}`;
        description = t(article.excerpt, 'fa', description);
      }
    }

    document.title = title;
    upsertMeta('meta[name="description"]', { name: 'description', content: description });
    upsertMeta('meta[name="keywords"]', { name: 'keywords', content: keywords });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalHref });
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: brandName });
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: 'fa_IR' });
    upsertMeta('meta[name="robots"]', {
      name: 'robots',
      content: state.seo.noIndex ? 'noindex, nofollow' : 'index, follow',
    });

    const ogImg = state.seo.ogImage || '/assets/brand/mokpro-og.jpg';
    const ogImgAbs = ogImg.startsWith('http') ? ogImg : `${baseUrl}${ogImg}`;
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: ogImgAbs });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: ogImgAbs });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });

    const scriptId = 'mok-jsonld-schema';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLdGraph);
  }, [state, currentPath]);

  return null;
}

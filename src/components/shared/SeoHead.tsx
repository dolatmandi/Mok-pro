import { useEffect } from 'react';
import type { CmsState, Locale } from '../../types/cms';
import { t } from '../../lib/utils';

interface SeoHeadProps {
  state: CmsState;
  locale: Locale;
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

export function SeoHead({ state, locale, currentPath }: SeoHeadProps) {
  useEffect(() => {
    const baseUrl = (state.seo.canonicalUrl || 'https://mokplus.ir').replace(/\/$/, '');
    const cleanPath = currentPath.startsWith('/admin') ? '/' : currentPath;
    const canonicalHref = `${baseUrl}${cleanPath === '/' ? '' : cleanPath}`;

    const brandName = state.settings.siteName || 'MOKPRO';
    let title = t(state.seo.siteTitle, locale, 'MOKPRO — Music Organizations of Kermanshah');
    let description = t(state.seo.metaDescription, locale);
    let keywords = t(state.seo.keywords, locale);
    let jsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: brandName,
      url: baseUrl,
      description,
      inLanguage: locale === 'fa' ? 'fa-IR' : 'en-US',
    };

    if (currentPath === '/download') {
      const page = state.pages.find((p) => p.slug === 'download');
      const latest =
        state.apks.find((a) => a.status === 'published' && a.isRecommended) ||
        state.apks.find((a) => a.status === 'published');
      if (page) {
        title = `${t(page.seoTitle, locale, t(page.title, locale))} | ${brandName}`;
        description = t(page.metaDescription, locale, description);
        if (page.keywords) keywords = t(page.keywords, locale, keywords);
      }
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: `${brandName} Android`,
        operatingSystem: latest?.minAndroid || 'Android 8.0+',
        applicationCategory: 'MusicApplication',
        softwareVersion: latest?.version || '1.0.0',
        url: canonicalHref,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      };
    } else if (currentPath === '/faq') {
      title = `${locale === 'fa' ? 'پرسش‌های متداول' : 'FAQ'} | ${brandName}`;
      const faqs = state.faqs.filter((f) => f.status === 'published').slice(0, 10);
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: t(f.question, locale),
          acceptedAnswer: {
            '@type': 'Answer',
            text: t(f.answer, locale),
          },
        })),
      };
    } else if (currentPath.startsWith('/news/')) {
      const slug = decodeURIComponent(currentPath.slice('/news/'.length));
      const article = state.news.find((n) => n.slug === slug && n.status === 'published');
      if (article) {
        title = `${t(article.title, locale)} | ${brandName}`;
        description = t(article.excerpt, locale, description);
        jsonLd = {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: t(article.title, locale),
          description,
          datePublished: article.publishedAt,
          author: { '@type': 'Organization', name: article.author || brandName },
          mainEntityOfPage: canonicalHref,
        };
      }
    } else if (currentPath !== '/' && !currentPath.startsWith('/admin')) {
      const normalized = currentPath.replace(/^\/pages\//, '/').replace(/^\//, '');
      const customPage = state.pages.find((p) => p.slug === normalized && p.published !== false);
      if (customPage) {
        title = `${t(customPage.seoTitle, locale, t(customPage.title, locale))} | ${brandName}`;
        description = t(customPage.metaDescription, locale, t(customPage.subtitle, locale, description));
        if (customPage.keywords) keywords = t(customPage.keywords, locale, keywords);
      }
    }

    document.title = title;
    upsertMeta('meta[name="description"]', { name: 'description', content: description });
    upsertMeta('meta[name="keywords"]', { name: 'keywords', content: keywords });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalHref });
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: brandName });
    upsertMeta('meta[name="robots"]', {
      name: 'robots',
      content: state.seo.noIndex ? 'noindex, nofollow' : 'index, follow',
    });

    if (state.seo.ogImage) {
      upsertMeta('meta[property="og:image"]', { property: 'og:image', content: state.seo.ogImage });
    }

    if (state.seo.faviconUrl) {
      let iconEl = document.head.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!iconEl) {
        iconEl = document.createElement('link');
        iconEl.setAttribute('rel', 'icon');
        document.head.appendChild(iconEl);
      }
      iconEl.setAttribute('href', state.seo.faviconUrl);
    }

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);

    const scriptId = 'mok-jsonld-schema';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
  }, [state, locale, currentPath]);

  return null;
}

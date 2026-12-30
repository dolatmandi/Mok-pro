import type { Locale, RichBlock } from '../../types/cms';
import { safeUrl, t } from '../../lib/utils';
import { SafeImage } from './MokBrandMark';

interface SafeRichTextProps {
  blocks: RichBlock[];
  locale: Locale;
}

export function SafeRichText({ blocks, locale }: SafeRichTextProps) {
  if (!blocks || blocks.length === 0) return null;

  const getAlign = (align?: 'start' | 'center' | 'end') => {
    if (align === 'center') return 'text-center';
    if (align === 'end') return 'text-end';
    return 'text-start';
  };

  const getSpacing = (spacing?: 'compact' | 'normal' | 'relaxed') => {
    if (spacing === 'compact') return 'my-2';
    if (spacing === 'relaxed') return 'my-6';
    return 'my-4';
  };

  return (
    <div className="space-y-1 max-w-[70ch]">
      {blocks.map((block) => {
        const alignClass = getAlign(block.align);
        const spaceClass = getSpacing(block.spacing);
        const textStyle = block.color ? { color: block.color } : undefined;
        const emphasisClass = `${block.bold ? 'font-bold' : ''} ${block.italic ? 'italic' : ''}`;

        switch (block.type) {
          case 'heading2':
            return (
              <h2
                key={block.id}
                style={textStyle}
                className={`mok-h2 mt-8 mb-3 mok-headline ${alignClass}`}
              >
                {t(block.text, locale)}
              </h2>
            );
          case 'heading3':
            return (
              <h3
                key={block.id}
                style={textStyle}
                className={`mok-h3 mt-6 mb-2 ${alignClass}`}
              >
                {t(block.text, locale)}
              </h3>
            );
          case 'paragraph':
            return (
              <p
                key={block.id}
                style={textStyle}
                className={`mok-body text-[var(--color-text)] ${spaceClass} ${alignClass} ${emphasisClass}`}
              >
                {t(block.text, locale)}
                {block.linkUrl && (
                  <>
                    {' '}
                    <a
                      href={safeUrl(block.linkUrl)}
                      target={block.linkUrl.startsWith('http') ? '_blank' : undefined}
                      rel={block.linkUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="underline underline-offset-4 font-medium hover:opacity-80 transition-opacity rounded"
                      style={{ color: 'var(--color-accent)' }}
                    >
                      {t(block.linkLabel, locale, block.linkUrl)}
                    </a>
                  </>
                )}
              </p>
            );
          case 'bullet_list':
            return (
              <ul
                key={block.id}
                style={textStyle}
                className={`list-disc list-outside ps-6 space-y-2 mok-body text-[var(--color-text)] ${spaceClass} ${alignClass}`}
              >
                {(block.items || []).map((item, idx) => (
                  <li key={`${block.id}-${idx}`}>{t(item, locale)}</li>
                ))}
              </ul>
            );
          case 'numbered_list':
            return (
              <ol
                key={block.id}
                style={textStyle}
                className={`list-decimal list-outside ps-6 space-y-2 mok-body text-[var(--color-text)] ${spaceClass} ${alignClass}`}
              >
                {(block.items || []).map((item, idx) => (
                  <li key={`${block.id}-${idx}`}>{t(item, locale)}</li>
                ))}
              </ol>
            );
          case 'quote':
            return (
              <blockquote
                key={block.id}
                style={{
                  borderColor: 'var(--color-border)',
                  color: block.color || 'var(--color-text)',
                  backgroundColor: 'var(--color-surface-subtle)',
                  borderRadius: 'var(--radius-card)',
                }}
                className={`my-6 p-6 border mok-body italic ${alignClass}`}
              >
                {t(block.text, locale)}
              </blockquote>
            );
          case 'image':
            return (
              <figure key={block.id} className="my-6">
                <SafeImage
                  src={block.imageUrl}
                  alt={t(block.imageAlt, locale, 'MOK')}
                  className="w-full max-h-[460px] object-cover rounded-xl border border-[var(--color-border)]"
                />
                {t(block.imageAlt, locale) && (
                  <figcaption className="mt-2 text-xs mok-muted text-center">
                    {t(block.imageAlt, locale)}
                  </figcaption>
                )}
              </figure>
            );
          case 'divider':
            return (
              <hr
                key={block.id}
                className="my-8 border-0 border-t"
                style={{ borderColor: 'var(--color-border)' }}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}

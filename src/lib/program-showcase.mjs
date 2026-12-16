import { html, raw } from './html.mjs';
import { icon, img, sectionHead, button, largestImage } from './components.mjs';

const T = {
  prev: { ar: 'الميدان السابق', en: 'Previous field' },
  next: { ar: 'الميدان التالي', en: 'Next field' },
  carousel: {
    ar: 'شريط ميادين العمل: اسحب أو استخدم الأسهم للتنقل بين الميادين',
    en: 'Fields of work showcase: drag or use the arrow keys to browse',
  },
  carouselRole: { ar: 'عرض تفاعلي', en: 'carousel' },
  activities: { ar: 'عرض الأنشطة', en: 'View activities' },
};

export function programShowcase(ctx, list, { eyebrow, title, lead, allLabel, allHref }) {
  const total = list.length;
  const first = list[0];
  const pad = (n) => ctx.num(n, { minimumIntegerDigits: 2, useGrouping: false });
  const openLabel = (titleText) => `${ctx.t(T.activities)}: ${titleText}`;
  // Textures are painted on canvas in the browser; keep them in sync with the DOM cards.
  const items = list.map((p) => ({
    id: p.id,
    title: ctx.t(p.title),
    badge: ctx.t(p.badge),
    stat: p.stat ? ctx.t(p.stat.value) : '',
    image: p.image ? largestImage(p.image) : '',
    cta: ctx.t(T.activities),
  }));

  return html`<section class="section program-showcase" aria-labelledby="programs-title" data-program-showcase data-showcase-lang="${ctx.lang}" data-showcase-dir="${ctx.dir}">
  <div class="container">
    ${sectionHead(ctx, {
      eyebrow,
      title,
      lead,
      id: 'programs-title',
      action: button(ctx, { href: allHref, label: allLabel, variant: 'secondary', iconEnd: 'arrow-right' }),
    })}
  </div>
  <div class="program-showcase__stage" data-showcase-stage role="group" aria-roledescription="${ctx.t(T.carouselRole)}" aria-label="${ctx.t(T.carousel)}">
    <canvas class="program-showcase__canvas" data-showcase-canvas aria-hidden="true"></canvas>
    <div class="program-showcase__fallback" data-showcase-fallback>
      <div class="program-showcase__track">
        ${list.map((p) => html`<button type="button" class="showcase-card" data-showcase-card data-program-id="${p.id}" aria-haspopup="dialog" aria-label="${openLabel(ctx.t(p.title))}">
          <span class="showcase-card__media">
            ${p.image
              ? img(ctx, p.image, { alt: '', sizes: '(min-width: 1100px) 440px, (min-width: 768px) 32vw, 74vw' })
              : html`<span class="showcase-card__placeholder">${icon(ctx, p.icon)}</span>`}
            <span class="showcase-card__badge">${icon(ctx, p.icon)}${ctx.t(p.badge)}</span>
          </span>
          <span class="showcase-card__body">
            <span class="showcase-card__title">${ctx.t(p.title)}</span>
            <span class="showcase-card__meta">
              ${p.stat ? html`<span class="showcase-card__stat">${ctx.t(p.stat.value)}</span>` : html`<span></span>`}
              <span class="showcase-card__cta">${ctx.t(T.activities)}${icon(ctx, 'arrow-right')}</span>
            </span>
          </span>
        </button>`)}
      </div>
    </div>
  </div>
  <div class="container">
    <div class="program-showcase__controls" data-showcase-controls>
      <div class="program-showcase__nav">
        <button type="button" class="icon-btn program-showcase__arrow" data-showcase-prev aria-label="${ctx.t(T.prev)}" title="${ctx.t(T.prev)}">${icon(ctx, 'chevron-left')}</button>
        <p class="program-showcase__counter mono" aria-hidden="true"><span data-showcase-index>${pad(1)}</span><span class="program-showcase__counter-sep">/</span><span>${pad(total)}</span></p>
        <button type="button" class="icon-btn program-showcase__arrow" data-showcase-next aria-label="${ctx.t(T.next)}" title="${ctx.t(T.next)}">${icon(ctx, 'chevron-right')}</button>
      </div>
      <div class="program-showcase__active">
        <span class="program-showcase__active-badge" data-showcase-active-badge>${ctx.t(first.badge)}</span>
        <strong class="program-showcase__active-title" data-showcase-active-title>${ctx.t(first.title)}</strong>
      </div>
      <button type="button" class="btn btn--sm btn--primary program-showcase__open" data-showcase-open aria-haspopup="dialog" aria-label="${openLabel(ctx.t(first.title))}">${icon(ctx, 'clipboard-list')}<span>${ctx.t(T.activities)}</span></button>
    </div>
    <p class="visually-hidden" data-showcase-live aria-live="polite"></p>
  </div>
  <script type="application/json" data-showcase-data>${raw(JSON.stringify(items))}</script>
</section>`;
}

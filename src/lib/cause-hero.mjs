import { html, raw } from './html.mjs';
import { icon, img } from './components.mjs';
import { causes } from '../content/causes.mjs';
import { causeHero } from '../content/cause-hero.mjs';

const T = {
  label: { ar: 'أبواب الخير — حملات جمعية أخوين الخيرية', en: 'Doors of good — Akhawein Charity campaigns' },
  eyebrow: { ar: 'أبواب الخير', en: 'Doors of good' },
  tabsLabel: { ar: 'اختر باب الخير', en: 'Choose a campaign' },
  allCauses: { ar: 'كل الحالات', en: 'All causes' },
  donate: { ar: 'تبرّع الآن', en: 'Donate now' },
  prev: { ar: 'الحملة السابقة', en: 'Previous campaign' },
  next: { ar: 'الحملة التالية', en: 'Next campaign' },
};

// Soft floor shadows under the floating pieces, in design pixels.
const SHADOWS = [
  { x: 443, y: 614, w: 150, h: 20 },
  { x: 720, y: 764, w: 360, h: 26 },
  { x: 1237, y: 594, w: 150, h: 20 },
  { x: 1005, y: 756, w: 140, h: 18 },
];

const findCause = (id) => causes.find((c) => c.id === id);

function piece(ctx, item, corner, index) {
  return html`<span class="cause-piece${corner ? ' cause-piece--corner' : ''}" style="--x:${item.x};--y:${item.y};--w:${item.w};--rot:${item.rot}deg" data-cause-piece="${index}">
    <span class="cause-piece__bob">${img(ctx, item.image, {
      alt: '',
      sizes: corner ? '(min-width: 821px) 260px, 160px' : '(min-width: 821px) 150px, 90px',
    })}</span>
  </span>`;
}

export function causeHeroSection(ctx) {
  const slides = causeHero.slides;
  const first = slides[0];
  const firstCause = findCause(first.id);
  const ctaHref = ctx.url('donations', `acc-${firstCause.account}`);
  // Arrow icons mirror themselves in RTL (.i-flip), so "arrow-right" always
  // means forward and "arrow-left" always means back.
  const fwd = 'arrow-right';
  const back = 'arrow-left';

  return html`<section class="cause-hero" data-cause-hero data-cause-autoplay="${causeHero.autoplayMs}" data-cause-idle="${causeHero.idleMs}" aria-labelledby="cause-hero-title">
  <h1 class="visually-hidden" id="cause-hero-title">${ctx.t(T.label)}</h1>
  <div class="cause-hero__stage" data-cause-stage>
    ${slides.map((slide, i) => {
      const cause = findCause(slide.id);
      return html`<article class="cause-slide${i === 0 ? ' is-active' : ''}" data-cause-slide data-cause-href="${ctx.url('donations', `acc-${cause.account}`)}" data-cause-title="${ctx.t(cause.title)}" style="--cause-bg:${slide.bg}"${i === 0 ? raw('') : raw(' inert')} aria-hidden="${i === 0 ? 'false' : 'true'}">
      <div class="cause-slide__frame" data-cause-frame>
        <div class="cause-slide__layer cause-slide__layer--word" data-cause-layer="word">
          <span class="cause-slide__word" data-cause-word>${ctx.t(slide.word)}</span>
        </div>
        <div class="cause-slide__layer cause-slide__layer--shadow" data-cause-layer="shadow">
          ${SHADOWS.map((s) => html`<span class="cause-slide__shadow" style="--x:${s.x};--y:${s.y};--w:${s.w};--h:${s.h}"></span>`)}
        </div>
        <div class="cause-slide__layer cause-slide__layer--door" data-cause-layer="door">
          <figure class="cause-slide__door" style="--door-x:535;--door-y:330;--door-w:370;--door-h:420;--door-pos:${slide.imagePosition}">
            ${img(ctx, slide.image, {
              alt: ctx.t(cause.title),
              sizes: '(min-width: 821px) 380px, 220px',
              eager: i === 0,
              cls: 'cause-slide__photo',
            })}
          </figure>
        </div>
        <div class="cause-slide__layer cause-slide__layer--fruit" data-cause-layer="fruit">
          ${slide.chips.map((c, n) => piece(ctx, c, false, n))}
        </div>
        <div class="cause-slide__layer cause-slide__layer--corner" data-cause-layer="corner">
          ${slide.corners.map((c, n) => piece(ctx, c, true, n))}
        </div>
      </div>
    </article>`;
    })}
  </div>

  <div class="cause-hero__ui">
    <div class="cause-hero__top">
      <p class="cause-hero__eyebrow" data-cause-rise="250">${ctx.t(T.eyebrow)}</p>
      <a class="cause-hero__all" href="${ctx.url('causes')}" data-cause-rise="410">${ctx.t(T.allCauses)}${icon(ctx, fwd)}</a>
    </div>

    <div class="cause-hero__tabs" role="group" aria-label="${ctx.t(T.tabsLabel)}" data-cause-rise="330">
      ${slides.map((s, i) => html`<button type="button" class="cause-hero__tab${i === 0 ? ' is-active' : ''}" data-cause-tab="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">${ctx.t(s.word)}</button>`)}
      <span class="cause-hero__underline" data-cause-underline aria-hidden="true"></span>
    </div>

    <a class="cause-hero__cta" href="${ctaHref}" data-cause-cta data-cause-rise="570">${ctx.t(T.donate)}${icon(ctx, fwd)}</a>

    <button type="button" class="cause-hero__arrow cause-hero__prev" data-cause-prev aria-label="${ctx.t(T.prev)}" title="${ctx.t(T.prev)}" data-cause-rise="490">${icon(ctx, back)}</button>
    <button type="button" class="cause-hero__arrow cause-hero__next" data-cause-next aria-label="${ctx.t(T.next)}" title="${ctx.t(T.next)}" data-cause-rise="650">${icon(ctx, fwd)}</button>

    <p class="visually-hidden" aria-live="polite" data-cause-live></p>
  </div>
</section>`;
}

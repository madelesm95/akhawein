import { html } from './html.mjs';
import { img } from './components.mjs';
import { partnerLogos } from '../content/partners.mjs';

// Success-partners logo strip. Rendered as a static, wrapped grid by default;
// site.js upgrades it to a seamless, pause-on-hover marquee (see .partners.is-ready).
export function partnerMarquee(ctx, { title, level = 3 }) {
  const heading = level === 2
    ? html`<h2 class="partners__title">${ctx.t(title)}</h2>`
    : html`<h3 class="partners__title">${ctx.t(title)}</h3>`;
  const label = ctx.t(title);
  const logo = (p, { clone = false } = {}) => img(ctx, p.logo, {
    alt: clone ? '' : p.name,
    sizes: '176px',
    cls: 'partners__logo',
  });

  return html`<div class="partners" data-partners-marquee>
  ${heading}
  <div class="partners__stage" data-partners-stage tabindex="0" role="region" aria-label="${label}">
    <div class="partners__track" data-partners-track>
      <ul class="partners__set" data-partners-set>
        ${partnerLogos.map((p) => html`<li class="partners__item" title="${p.name}">${logo(p)}</li>`)}
      </ul>
      <ul class="partners__set partners__set--clone" data-partners-set aria-hidden="true">
        ${partnerLogos.map((p) => html`<li class="partners__item">${logo(p, { clone: true })}</li>`)}
      </ul>
    </div>
  </div>
</div>`;
}

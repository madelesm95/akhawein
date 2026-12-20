import { html, raw } from './html.mjs';
import { IMAGES, largestImage } from './components.mjs';
import { gallery } from '../content/gallery.mjs';

/**
 * Media albums shown in the interactive liquid-glass circle carousel on the home page.
 * Every item in `gallery` is claimed by exactly one deck, so photos, videos and
 * portrait artwork are all represented (and future additions fall into the leftovers deck).
 */
const DECK_DEFS = [
  { label: { ar: 'قوافل الإطعام الساخن', en: 'Hot-meal convoys' }, match: (item) => item.cats?.[0] === 'meals' && item.type !== 'video' },
  { label: { ar: 'بسمة الأيتام', en: 'Smiles for orphans' }, match: (item) => item.cats?.[0] === 'orphans' && item.type !== 'video' },
  { label: { ar: 'إغاثة فلسطين', en: 'Palestine relief' }, match: (item) => item.cats?.[0] === 'palestine' && item.type !== 'video' },
  { label: { ar: 'قوافل الإسماعيلية', en: 'Ismailia convoys' }, match: (item) => item.cats?.[0] === 'ismailia' && item.type !== 'video' },
  { label: { ar: 'مبادرات وتأهيل الفيوم', en: 'Fayoum training initiatives' }, match: (item) => item.cats?.[0] === 'fayoum' && item.type !== 'video' },
  { label: { ar: 'فيديوهات من الميدان', en: 'Field videos' }, match: (item) => item.type === 'video' },
  { label: { ar: 'فريق المتطوعين', en: 'Volunteer team' }, match: (item) => item.cats?.[0] === 'volunteers' && item.type !== 'video' },
];

const FALLBACK_LABEL = { ar: 'المزيد من الميدان', en: 'More from the field' };

function pickWidth(meta) {
  const widths = meta.widths || [];
  return widths.find((w) => w >= 1080) ?? widths[widths.length - 1];
}

function buildPhoto(ctx, item) {
  const meta = IMAGES[item.image];
  if (!meta || !meta.widths?.length) return null;
  const isVideo = item.type === 'video';
  const mediaType = isVideo ? (item.file ? 'file' : 'video') : 'image';
  const mediaSrc = isVideo ? (item.file || item.youtube) : largestImage(item.image);
  if (!mediaSrc) return null;
  const title = ctx.t(item.title);
  const photo = {
    src: `/assets/img/${item.image}-${pickWidth(meta)}.webp`,
    title,
    alt: title,
    mediaType,
    mediaSrc,
  };
  if (item.date) photo.credit = ctx.t(item.date);
  if (item.portrait || (isVideo && meta.h > meta.w)) photo.portrait = true;
  return photo;
}

function videoBadge(count, lang) {
  if (lang === 'en') return `${count} ${count === 1 ? 'video' : 'videos'}`;
  if (count === 1) return 'فيديو واحد';
  if (count === 2) return 'فيديوهان';
  return `${count} مقاطع فيديو`;
}

function buildDecks(ctx) {
  const claimed = new Set();
  const decks = DECK_DEFS.map((def) => {
    const images = [];
    for (const item of gallery) {
      if (claimed.has(item) || !def.match(item)) continue;
      const photo = buildPhoto(ctx, item);
      if (!photo) continue;
      claimed.add(item);
      images.push(photo);
    }
    return { label: ctx.t(def.label), images };
  });

  const leftovers = [];
  for (const item of gallery) {
    if (claimed.has(item)) continue;
    const photo = buildPhoto(ctx, item);
    if (photo) leftovers.push(photo);
  }
  if (leftovers.length) decks.push({ label: ctx.t(FALLBACK_LABEL), images: leftovers });

  return decks
    .filter((deck) => deck.images.length > 0)
    .map((deck) => {
      const videos = deck.images.filter((photo) => photo.mediaType === 'video' || photo.mediaType === 'file').length;
      if (videos === deck.images.length) deck.badge = videoBadge(videos, ctx.lang);
      return deck;
    });
}

function carouselPayload(ctx) {
  return {
    lang: ctx.lang,
    duration: 18,
    labels: {
      galleriesHeading: ctx.t({ ar: 'ألبومات جمعية أخوين الخيرية', en: 'Akhawein Charity albums' }),
      galleriesAria: ctx.t({ ar: 'ألبومات صور وفيديوهات جمعية أخوين الخيرية', en: 'Photo and video albums of Akhawein Charity' }),
      wheelHint: ctx.t({
        ar: 'مرر عجلة الفأرة فوق أحد الألبومات لاستعراض الصور، أو اضغط عليه لتشغيل العرض الكامل.',
        en: 'Scroll over a deck to explore its photos, or click to play the full tour.',
      }),
      touchHint: ctx.t({
        ar: 'اسحب أحد الألبومات لاستعراض الصور، أو اضغط عليه لتشغيل العرض الكامل.',
        en: 'Swipe a deck to explore its photos, or tap to play the full tour.',
      }),
      back: ctx.t({ ar: 'العودة إلى الألبومات', en: 'Back to decks' }),
      defaultGallery: ctx.t({ ar: 'ألبوم صور', en: 'Photo album' }),
      carousel: ctx.t({ ar: 'عرض شرائح', en: 'carousel' }),
      controls: ctx.t({ ar: 'أدوات تصفح الألبوم', en: 'Album controls' }),
      previous: ctx.t({ ar: 'السابق', en: 'Previous' }),
      next: ctx.t({ ar: 'التالي', en: 'Next' }),
      play: ctx.t({ ar: 'تشغيل العرض', en: 'Play tour' }),
      pause: ctx.t({ ar: 'إيقاف مؤقت', en: 'Pause' }),
      replay: ctx.t({ ar: 'إعادة العرض', en: 'Replay' }),
      resume: ctx.t({ ar: 'متابعة العرض', en: 'Resume' }),
      viewPhoto: ctx.t({ ar: 'عرض الصورة', en: 'View photo' }),
      playVideo: ctx.t({ ar: 'تشغيل الفيديو', en: 'Play video' }),
      closeViewer: ctx.t({ ar: 'إغلاق', en: 'Close' }),
      viewer: ctx.t({ ar: 'عارض الوسائط', en: 'Media viewer' }),
    },
    decks: buildDecks(ctx),
  };
}

/**
 * Interactive liquid-glass media carousel (home page).
 * Renders the section heading, mount point, JSON payload and bundled script.
 */
export function galleryCarousel(ctx, { assets, head } = {}) {
  const payloadJson = JSON.stringify(carouselPayload(ctx)).replace(/</g, '\\u003c');
  const carouselVersion = assets?.carouselJs || '1';
  return html`
<section class="section section--tint lg-gallery-section" aria-labelledby="media-title">
  <div class="container">
    ${head ?? ''}
    <div id="akhawein-gallery-carousel"></div>
    <noscript><p class="lg-gallery-noscript">${ctx.t({ ar: 'لعرض الألبومات التفاعلية، يرجى تفعيل JavaScript في المتصفح.', en: 'Please enable JavaScript to browse the interactive albums.' })}</p></noscript>
  </div>
</section>
<script type="application/json" id="akhawein-gallery-data">${raw(payloadJson)}</script>
<script src="/assets/js/gallery-carousel.min.js?v=${carouselVersion}" defer></script>`;
}

// Home-page cause hero: four full-bleed "doors of good".
//
// Each slide is a flat colour field, one giant word, an arched photo of the
// cause and floating photo medallions. The switching interaction (panel wipe +
// parallax) lives in assets/js/site.js; the layout lives in assets/css/site.css.
export const causeHero = {
  // How often the hero advances on its own (ms), and how long any interaction
  // keeps it still (ms).
  autoplayMs: 2600,
  idleMs: 6000,
  slides: [
    {
      id: 'meals',
      bg: '#357A57',
      word: { ar: 'إطعام', en: 'Feeding' },
      tag: { ar: 'إطعام طعام', en: 'Feeding' },
      image: 'elderly-meal',
      imagePosition: '50% 42%',
      chips: [
        { image: 'meal-box', x: 420, y: 150, w: 118, rot: 0 },
        { image: 'meals-batch', x: 945, y: 185, w: 132, rot: 5 },
        { image: 'ismailia-meals', x: 372, y: 468, w: 142, rot: -6 },
        { image: 'meals-prep', x: 1170, y: 455, w: 134, rot: 6 },
        { image: 'cause-hot-meals', x: 945, y: 632, w: 120, rot: 4 },
      ],
      corners: [
        { image: 'meals-batch', x: -78, y: 392, w: 250, rot: 0 },
        { image: 'meal-box', x: 1290, y: 470, w: 232, rot: 0 },
      ],
    },
    {
      id: 'orphans',
      bg: '#A56A2B',
      word: { ar: 'كفالة', en: 'Sponsorship' },
      tag: { ar: 'أجر مستمر', en: 'A lasting reward' },
      image: 'program-childcare',
      imagePosition: '50% 38%',
      chips: [
        { image: 'orphan-clown', x: 420, y: 150, w: 118, rot: -4 },
        { image: 'orphan-tanoura', x: 945, y: 185, w: 132, rot: 5 },
        { image: 'orphan-folklore', x: 372, y: 468, w: 142, rot: -6 },
        { image: 'orphan-train', x: 1170, y: 455, w: 134, rot: 6 },
        { image: 'senior-hands', x: 945, y: 632, w: 120, rot: 4 },
      ],
      corners: [
        { image: 'orphan-dignitaries', x: -78, y: 392, w: 250, rot: 0 },
        { image: 'orphan-clown', x: 1290, y: 470, w: 232, rot: 0 },
      ],
    },
    {
      id: 'dialysis',
      bg: '#8E4A63',
      word: { ar: 'شفاء', en: 'Healing' },
      tag: { ar: 'إنقاذ حياة', en: 'Saving lives' },
      image: 'senior-hands',
      imagePosition: '50% 45%',
      chips: [
        { image: 'cause-dialysis', x: 420, y: 150, w: 118, rot: 0 },
        { image: 'cause-omneya', x: 945, y: 185, w: 132, rot: 5 },
        { image: 'cause-relief', x: 372, y: 468, w: 142, rot: -6 },
        { image: 'program-special-needs', x: 1170, y: 455, w: 134, rot: 6 },
        { image: 'cause-mobility', x: 945, y: 632, w: 120, rot: 4 },
      ],
      corners: [
        { image: 'cause-relief', x: -78, y: 392, w: 250, rot: 0 },
        { image: 'cause-omneya', x: 1290, y: 470, w: 232, rot: 0 },
      ],
    },
    {
      id: 'gaza-relief',
      bg: '#1E3A5F',
      word: { ar: 'إغاثة', en: 'Relief' },
      tag: { ar: 'إغاثة ونصرة', en: 'Relief and support' },
      image: 'cause-gaza-relief',
      imagePosition: '50% 30%',
      chips: [
        { image: 'palestine-blankets', x: 420, y: 150, w: 118, rot: -4 },
        { image: 'palestine-supplies', x: 945, y: 185, w: 132, rot: 5 },
        { image: 'cause-food-parcel', x: 372, y: 468, w: 142, rot: -6 },
        { image: 'cause-winter', x: 1170, y: 455, w: 134, rot: 6 },
        { image: 'volunteers-walk', x: 945, y: 632, w: 120, rot: 4 },
      ],
      corners: [
        { image: 'volunteers-group', x: -78, y: 392, w: 250, rot: 0 },
        { image: 'palestine-supplies', x: 1290, y: 470, w: 232, rot: 0 },
      ],
    },
  ],
};

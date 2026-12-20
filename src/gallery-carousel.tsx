import { createRoot } from "react-dom/client";
import {
  LiquidGlassCircleCarousel,
  type CarouselLabels,
  type GalleryDeck,
} from "../components/ui/liquid-glass-circle-carousel";

type CarouselPayload = {
  lang?: "ar" | "en";
  duration?: number;
  labels?: Partial<CarouselLabels>;
  decks?: GalleryDeck[];
};

const mount = document.getElementById("akhawein-gallery-carousel");
const dataEl = document.getElementById("akhawein-gallery-data");

if (mount && dataEl) {
  let payload: CarouselPayload = {};
  try {
    payload = JSON.parse(dataEl.textContent || "{}") as CarouselPayload;
  } catch {
    payload = {};
  }

  const lang = payload.lang === "en" ? "en" : "ar";
  const dynamicLabels: Partial<CarouselLabels> =
    lang === "ar"
      ? {
          photoOf: (index, count) => `العنصر ${index} من ${count}`,
          openGallery: (label, detail) => `فتح ألبوم ${label} (${detail})`,
          photoCount: count => (count === 1 ? "صورة واحدة" : `${count} صور`),
        }
      : {
          photoOf: (index, count) => `Item ${index} of ${count}`,
          openGallery: (label, detail) => `Open ${label}, ${detail}`,
          photoCount: count => `${count} ${count === 1 ? "photo" : "photos"}`,
        };

  if (payload.decks?.length) {
    mount.setAttribute("dir", document.documentElement.dir || (lang === "ar" ? "rtl" : "ltr"));
    createRoot(mount).render(
      <LiquidGlassCircleCarousel
        galleries={payload.decks}
        duration={payload.duration ?? 18}
        className="akhawein-lg-gallery"
        labels={{ ...payload.labels, ...dynamicLabels }}
        showHeading={false}
      />,
    );
  }
}

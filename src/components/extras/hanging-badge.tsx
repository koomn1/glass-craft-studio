import { lazy, Suspense, useEffect, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { CONTACT } from "@/lib/contact-card";
import { useI18n } from "@/lib/i18n";
import { useSpatialMotion } from "@/hooks/use-spatial-motion";
import { buildLanyardArtwork, type LanyardArtwork } from "@/lib/lanyard-artwork";
import photo from "@/assets/photos/photo-sun.webp.asset.json";

// Keep Three.js out of SSR and the initial portfolio bundle.
const Lanyard = lazy(() => import("@/components/react-bits/Lanyard.jsx"));

export function HangingBadge() {
  const { lang, t } = useI18n();
  const motionOn = useSpatialMotion();
  const [artwork, setArtwork] = useState<LanyardArtwork>();
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
    setWebgl(Boolean(context));
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }, []);

  useEffect(() => {
    let alive = true;
    const update = () => {
      buildLanyardArtwork(photo.url, {
        name: lang === "ar" ? "د. يوسف بدوي" : `Dr. ${CONTACT.name}`,
        role: t.role, available: t.available, scan: t.scan,
      }).then((images) => { if (alive) setArtwork(images); }).catch(() => {
        // Leave a usable contact portrait if a browser cannot decode the photo.
        if (alive) setWebgl(false);
      });
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { alive = false; observer.disconnect(); };
  }, [lang, t]);

  const fallback = (
    <div className="grid h-full place-items-center">
      <img src={artwork?.front ?? photo.url} alt={`${CONTACT.name} — ${t.role}`}
        width={280} height={394} className="max-h-[440px] w-[280px] max-w-full rounded-2xl object-contain" />
    </div>
  );

  return (
    <div className="relative h-[600px] w-full min-w-0" role="group" aria-label={`${CONTACT.name} — ${t.vcardTitle}`}>
      <span className="sr-only">{CONTACT.name}. {t.role}. {t.available}. {CONTACT.phone}. {CONTACT.email}.</span>
      <ClientOnly fallback={fallback}>
        {webgl && artwork ? (
          <Suspense fallback={fallback}>
            <Lanyard frontImage={artwork.front} backImage={artwork.back} strapImage={artwork.strap}
              cardColor={artwork.cardColor} strapColor={artwork.strapColor}
              cornerRadius={0.12} metal="gold" finish="glossy"
              breeze={0} intro={motionOn} interactive={motionOn} />
          </Suspense>
        ) : fallback}
      </ClientOnly>
    </div>
  );
}

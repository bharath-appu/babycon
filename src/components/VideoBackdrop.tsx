import { assetUrl } from "../lib/assets";

export function VideoBackdrop({ opacity = 0.14 }: { opacity?: number }) {
  return (
    <video
      className="pointer-events-none absolute inset-0 size-full object-cover"
      style={{ opacity }}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={assetUrl("/images/banners/hero-1.jpg")}
      aria-hidden="true"
    >
      <source src={assetUrl("/videos/hero.mp4")} type="video/mp4" />
    </video>
  );
}

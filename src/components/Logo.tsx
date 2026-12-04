import { assetUrl } from "../lib/assets";

type LogoProps = {
  /** Tailwind height utility for the logo image, e.g. "h-9". */
  className?: string;
  /** Wrap the mark in a cream plaque so the red artwork stays legible on pink or dark surfaces. */
  plaque?: boolean;
  plaqueClassName?: string;
};

/**
 * Babycon wordmark extracted from the brand artwork. The source is a red
 * `babycon` wordmark with `CLOTHING` beneath it, so it should sit on cream or
 * white; use `plaque` on Baker Miller pink and dark plum backgrounds.
 */
export function Logo({ className = "h-10", plaque = false, plaqueClassName = "" }: LogoProps) {
  const image = (
    <img
      src={assetUrl("/images/brand/babycon-logo.png")}
      alt="Babycon Clothing"
      draggable={false}
      className={`block w-auto select-none ${className}`}
    />
  );

  if (!plaque) return image;

  return (
    <span
      className={`inline-flex items-center rounded-2xl bg-[#faf9f5] px-3.5 py-2.5 shadow-[0_10px_30px_-18px_rgba(61,23,38,0.55)] ${plaqueClassName}`}
    >
      {image}
    </span>
  );
}

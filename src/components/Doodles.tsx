import type { ReactNode } from "react";

type DoodleName = "star" | "heart" | "sparkle" | "cloud" | "smile" | "squiggle";

const paths: Record<DoodleName, ReactNode> = {
  star: (
    <path d="M12 2.6l2.3 6.1 6.4.5-4.9 4.2 1.5 6.2L12 16.3 6.7 19.6l1.5-6.2-4.9-4.2 6.4-.5L12 2.6Z" />
  ),
  heart: (
    <path d="M12 20.3S3.5 15 3.5 9.2A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.6c0 5.8-8.5 11.1-8.5 11.1Z" />
  ),
  sparkle: (
    <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Zm6.5 12.5.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
  ),
  cloud: (
    <path d="M7.2 18.5A4.2 4.2 0 0 1 7 10.1a5.3 5.3 0 0 1 10.3 1.3 3.6 3.6 0 0 1-.6 7.1H7.2Z" />
  ),
  smile: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14.2a4.3 4.3 0 0 0 7 0" className="doodle-line" />
      <circle cx="9" cy="10" r="1" className="doodle-dot" />
      <circle cx="15" cy="10" r="1" className="doodle-dot" />
    </>
  ),
  squiggle: <path d="M3 15c2.2-5.5 4.4-5.5 6.6 0s4.4 5.5 6.6 0 4.4-5.5 5.8-2.8" />,
};

const fills: Record<DoodleName, string> = {
  star: "#efa3bd",
  heart: "#efa3bd",
  sparkle: "#f8c8dc",
  cloud: "#f8c8dc",
  smile: "#efa3bd",
  squiggle: "none",
};

/** Tiny decorative doodles used to add warmth without extra image downloads. */
export function Doodle({
  name,
  className = "",
  title,
  color,
}: {
  name: DoodleName;
  className?: string;
  title?: string;
  /** Optional colour override so decorations can be rainbow-bright. */
  color?: string;
}) {
  const fill = color ?? fills[name];
  return (
    <span className={`doodle ${className}`} aria-hidden={title ? undefined : true} role={title ? "img" : undefined}>
      {title ? <span className="sr-only">{title}</span> : null}
      <svg viewBox="0 0 24 24" focusable="false">
        <g
          fill={name === "squiggle" ? "none" : fill}
          stroke={name === "squiggle" ? color ?? "#b85c7a" : "none"}
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          {paths[name]}
        </g>
      </svg>
    </span>
  );
}

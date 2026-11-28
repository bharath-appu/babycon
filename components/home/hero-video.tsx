"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

type Props = {
  poster: string;
  src?: string;
};

export function HeroVideo({ poster, src = "/videos/hero.mp4" }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const v = videoRef.current;
    if (!v) return;
    const onReady = () => setReady(true);
    const onError = () => setFailed(true);
    v.addEventListener("loadeddata", onReady);
    v.addEventListener("error", onError);
    // If source missing, trigger error fallback
    if (v.error) setFailed(true);
    return () => {
      v.removeEventListener("loadeddata", onReady);
      v.removeEventListener("error", onError);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#f3eee6]">
      <Image
        src={poster}
        alt=""
        fill
        priority
        sizes="100vw"
        className={`object-cover transition-opacity duration-700 ${ready && !failed ? "opacity-0" : "opacity-100"}`}
      />
      {!failed && (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
        >
          <source src={src} type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,248,240,.88),rgba(255,248,240,.45)_45%,rgba(255,248,240,.2))] lg:bg-[linear-gradient(to_right,rgba(255,248,240,.92),rgba(255,248,240,.55)_42%,rgba(255,248,240,.15))]" />
      <div className="absolute inset-0 bg-gradient-to-t from-cream/40 via-transparent to-cream/10" />
    </div>
  );
}

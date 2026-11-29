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
    const video = videoRef.current;
    if (!video) return;
    // The video may have buffered before hydration, so read the current state
    // instead of waiting for an event that has already fired.
    if (video.readyState >= 2) setReady(true);
    const attempt = video.play();
    if (attempt) attempt.catch(() => undefined);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-sand">
      <Image
        src={poster}
        alt=""
        fill
        loading="eager"
        fetchPriority="high"
        sizes="100vw"
        className={`object-cover transition-opacity duration-700 ${
          ready && !failed ? "opacity-0" : "opacity-100"
        }`}
      />

      {!failed && (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={poster}
          onLoadedData={() => setReady(true)}
          onCanPlay={() => setReady(true)}
          onPlaying={() => setReady(true)}
          onError={() => setFailed(true)}
        >
          <source src={src} type="video/mp4" />
        </video>
      )}

      {/* Mobile keeps the footage clear; desktop fades the left edge for copy. */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(43,33,24,0.22),transparent_32%)] lg:bg-[linear-gradient(to_right,rgba(255,248,240,0.92),rgba(255,248,240,0.6)_42%,rgba(255,248,240,0.08))]" />
    </div>
  );
}

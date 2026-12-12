"use client";

import React, { useEffect, useRef, useState } from "react";

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const updateSource = () => {
      const mobile = mq.matches;
      setIsMobile(mobile);
      setSrc(
        mobile
          ? "/assets/walfetvideohero-mobile.mp4"
          : "/assets/walfetvideohero.MP4"
      );
    };

    updateSource();
    mq.addEventListener("change", updateSource);
    return () => mq.removeEventListener("change", updateSource);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    video.load();
    video.play().catch(() => {});
  }, [src]);

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      loop
      playsInline
      preload={isMobile ? "auto" : "metadata"}
      poster="/assets/walfetvideohero-poster.jpg"
      className="absolute inset-0 w-full h-full object-cover scale-[1.05] md:scale-100"
      src={src ?? undefined}
    />
  );
}

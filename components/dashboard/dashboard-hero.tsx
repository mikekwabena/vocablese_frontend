"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export const DashboardHero = () => {
  const divRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const [imageHeight, setImageHeight] = useState(0);
  const [clipBottom, setClipBottom] = useState(0);

  useEffect(() => {
    const div = divRef.current;
    const image = imageRef.current;

    if (!div || !image) return;

    const updateDimensions = () => {
      const divRect = div.getBoundingClientRect();

      // Image is 1.64 times the parent's height
      const newImageHeight = divRect.height * 1.64;

      setImageHeight(newImageHeight);
    };

    const observer = new ResizeObserver(updateDimensions);

    observer.observe(div);

    updateDimensions();

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const div = divRef.current;
    const image = imageRef.current;

    if (!div || !image) return;

    const updateClip = () => {
      const divRect = div.getBoundingClientRect();
      const imageRect = image.getBoundingClientRect();

      // Calculate how far the image extends below the div
      const overflow = imageRect.bottom - divRect.bottom;

      setClipBottom(Math.max(0, overflow));
    };

    const observer = new ResizeObserver(updateClip);

    observer.observe(div);
    observer.observe(image);

    updateClip();

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={divRef} className="relative h-full w-full">
      <Image
        ref={imageRef}
        className="pointer-events-none relative w-full object-contain"
        src="/images/dashboard_cockatoo_banner.png"
        width={400}
        height={400}
        alt="Mascot"
        style={{
          height: imageHeight ? `${imageHeight}px` : "auto",
          top: imageHeight ? `${-(imageHeight - 305) / 2}px` : 0,
          clipPath: `inset(0px 0px ${clipBottom}px 0px)`,
        }}
      />
    </div>
  );
};

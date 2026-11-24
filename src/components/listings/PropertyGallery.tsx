"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { Camera, ChevronLeft, ChevronRight, X } from "lucide-react";

/**
 * Listing + New Project detail ki shared photo gallery (pehle PropertyDetailClient ke andar tha).
 * 1 photo: full width · 2: do barabar · 3+: badi left + do stacked right ("+N More") · click → fullscreen lightbox
 * (arrows, thumbnails, keyboard ←/→/Esc). `overlay` = top-left badges (e.g. project stage).
 */
export default function PropertyGallery({ images, title, overlay }: { images: string[]; title: string; overlay?: ReactNode }) {
  const [activeImage, setActiveImage] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const total = images.length;

  // Keyboard: asli photos ki ginti se (pehle legacy propertyImages.length = 1 se ←/→ kaam nahi karte the)
  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsLightboxOpen(false);
      if (e.key === "ArrowLeft") setActiveImage((prev) => (prev === 0 ? total - 1 : prev - 1));
      if (e.key === "ArrowRight") setActiveImage((prev) => (prev === total - 1 ? 0 : prev + 1));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, total]);

  if (!total) return null;
  const open = (i: number) => { setActiveImage(i); setIsLightboxOpen(true); };
  const badges = overlay ? <div className="absolute top-3 start-3 z-10 flex flex-wrap gap-2 pointer-events-none">{overlay}</div> : null;

  return (
    <>
      {/* Multi-Photo Hero Gallery Grid */}
      <div className="bg-white dark:bg-[#102418] p-1 sm:p-1.5 rounded-2xl shadow-sm border border-gray-100 dark:border-[#1A3626] overflow-hidden">
        {images.length === 1 ? (
          <div
            onClick={() => open(0)}
            className="relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-gray-900 group cursor-pointer"
          >
            <Image
              src={images[0]}
              alt={title}
              fill
              priority
              sizes="100vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            {badges}
            <div className="absolute bottom-2.5 right-2.5 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-white/15">
              <Camera className="w-3.5 h-3.5 text-[#5CD284]" />
              <span>1 Photo</span>
            </div>
          </div>
        ) : images.length === 2 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 h-[280px] sm:h-[360px] md:h-[420px]">
            <div
              onClick={() => open(0)}
              className="relative w-full h-full rounded-2xl overflow-hidden [isolation:isolate] bg-gray-900 group cursor-pointer"
            >
              <Image src={images[0]} alt={title} fill priority sizes="50vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
              {badges}
            </div>
            <div
              onClick={() => open(1)}
              className="relative w-full h-full rounded-2xl overflow-hidden [isolation:isolate] bg-gray-900 group cursor-pointer"
            >
              <Image src={images[1]} alt={title} fill priority sizes="50vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 border border-white/15">
                <Camera className="w-3.5 h-3.5 text-[#5CD284]" />
                <span>2 Photos</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 h-[280px] sm:h-[360px] md:h-[440px] lg:h-[480px]">
            {/* Left Large Main Image */}
            <div
              onClick={() => open(0)}
              className="md:col-span-2 relative w-full h-full rounded-2xl overflow-hidden [isolation:isolate] bg-gray-900 group cursor-pointer"
            >
              <Image
                src={images[0]}
                alt={title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 66vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              {badges}

              {/* Bottom Right Photo Count Badge */}
              <div
                onClick={(e) => { e.stopPropagation(); setIsLightboxOpen(true); }}
                className="absolute bottom-3 right-3 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 border border-white/15 z-10 transition-all hover:scale-105 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-[#5CD284]" />
                <span>{images.length} Photos</span>
              </div>
            </div>

            {/* Right Stacked Column (Top & Bottom Images) */}
            <div className="hidden md:grid grid-rows-2 gap-2 h-full">
              {/* Top Right Image */}
              <div
                onClick={() => open(1)}
                className="relative w-full h-full rounded-2xl overflow-hidden [isolation:isolate] bg-gray-900 group cursor-pointer"
              >
                <Image src={images[1]} alt={title} fill sizes="33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>

              {/* Bottom Right Image with Blurred Overlay */}
              <div
                onClick={() => open(2)}
                className="relative w-full h-full rounded-2xl overflow-hidden [isolation:isolate] bg-gray-900 group cursor-pointer"
              >
                <Image src={images[2]} alt={title} fill sizes="33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                {images.length > 3 && (
                  <div className="absolute inset-0 rounded-2xl overflow-hidden bg-black/40 backdrop-blur-md group-hover:bg-black/25 transition-all flex items-center justify-center z-10">
                    <span className="bg-black/70 backdrop-blur-xl text-white text-xs sm:text-sm font-extrabold px-4 py-2 rounded-xl border border-white/20 shadow-xl group-hover:scale-105 transition-transform select-none">
                      +{images.length - 3} More
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Picture Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Lightbox Header */}
          <div className="flex items-center justify-between z-10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 bg-white/10 text-white text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full border border-white/15">
              <Camera className="w-4 h-4 text-[#5CD284]" />
              <span>{activeImage + 1} of {images.length} Photos</span>
            </div>
            <button
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Lightbox Main Image Display */}
          <div className="relative flex-1 my-4 flex items-center justify-center min-h-0" onClick={(e) => e.stopPropagation()}>
            <div className="relative w-full h-full max-w-5xl max-h-[75vh]">
              <Image src={images[activeImage] || images[0]} alt={title} fill className="object-contain" priority />
            </div>

            {/* Navigation Arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); setActiveImage((prev) => (prev === 0 ? images.length - 1 : prev - 1)); }}
                  aria-label="Previous photo"
                  className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md text-white flex items-center justify-center transition-all border border-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-7 h-7" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setActiveImage((prev) => (prev === images.length - 1 ? 0 : prev + 1)); }}
                  aria-label="Next photo"
                  className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md text-white flex items-center justify-center transition-all border border-white/20 cursor-pointer"
                >
                  <ChevronRight className="w-7 h-7" />
                </button>
              </>
            )}
          </div>

          {/* Lightbox Thumbnails Strip */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto justify-center max-w-4xl mx-auto py-2 px-4 z-10" onClick={(e) => e.stopPropagation()}>
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  aria-label={`Photo ${idx + 1}`}
                  className={`relative w-16 h-12 sm:w-20 sm:h-14 shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImage === idx ? "border-[#5CD284] ring-2 ring-[#5CD284]/40 scale-105" : "border-transparent opacity-50 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt="Thumbnail" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

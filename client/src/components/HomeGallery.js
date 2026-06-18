import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_URL } from "../config";
import { Link } from 'react-router-dom';
import { FaArrowRight, FaImages, FaChevronLeft, FaChevronRight, FaExpand } from "react-icons/fa";

const HomeGallery = () => {
  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const autoPlayRef = useRef(null);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/images`);
        const backendImages = response.data.map(img => `${API_URL}/api/image/${img.filename}`);
        setImages(backendImages);
      } catch (error) {
        console.error("Error fetching gallery images:", error);
      }
    };
    fetchImages();
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex(prev => (prev + 1) % Math.max(images.length, 1));
  }, [images.length]);

  const goPrev = useCallback(() => {
    setActiveIndex(prev => (prev - 1 + images.length) % Math.max(images.length, 1));
  }, [images.length]);

  // Auto-play
  useEffect(() => {
    if (isHovered || images.length === 0) return;
    autoPlayRef.current = setInterval(goNext, 3500);
    return () => clearInterval(autoPlayRef.current);
  }, [goNext, isHovered, images.length]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e) => {
      if (e.key === 'ArrowRight') setLightboxIndex(p => (p + 1) % images.length);
      if (e.key === 'ArrowLeft') setLightboxIndex(p => (p - 1 + images.length) % images.length);
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, images.length]);

  const openLightbox = (idx) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  // Visible images: active ± 2 (for the strip)
  const getVisibleIndices = () => {
    if (images.length === 0) return [];
    const total = images.length;
    return [-2, -1, 0, 1, 2].map(offset => ((activeIndex + offset) + total) % total);
  };

  const visibleIndices = getVisibleIndices();

  return (
    <section className="relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-28 overflow-hidden">

      {/* Background decorative blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">

        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 text-sky-400 text-[10px] font-black uppercase tracking-[0.3em] px-4 py-2 rounded-full mb-5 backdrop-blur-sm">
            <FaImages size={10} />
            Alumni Memories
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter leading-none mb-4">
            Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-400">Gallery</span>
          </h2>
          <p className="text-slate-400 text-base md:text-lg font-medium max-w-xl mx-auto">
            Glimpses of our memorable moments, reunions, and gatherings across the years.
          </p>
        </div>

        {images.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-600">
            <FaImages size={48} className="mb-4 opacity-30" />
            <p className="text-sm font-bold uppercase tracking-widest opacity-50">No gallery images yet</p>
          </div>
        ) : (
          <>
            {/* Main Showcase */}
            <div
              className="relative flex items-center justify-center gap-4 md:gap-6 mb-8"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              {/* Prev Button */}
              <button
                onClick={goPrev}
                className="shrink-0 w-11 h-11 md:w-13 md:h-13 rounded-full bg-white/10 border border-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all backdrop-blur-sm z-20 hover:scale-110 active:scale-95"
              >
                <FaChevronLeft size={14} />
              </button>

              {/* Image Strip */}
              <div className="flex items-center justify-center gap-3 md:gap-4 flex-1 overflow-hidden">
                {visibleIndices.map((imgIdx, position) => {
                  const isCenter = position === 2;
                  const isAdjacent = position === 1 || position === 3;

                  return (
                    <div
                      key={`${imgIdx}-${position}`}
                      onClick={() => isCenter ? openLightbox(imgIdx) : setActiveIndex(imgIdx)}
                      className={`
                        relative overflow-hidden rounded-2xl cursor-pointer transition-all duration-500 ease-out shrink-0
                        ${isCenter
                          ? 'w-[260px] h-[320px] md:w-[380px] md:h-[440px] lg:w-[460px] lg:h-[520px] shadow-2xl shadow-black/60 ring-2 ring-white/20 z-20 scale-100'
                          : isAdjacent
                            ? 'w-[160px] h-[220px] md:w-[220px] md:h-[300px] lg:w-[260px] lg:h-[340px] opacity-60 hover:opacity-80 z-10 scale-95'
                            : 'w-[80px] h-[160px] md:w-[120px] md:h-[220px] opacity-25 hover:opacity-40 z-0 scale-90 hidden md:block'
                        }
                      `}
                    >
                      <img
                        src={images[imgIdx]}
                        alt={`Gallery ${imgIdx + 1}`}
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                        loading="lazy"
                      />
                      {/* Center overlay */}
                      {isCenter && (
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
                          <span className="text-white text-xs font-bold uppercase tracking-widest">Photo {imgIdx + 1} of {images.length}</span>
                          <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
                            <FaExpand size={12} className="text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Next Button */}
              <button
                onClick={goNext}
                className="shrink-0 w-11 h-11 rounded-full bg-white/10 border border-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all backdrop-blur-sm z-20 hover:scale-110 active:scale-95"
              >
                <FaChevronRight size={14} />
              </button>
            </div>

            {/* Dot Indicators */}
            <div className="flex items-center justify-center gap-1.5 mb-12">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-full transition-all duration-300 ${idx === activeIndex
                    ? 'w-6 h-2 bg-sky-400'
                    : 'w-2 h-2 bg-white/20 hover:bg-white/40'
                    }`}
                />
              ))}
            </div>

            {/* Thumbnail Strip */}
            <div className="flex gap-2 md:gap-3 justify-center flex-wrap mb-12 px-4">
              {images.slice(0, 8).map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-14 h-14 md:w-16 md:h-16 rounded-xl overflow-hidden shrink-0 transition-all duration-300 ${idx === activeIndex
                    ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-900 scale-110'
                    : 'opacity-40 hover:opacity-70 hover:scale-105'
                    }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
              {images.length > 8 && (
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 text-xs font-black">
                  +{images.length - 8}
                </div>
              )}
            </div>
          </>
        )}

        {/* CTA */}
        <div className="text-center">
          <Link
            to="/Gallerycontent"
            className="inline-flex items-center gap-3 bg-white text-slate-900 px-8 py-4 rounded-full font-black text-sm uppercase tracking-widest hover:bg-sky-400 hover:text-white transition-all duration-300 shadow-xl hover:shadow-sky-500/30 hover:scale-105 active:scale-95"
          >
            View Full Gallery
            <FaArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Close */}
          <button
            className="absolute top-5 right-5 w-10 h-10 bg-white/10 rounded-full text-white flex items-center justify-center hover:bg-white/20 transition-all text-xl font-bold z-10"
            onClick={() => setLightboxOpen(false)}
          >×</button>

          {/* Prev */}
          <button
            className="absolute left-4 md:left-8 w-12 h-12 bg-white/10 rounded-full text-white flex items-center justify-center hover:bg-white/20 transition-all z-10"
            onClick={(e) => { e.stopPropagation(); setLightboxIndex(p => (p - 1 + images.length) % images.length); }}
          >
            <FaChevronLeft size={18} />
          </button>

          {/* Image */}
          <div onClick={e => e.stopPropagation()} className="max-w-5xl max-h-[85vh] w-full flex items-center justify-center">
            <img
              src={images[lightboxIndex]}
              alt={`Gallery ${lightboxIndex + 1}`}
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
          </div>

          {/* Next */}
          <button
            className="absolute right-4 md:right-8 w-12 h-12 bg-white/10 rounded-full text-white flex items-center justify-center hover:bg-white/20 transition-all z-10"
            onClick={(e) => { e.stopPropagation(); setLightboxIndex(p => (p + 1) % images.length); }}
          >
            <FaChevronRight size={18} />
          </button>

          {/* Counter */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-xs font-bold uppercase tracking-widest">
            {lightboxIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </section>
  );
};

export default HomeGallery;

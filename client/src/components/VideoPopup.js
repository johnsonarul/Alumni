import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../config";

const VideoPopup = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [siteContent, setSiteContent] = useState({
    videoUrl: "https://www.youtube.com/embed/JB9nNetfqjc",
    videoFile: "",
    videoType: "link"
  });

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/site-content`);
        if (response.data) {
          setSiteContent(prev => ({ ...prev, ...response.data }));
        }
      } catch (error) {
        console.error("Error fetching video content:", error);
      }
    };
    fetchContent();
  }, []);

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return "";
    if (url.includes("embed/")) return url;
    let videoId = "";
    if (url.includes("v=")) {
      videoId = url.split("v=")[1].split("&")[0];
    } else if (url.includes("youtu.be/")) {
      videoId = url.split("youtu.be/")[1].split("?")[0];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  };

  return (
    <>
      {/* Watch the Video Section */}
      <div className="relative w-full py-24 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e3a5f] to-[#1e40af] mb-0">

        {/* Decorative background circles */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-blue-400/10 blur-2xl pointer-events-none" />

        {/* Label above */}
        <p className="text-blue-300 text-sm font-bold uppercase tracking-[0.3em] mb-8 z-10">
          Official College Video
        </p>

        {/* Play Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="relative z-10 group flex items-center justify-center w-28 h-28 rounded-full bg-white shadow-[0_0_40px_rgba(255,255,255,0.25)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] transition-all duration-300 hover:scale-110 active:scale-95"
        >
          {/* Pulsing rings */}
          <span className="absolute inline-flex w-full h-full rounded-full bg-white/20 animate-ping" />
          <span className="absolute inline-flex w-[140%] h-[140%] rounded-full border-2 border-white/20 animate-[ping_2s_ease-in-out_infinite_0.5s]" />

          {/* Play icon */}
          <span className="text-[2.6rem] text-[#1e3a5f] ml-2 leading-none select-none">▶</span>
        </button>

        {/* Title */}
        <h2 className="mt-10 text-3xl md:text-4xl font-black text-white tracking-widest uppercase z-10 text-center">
          Watch The Video
        </h2>
        <p className="mt-3 text-blue-200 text-base font-medium tracking-wide z-10 text-center px-4">
          Get a glimpse of life at Arul Anandar College
        </p>

        {/* Bottom wave divider */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none pointer-events-none">
          <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-[60px]">
            <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" fill="#f8fafc" />
          </svg>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 w-full h-full bg-black/92 backdrop-blur-sm flex items-center justify-center z-[9999] animate-[fadeIn_0.2s_ease]"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              className="absolute -top-14 right-0 w-11 h-11 bg-white/10 border border-white/20 rounded-full text-xl font-bold text-white cursor-pointer flex items-center justify-center hover:bg-red-500 hover:border-red-500 transition-all duration-200 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            >
              ✕
            </button>

            {/* Video */}
            {siteContent.videoType === 'link' ? (
              <iframe
                width="900"
                height="506"
                src={getYouTubeEmbedUrl(siteContent.videoUrl)}
                title="YouTube video"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="max-w-[92vw] max-h-[80vh] aspect-video rounded-2xl border-2 border-white/20 shadow-[0_0_60px_rgba(99,102,241,0.4)]"
              />
            ) : (
              <video
                src={`${API_URL}/${siteContent.videoFile}`}
                width="900"
                height="506"
                className="max-w-[92vw] max-h-[80vh] aspect-video rounded-2xl border-2 border-white/20 shadow-[0_0_60px_rgba(99,102,241,0.4)]"
                controls
                autoPlay
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default VideoPopup;

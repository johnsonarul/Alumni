import React, { useState, useEffect } from "react";
// import { FaGlobe, FaArrowRight } from "react-icons/fa";
import { Link } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";

const Chapter = () => {
  const [chapterCount, setChapterCount] = useState(0);

  useEffect(() => {
    axios.get(`${API_URL}/api/chapters`)
      .then(res => setChapterCount(res.data.length))
      .catch(err => console.error(err));
  }, []);

  return (
    <section className="relative h-[500px] md:h-[600px] bg-slate-900 flex items-center justify-center">
      <style>
        {`
          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0px); }
          }
        `}
      </style>
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="bg-white/80 backdrop-blur-md p-8 md:p-12 rounded-3xl text-center max-w-[700px] text-slate-800 border border-black/10 shadow-2xl">
          <div className="text-[4rem] text-sky-400 mb-6 inline-block animate-[float_3s_ease-in-out_infinite]">
            {/* <FaGlobe /> */}
            <span style={{ fontSize: '4rem' }}>🌍</span>
          </div>
          <h2 className="text-[2rem] md:text-[3rem] m-0 mb-4 font-extrabold tracking-tight text-slate-900">Chapters</h2>
          <p className="text-xl md:text-[1.2rem] leading-relaxed mb-10 text-slate-600">
            Connect with alumni in your city. Join {chapterCount > 0 ? <strong className="text-black">{chapterCount} active chapters</strong> : "our global network"}, build networks, attend meetups, and stay in touch.
          </p>
          <div className="mt-10">
            <Link to="/ChapterContent" className="btn inline-flex items-center gap-2.5 bg-black text-white py-4 px-10 rounded-full font-bold text-lg no-underline transition-all duration-300 hover:scale-105 hover:bg-slate-800 shadow-xl border border-black">
              Explore Chapters
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Chapter;




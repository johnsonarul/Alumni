import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import axios from 'axios';
import { API_URL } from "../config";
import { FaMapMarkerAlt, FaArrowRight, FaGlobeAsia } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const ChapterContent = () => {
  const [chapters, setChapters] = useState([]);

  useEffect(() => {
    const fetchChapters = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/chapters`);
        setChapters(response.data);
      } catch (error) {
        console.error("Error fetching chapters:", error);
      }
    };
    fetchChapters();
  }, []);

  const getImageSrc = (img) => {
    if (!img) return null;
    if (img.startsWith("http") || img.startsWith("data:")) return img;
    return `${API_URL}/${img}`;
  };

  return (
    <div className="pt-20 min-h-screen bg-slate-50 font-sans text-slate-900" data-aos="fade-in">
      <Navbar />

      {/* Hero Section */}
      <section
        className="h-[40vh] bg-cover bg-center flex items-center justify-center text-center text-white mb-12"
        style={{ backgroundImage: `linear-gradient(rgba(17,24,39,0.7),rgba(17,24,39,0.7)), url(${require('../assets/alumni.jpg')})` }}
      >
        <div className="max-w-[800px] px-6">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tight text-amber-400">Our Global Chapters</h1>
          <p className="text-lg md:text-xl text-slate-200 max-w-[600px] mx-auto leading-relaxed opacity-90">Connect with alumni globally. Build networks, attend meetups, and stay in touch.</p>
        </div>
      </section>

      {/* Chapters Grid */}
      <section className="pb-16 container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {chapters.length === 0 ? (
            <div className="col-span-full text-center py-20 text-slate-400">
              <p className="text-xl font-bold">No chapters found yet.</p>
              <p className="text-sm">Check back later or contact admin to start one!</p>
            </div>
          ) : (
            chapters.map((chapter) => (
              <div key={chapter.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 flex flex-col transition-all duration-300 hover:-translate-y-2 hover:shadow-xl group">
                <div className="h-[200px] relative overflow-hidden bg-slate-100">
                  {chapter.image ? (
                    <img src={getImageSrc(chapter.image)} alt={chapter.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <FaGlobeAsia size={50} />
                    </div>
                  )}

                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white py-1.5 px-3 rounded-full text-sm flex items-center gap-1.5 font-medium">
                    <FaMapMarkerAlt /> {chapter.name.split(' ')[0]}
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-2xl font-bold text-slate-800 mb-2">{chapter.name}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-6 flex-1 line-clamp-3">{chapter.description}</p>

                  <Link to={`/chapter/${chapter.id}`} className="btn flex items-center justify-center gap-2 bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold transition-colors hover:bg-blue-700">
                    View <FaArrowRight />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default ChapterContent;

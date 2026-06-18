import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../config";

import Navbar from "./Navbar";
import { FaTimes, FaMapMarkerAlt } from "react-icons/fa";

// No local image imports needed as we fetch from API

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/images`);
        const fetchedImages = response.data.map((img) => ({
          src: `${API_URL}/api/image/${img.filename}`,
          id: img.id,
          title: img.title || img.filename,
          location: img.location || "Arul Anandar College",
        }));
        setImages(fetchedImages);
      } catch (error) {
        console.error("Error fetching images:", error);
      }
    };

    fetchImages();
  }, []);

  const openModal = (image) => {
    setSelectedImage(image);
    document.body.style.overflow = 'hidden'; // Prevent scrolling
  };

  const closeModal = () => {
    setSelectedImage(null);
    document.body.style.overflow = 'auto'; // Restore scrolling
  };

  return (
    <>
      <Navbar />
      <div className="bg-[#F8FAFC] min-h-screen">

        <div className="bg-slate-50 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px] bg-center py-32 text-center text-slate-800">
          <div className="container mx-auto px-6">
            <h1 className="text-3xl md:text-5xl text-slate-800 mb-2 font-bold font-sans">Photo Gallery</h1>
            <p className="text-slate-400 text-xl font-sans">Reliving the best moments</p>
          </div>
        </div>

        <div className="py-16 container mx-auto px-6">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
            {images.map((image, index) => (
              <div key={image.id || index} className="aspect-square cursor-pointer group" onClick={() => openModal(image)}>
                <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-md transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
                  <img src={image.src} alt={image.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex flex-col justify-end p-6 text-white">
                    <h4 className="text-xl mb-1 font-bold font-sans">{image.title}</h4>
                    <span className="text-sm text-slate-300 flex items-center gap-1.5"><FaMapMarkerAlt /> {image.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lightbox Modal */}
        {selectedImage && (
          <div className="fixed inset-0 w-full h-full bg-slate-900/95 z-[2000] flex items-center justify-center animate-[fadeIn_0.3s_ease]" onClick={closeModal}>
            <div className="relative max-w-[90vw] max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <button className="absolute -top-10 -right-10 md:right-0 bg-none border-none text-white text-[2rem] cursor-pointer transition-colors duration-200 hover:text-indigo-500" onClick={closeModal}>
                <FaTimes />
              </button>
              <img src={selectedImage.src} alt={selectedImage.title} className="max-w-full max-h-[80vh] rounded-lg shadow-2xl" />
              <div className="mt-4 text-center text-white">
                <h3 className="text-white mb-1 font-bold text-xl">{selectedImage.title}</h3>
                <p className="text-slate-400">{selectedImage.location}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Gallery;
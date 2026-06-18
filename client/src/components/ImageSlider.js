import React, { useState, useEffect } from "react";


const ImageSlider = () => {
  const images = [
    require("../assets/alumni.jpg"),
    require("../assets/al4.jpg"),
    require("../assets/al2.jpg"),
    require("../assets/al3.jpg"),
  ];

  const quotes = [
    "PROUD TO BE A ALUMNI OF <span class='text-sky-400'>AAC.</span>",
    "BOUND BY MEMORIES , DRIVEN BY  <span class='text-sky-400'>FUTURE.</span>",
    "HERE WE LEARNED, HERE WE BELONGED <span class='text-sky-400'>ALWAYS.</span>",
    "WHEREEVER LIFE TAKES YOU, YOUR ROOTS ARE <span class='text-sky-400'>HERE</span>"
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  // Function to go to the next image
  // const nextImage = () => {
  //   setCurrentIndex((prevIndex) =>
  //     prevIndex === images.length - 1 ? 0 : prevIndex + 1
  //   );
  // };

  // Function to go to the previous image
  // const prevImage = () => {
  //   setCurrentIndex((prevIndex) =>
  //     prevIndex === 0 ? images.length - 1 : prevIndex - 1
  //   );
  // };

  // Automatically change image every 5 seconds
  useEffect(() => {
    const changeImage = () => {
      setCurrentIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    };

    const interval = setInterval(changeImage, 5000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <div className="relative w-full h-[70vh] md:h-[90vh] overflow-hidden font-sans m-0">
      <style>
        {`
          @keyframes zoomEffect {
            from { transform: scale(1); }
            to { transform: scale(1.05); }
          }
          @keyframes fadeUp {
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>

      {/* <button className="absolute top-1/2 -translate-y-1/2 left-[15px] md:left-[30px] bg-white/10 backdrop-blur-sm border border-white/20 text-white w-[40px] h-[40px] md:w-[60px] md:h-[60px] rounded-full text-2xl cursor-pointer z-30 flex items-center justify-center transition-all duration-300 hover:bg-white hover:text-slate-900 hover:scale-110" onClick={prevImage}>
        &#10094;
      </button> */}

      <div className="flex w-full h-full transition-transform duration-[800ms] ease-[cubic-bezier(0.4,0,0.2,1)]">
        <img
          src={images[currentIndex]}
          alt={`Slide ${currentIndex + 1}`}
          className="w-screen h-full object-cover shrink-0 animate-[zoomEffect_10s_infinite_alternate]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a4d] to-[#0f172ae6] z-10"></div> {/* Overlay */}
      </div>

      <div className="absolute bottom-[15%] left-[5%] max-w-[800px] text-white z-20 text-left">
        {/* Dynamically change the quote based on the image */}
        <p className="text-[2rem] md:text-[3.5rem] font-extrabold leading-tight m-0 drop-shadow-md opacity-0 translate-y-[30px] animate-[fadeUp_1s_cubic-bezier(0.4,0,0.2,1)_forwards]" key={currentIndex}>
          {/* Use 'dangerouslySetInnerHTML' to render HTML tags inside quotes */}
          <span dangerouslySetInnerHTML={{ __html: quotes[currentIndex] }} />
        </p>
      </div>

      {/* <button className="absolute top-1/2 -translate-y-1/2 right-[15px] md:right-[30px] bg-white/10 backdrop-blur-sm border border-white/20 text-white w-[40px] h-[40px] md:w-[60px] md:h-[60px] rounded-full text-2xl cursor-pointer z-30 flex items-center justify-center transition-all duration-300 hover:bg-white hover:text-slate-900 hover:scale-110" onClick={nextImage}>
        &#10095; 
      </button> */}
    </div>
  );
};

export default ImageSlider;

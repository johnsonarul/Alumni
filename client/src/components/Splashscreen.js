import React, { useEffect } from 'react';


const SplashScreen = ({ onComplete }) => {
  useEffect(() => {
    // Check if the splash screen has already been shown
    const splashShown = localStorage.getItem('splashShown');

    if (!splashShown) {
      // If not shown before, show the splash screen
      const timer = setTimeout(() => {
        onComplete(); // Notify parent to hide the splash screen
        localStorage.setItem('splashShown', 'true'); // Set flag in localStorage to prevent showing again
      }, 3000);

      return () => clearTimeout(timer); // Cleanup the timer
    } else {
      // If the splash screen has already been shown, immediately hide it
      onComplete();
    }
  }, [onComplete]);

  return (
    <div
      className="fixed top-0 left-0 w-screen h-screen flex flex-col items-center justify-center z-[2000] animate-fadeOut bg-cover bg-center"
      style={{ backgroundImage: `url(${require('../assets/alumni.jpg')})` }}
    >
      <div>
        <img src={process.env.PUBLIC_URL + "/college_logo.jpg"} alt="Logo" className="w-[150px] h-[150px] animate-bounce mix-blend-multiply" />
      </div>
      <h1 className="mt-5 text-2xl text-[rgb(7,57,75)] font-sans animate-fadeIn">Welcome to Arul Anandar College</h1>
    </div>
  );
};

export default SplashScreen;

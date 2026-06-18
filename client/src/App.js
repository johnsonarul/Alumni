import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ImageSlider from "./components/ImageSlider";
import Navbar from "./components/Navbar";
import About from "./components/About";
import SplashScreen from "./components/Splashscreen";
import HomeGallery from "./components/HomeGallery";
import Footer from "./components/Footer";
import VideoPopup from "./components/VideoPopup";
import Chapter from "./components/Chapter";

import Members from "./components/Members";
import Activities from "./components/Activities";
import Rules from "./components/Rules";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard"; // Import the Dashboard
import ProtectedRoute from "./components/ProtectedRoute"; // Import ProtectedRoute
import AdminPage from "./components/AdminPage";
import Gallery from "./components/Gallery";
import Jobs from "./components/Jobs";
import JobDetails from "./components/JobDetails";


import Errorpage from "./components/Errorpage";
import ForgotPassword from "./components/ForgotPassword";

import NewsTicker from "./components/NewsTicker";
import ChapterContent from "./components/ChapterContent";
import ChapterDetails from "./components/ChapterDetails";
import ScrollToTop from "./components/ScrollToTop";

function App() {
  const [showSplash, setShowSplash] = useState(false); // Default to false
  const [showScrollButton, setShowScrollButton] = useState(false);

  // Check if the splash screen has been shown before
  useEffect(() => {
    // If the splash screen has been shown before, do not show it again
    const splashShown = localStorage.getItem("splashShown");

    if (!splashShown) {
      // If not shown, show the splash screen and set the flag in localStorage
      setShowSplash(true);
      localStorage.setItem("splashShown", "true"); // Set flag to prevent showing again
    }
  }, []);

  // Hide the splash screen after a set time or when it's complete
  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  // Scroll-to-top functionality
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Show/Hide scroll button based on window scroll position
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollButton(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const Home = () => (
    <>
      <Navbar />
      <div className="pt-[70px]">
        <NewsTicker />
      </div>
      <ImageSlider />
      <About standalone={false} />
      <HomeGallery />
      <VideoPopup />
      <Chapter />

      <Footer />
    </>
  );

  return (
    <div className="App" >
      {showSplash ? (
        <SplashScreen onComplete={handleSplashComplete} />
      ) : (
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }} basename="/alumni">
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute role="user">
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/AdminPage"
              element={
                <ProtectedRoute role="admin">
                  <AdminPage />
                </ProtectedRoute>
              }
            />

            {/* Non-Protected Routes */}
            <Route path="/about" element={<About />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/members" element={<Members />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/rules" element={<Rules />} />
            <Route path="/activities" element={<Activities />} />
            <Route path="/Gallerycontent" element={<Gallery />} />
            <Route path="/ChapterContent" element={<ChapterContent />} />
            <Route path="/chapter/:id" element={<ChapterDetails />} />

            <Route path="*" element={<Errorpage />} />
          </Routes>

          {/* Scroll to Top Button */}
          {showScrollButton && (
            <button
              className="fixed bottom-5 right-5 w-[50px] h-[50px] bg-gray-800 text-white border-none rounded-full text-2xl flex items-center justify-center cursor-pointer shadow-lg z-[1000] opacity-70 transition-all duration-300 hover:opacity-100 hover:scale-110"
              onClick={handleScrollToTop}
              title="Scroll to Top"
            >
              &#8679;
            </button>
          )}
        </BrowserRouter>
      )
      }
    </div >
  );
}

export default App;

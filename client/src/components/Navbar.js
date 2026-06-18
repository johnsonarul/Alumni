// Triggers recompile
import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MdOutlineMenu, MdClose } from "react-icons/md";
import rightLogo from "../assets/aacaalogo.png";

const Navbar = ({ isAdminPanel, hideAuthButtons, hideAdminLink, isLoggedIn: propIsLoggedIn, onLogout: propOnLogout, isStatic, disableAdminUI }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isLoggedIn = propIsLoggedIn !== undefined ? propIsLoggedIn : !!sessionStorage.getItem("userEmail");
  const isAdminSession = !disableAdminUI && sessionStorage.getItem("isLoggedIn") === "true";

  const handleLogout = async () => {
    if (propOnLogout) {
      propOnLogout();
    } else {
      if (window.confirm("Logout?")) {
        const userEmail = sessionStorage.getItem("userEmail");
        if (userEmail) {
          try {
            await axios.post(`${API_URL}/api/auth/logout`, { email: userEmail });
          } catch (err) {
            console.error("Logout error tracking:", err);
          }
        }
        sessionStorage.removeItem("userEmail");
        sessionStorage.removeItem("token");
        navigate("/");
      }
    }
  };

  useEffect(() => {
    const handleScroll = () => { // Scroll event
      setIsSticky(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [menuOpen]);

  // Polling to check if user account still exists
  useEffect(() => {
    const checkUserStatus = async () => {
      const userEmail = sessionStorage.getItem("userEmail");
      const isAdmin = sessionStorage.getItem("isLoggedIn") === "true";

      if (!userEmail || isAdmin) return;

      try {
        await axios.get(`${API_URL}/api/auth/profile/${userEmail}`);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          sessionStorage.removeItem("userEmail");
          sessionStorage.removeItem("token");
          alert("Your account has been removed. Logging out.");
          navigate("/");
          window.location.reload();
        }
      }
    };

    const interval = setInterval(checkUserStatus, 5000);
    return () => clearInterval(interval);
  }, [navigate]);

  return (
    <nav className={`fixed top-0 left-0 w-full h-[70px] z-[1000] transition-all duration-300 flex items-center 
      ${isSticky && !isStatic ? "bg-white shadow-md" : "bg-white"} 
      ${isStatic ? "absolute" : ""}`}
    >
      {/* Mobile Menu Dropdown — outside the grid so it doesn't affect column layout */}
      <div className={`fixed top-[70px] left-0 right-0 bottom-0 bg-white/95 backdrop-blur-sm shadow-xl z-[4900] flex flex-col items-center gap-6 py-8 transition-all duration-300 md:hidden overflow-y-auto
        ${menuOpen ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-5 pointer-events-none"}`}
      >
        <Link to="/" className={`text-[1.1rem] font-bold transition-colors ${location.pathname === '/' ? 'text-indigo-700' : 'text-slate-800 hover:text-indigo-600'}`}>Home</Link>
        <Link to="/about" className={`text-[1.1rem] font-bold transition-colors ${location.pathname === '/about' ? 'text-indigo-700' : 'text-slate-800 hover:text-indigo-600'}`}>About</Link>
        <Link to="/activities" className={`text-[1.1rem] font-bold transition-colors ${location.pathname === '/activities' ? 'text-indigo-700' : 'text-slate-800 hover:text-indigo-600'}`}>Activities</Link>
        <Link to="/rules" className={`text-[1.1rem] font-bold transition-colors ${location.pathname === '/rules' ? 'text-indigo-700' : 'text-slate-800 hover:text-indigo-600'}`}>Rules</Link>
        <Link to="/members" className={`text-[1.1rem] font-bold transition-colors ${location.pathname === '/members' ? 'text-indigo-700' : 'text-slate-800 hover:text-indigo-600'}`}>Members</Link>
        <Link to="/jobs" className={`text-[1.1rem] font-bold transition-colors ${location.pathname === '/jobs' ? 'text-indigo-700' : 'text-slate-800 hover:text-indigo-600'}`}>Jobs</Link>
        {!isAdminPanel && !isAdminSession && (
          <>
            {!hideAuthButtons && (
              <div className="flex flex-col w-full gap-4 px-12 mt-4">
                {isLoggedIn ? (
                  <>
                    <Link to="/dashboard" className="btn w-full py-3 text-sm font-bold rounded-xl bg-slate-100 text-slate-900 hover:bg-slate-200 transition-all text-center">Profile Dashboard</Link>
                    <button className="btn w-full py-3 text-sm font-bold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg transition-all" onClick={handleLogout}>Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="btn w-full py-3 text-sm font-bold rounded-xl bg-transparent border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white transition-all text-center">Login</Link>
                    <Link to="/signup" className="btn w-full py-3 text-sm font-bold rounded-xl bg-transparent border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white transition-all text-center">Join Community</Link>
                  </>
                )}
              </div>
            )}
          </>
        )}
        {isAdminSession && (
          <div className="flex flex-col w-full gap-4 px-12 mt-4">
            <Link to="/AdminPage" className="btn w-full py-3 text-sm font-bold rounded-xl bg-amber-100 text-amber-800 hover:bg-amber-200 transition-all text-center">Admin Dashboard</Link>
            <button className="btn w-full py-3 text-sm font-bold rounded-xl bg-red-50 text-red-600 hover:bg-red-100 shadow-sm transition-all" onClick={() => {
              if (window.confirm("Logout from Admin Panel?")) {
                sessionStorage.removeItem("isLoggedIn");
                navigate("/");
              }
            }}>Admin Sign Out</button>
          </div>
        )}
      </div>

      {/* 3-column grid: exactly 3 children — left logo | center nav | right logo+hamburger */}
      <div className="w-full h-full grid grid-cols-[auto_1fr_auto] items-center px-2 md:px-4">

        {/* CHILD 1 — LEFT: College Logo */}
        <Link to="/" className={`flex items-center gap-2 md:gap-3 no-underline flex-shrink-0 pl-3 md:pl-6 ${menuOpen ? 'invisible' : ''}`}>
          <img src={process.env.PUBLIC_URL + "/college_logo.jpg"} alt="AAC Logo" className="h-10 md:h-12 w-auto mix-blend-multiply flex-shrink-0" />
          <div className="flex flex-col">
            <h2 className="text-sm md:text-xl font-bold text-indigo-800 leading-tight m-0 whitespace-nowrap">Arul Anandar College</h2>
            <p className="text-[10px] md:text-xs font-medium text-slate-500 uppercase tracking-widest m-0 whitespace-nowrap">An AUTONOMOUS Institution</p>
          </div>
        </Link>

        {/* CHILD 2 — CENTER: Desktop Nav Links */}
        <div className="hidden md:flex flex-row items-center justify-center gap-8 lg:gap-12">
          <Link to="/" className={`text-base font-bold transition-colors ${location.pathname === '/' ? 'text-indigo-700' : 'text-slate-700 hover:text-indigo-600'}`}>Home</Link>
          <Link to="/about" className={`text-base font-bold transition-colors ${location.pathname === '/about' ? 'text-indigo-700' : 'text-slate-700 hover:text-indigo-600'}`}>About</Link>
          <Link to="/activities" className={`text-base font-bold transition-colors ${location.pathname === '/activities' ? 'text-indigo-700' : 'text-slate-700 hover:text-indigo-600'}`}>Activities</Link>
          <Link to="/rules" className={`text-base font-bold transition-colors ${location.pathname === '/rules' ? 'text-indigo-700' : 'text-slate-700 hover:text-indigo-600'}`}>Rules</Link>
          <Link to="/members" className={`text-base font-bold transition-colors ${location.pathname === '/members' ? 'text-indigo-700' : 'text-slate-700 hover:text-indigo-600'}`}>Members</Link>
          <Link to="/jobs" className={`text-base font-bold transition-colors ${location.pathname === '/jobs' ? 'text-indigo-700' : 'text-slate-700 hover:text-indigo-600'}`}>Jobs</Link>
          {!isAdminPanel && !isAdminSession && (
            <>
              {!hideAuthButtons && (
                <div className="flex items-center gap-3">
                  {isLoggedIn ? (
                    <>
                      <Link to="/dashboard" className="btn px-5 py-2 text-sm font-bold rounded-full bg-transparent border-2 border-black text-black hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all text-center">Profile</Link>
                      <button className="btn px-5 py-2 text-sm font-bold rounded-full bg-white text-black border-2 border-black hover:bg-indigo-600 hover:text-white hover:border-indigo-600 shadow-sm hover:shadow-md transition-all" onClick={handleLogout}>Sign Out</button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="btn px-5 py-2 text-sm font-bold rounded-full bg-transparent border-2 border-black text-black hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all text-center">Login</Link>
                      <Link to="/signup" className="btn px-5 py-2 text-sm font-bold rounded-full bg-transparent border-2 border-black text-black hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all text-center">Join</Link>
                    </>
                  )}
                </div>
              )}
            </>
          )}
          {isAdminSession && (
            <div className="flex items-center gap-3">
              <Link to="/AdminPage" className="btn px-5 py-2 text-sm font-bold rounded-full bg-transparent border-2 border-black text-black hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all text-center">Admin Profile</Link>
              <button className="btn px-5 py-2 text-sm font-bold rounded-full bg-white text-black border-2 border-black hover:bg-indigo-600 hover:text-white hover:border-indigo-600 shadow-sm hover:shadow-md transition-all" onClick={() => {
                if (window.confirm("Logout from Admin Panel?")) {
                  sessionStorage.removeItem("isLoggedIn");
                  navigate("/");
                }
              }}>Sign Out</button>
            </div>
          )}
        </div>

        {/* CHILD 3 — RIGHT: Alumni Logo + Mobile Hamburger */}
        <div className="flex items-center justify-end gap-2 flex-shrink-0 pr-3 md:pr-6">
          <img src={rightLogo} alt="AAC Alumni" className="hidden md:block h-[60px] w-auto mix-blend-multiply flex-shrink-0" />
          <button className="text-2xl text-slate-800 md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <MdClose /> : <MdOutlineMenu />}
          </button>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;

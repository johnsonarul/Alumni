import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/AAC3.png';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-100 pt-20 pb-10 mt-40 font-sans relative before:absolute before:top-0 before:left-0 before:w-full before:h-1 before:bg-gradient-to-r before:from-sky-400 before:to-indigo-400">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 max-w-[1200px] mx-auto px-8">
        {/* Left Section */}
        <div className="flex flex-col">
          <img
            src={logo} // Use imported logo
            alt="Arul Anandar College"
            className="max-w-[280px] mb-6 opacity-95 mix-blend-lighten"
            loading="lazy"
          />
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">Karumathur - 625514</p>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">Madurai District</p>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">Tamil Nadu, INDIA</p>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">principal@aactni.edu.in</p>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">arulanandarcollege@gmail.com</p>
          <iframe
            title="college-location"
            src="https://maps.google.com/maps?q=Arul+Anandar+College+Karumathur&t=&z=14&ie=UTF8&iwloc=&output=embed"
            className="w-full h-[200px] rounded-xl mt-6 border border-white/10 opacity-90 transition-opacity duration-300 hover:opacity-100 hover:border-sky-400"
          ></iframe>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col">
          <h3 className="text-white text-xl mb-6 font-bold inline-block tracking-wide">Quick Links</h3>
          <ul className="list-none p-0 m-0">
            <li className="mb-4"><Link to={"https://mkuniversity.ac.in/new/"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">MKU</Link></li>
            <li className="mb-4"><Link to={"https://www.ugc.gov.in/"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">UGC</Link></li>
            <li className="mb-4"><Link to={"http://www.naac.gov.in/index.php/en/"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">NAAC</Link></li>
            <li className="mb-4"><Link to={"https://swayam.gov.in/"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Swayam</Link></li>
            <li className="mb-4"><Link to={"https://nptel.ac.in/"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">NPTEL</Link></li>
            <li className="mb-4"><Link to={"https://www.nationallibrary.gov.in/"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">National Library</Link></li>
            <li className="mb-4"><Link to={"https://scholarships.gov.in/"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">National Scholarship Portal</Link></li>
            <li className="mb-4"><Link to={"https://www.aactni.edu.in/aac_equilance.php"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Equivalence of Degrees</Link></li>
          </ul>
        </div>

        {/* Our Campus */}
        <div className="flex flex-col">
          <h3 className="text-white text-xl mb-6 font-bold inline-block tracking-wide">Our Campus</h3>
          <ul className="list-none p-0 m-0">
            <li className="mb-4"><Link to={"https://www.aactni.edu.in/departments/departments.php"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Department</Link></li>
            <li className="mb-4"><Link to={"https://www.aactni.edu.in/sports/sphome.php"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Sports & Games</Link></li>
            <li className="mb-4"><Link to={"https://www.aactni.edu.in/lib/libhome.php"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Library</Link></li>
            <li className="mb-4"><Link to={"https://www.aactni.edu.in/epartV.php"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Part-V</Link></li>
            <li className="mb-4"><Link to={"https://www.aactni.edu.in/eextend.php"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Extension</Link></li>
            <li className="mb-4"><Link to={"https://www.aactni.edu.in/hostel/hompage.php"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Hostel</Link></li>
            <li className="mb-4"><Link to={"https://www.aactni.edu.in/ealumnicnt.php"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Alumni</Link></li>
            <li className="mb-4"><Link to={"https://www.aactni.edu.in/facilities.php"} className="no-underline text-slate-400 transition-all duration-200 text-base inline-block hover:text-sky-400 hover:translate-x-1">Infrastructures</Link></li>
          </ul>
        </div>

        {/* Contact Us */}
        <div className="flex flex-col">
          <h3 className="text-white text-xl mb-6 font-bold inline-block tracking-wide">Contact Us</h3>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">OFFICE: 78457 41893 / 78452 15901</p>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">PRINCIPAL: 94436 98960</p>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">CONTROLLER OF EXAMINATIONS: 9442363332</p>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">FOR ADMISSION ENQUIRY:</p>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">9384190524</p>
          <p className="text-slate-400 mb-3 text-[0.95rem] leading-relaxed">9442128397</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
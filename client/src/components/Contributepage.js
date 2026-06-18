import React, { useState } from 'react';
import Navbar from './Navbar';

import { FaHandHoldingHeart, FaUniversity, FaGraduationCap, FaCoins } from 'react-icons/fa';

const Contributepage = () => {
  const [showContactDetails, setShowContactDetails] = useState(false);
  const [showScholarshipDetails, setShowScholarshipDetails] = useState(false);
  const [showPaymentPortal, setShowPaymentPortal] = useState(false);
  const [contributions, setContributions] = useState([]);

  const handleSelectChange = (event) => {
    const selectedValue = event.target.value;
    setShowContactDetails(selectedValue === "2");
    setShowScholarshipDetails(selectedValue === "4");
    setShowPaymentPortal(selectedValue === "3");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const newContribution = {
      name: event.target[0].value,
      department: event.target[1].value,
      year: event.target[2].value,
      type: event.target[3].value
    };

    setContributions([...contributions, newContribution]);
    const storedContributions = JSON.parse(localStorage.getItem("contributions")) || [];
    localStorage.setItem("contributions", JSON.stringify([...storedContributions, newContribution]));
    alert("Contribution submitted successfully!");
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-20 fade-in font-sans">
      <Navbar />

      <div className="flex flex-col lg:flex-row gap-16 py-12 container mx-auto px-6 items-start">

        {/* Left Side: Info */}
        <div className="flex-1 pt-4">
          <h1 className="text-4xl lg:text-5xl font-extrabold text-[#0f172a] mb-4 leading-tight">Make a Difference</h1>
          <p className="text-lg text-slate-500 mb-12 leading-relaxed">Your contributions help shape the future of our institution and support the next generation of students.</p>

          <div className="flex flex-col gap-8">
            <div className="flex gap-6 items-start">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 bg-sky-100 text-sky-600"><FaUniversity /></div>
              <div>
                <h3 className="m-0 mb-2 text-xl font-bold text-slate-800">Asset Contribution</h3>
                <p className="m-0 text-slate-500 text-base leading-relaxed">Donate equipment, books, or infrastructure to upgrade campus facilities.</p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 bg-amber-100 text-amber-600"><FaCoins /></div>
              <div>
                <h3 className="m-0 mb-2 text-xl font-bold text-slate-800">Financial Support</h3>
                <p className="m-0 text-slate-500 text-base leading-relaxed">Direct monetary funds to support ongoing college projects and events.</p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 bg-green-100 text-green-600"><FaGraduationCap /></div>
              <div>
                <h3 className="m-0 mb-2 text-xl font-bold text-slate-800">Scholarships</h3>
                <p className="m-0 text-slate-500 text-base leading-relaxed">Sponsor a student's education and help them achieve their dreams.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="flex-[0.8] w-full">
          <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-slate-100">
            <div className="text-center mb-10">
              <FaHandHoldingHeart className="text-5xl text-blue-600 mb-4 mx-auto block" />
              <h2 className="m-0 text-2xl font-bold text-slate-900">Contribution Form</h2>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div>
                <label className="block mb-2 font-semibold text-slate-700 text-sm tracking-wide uppercase">Full Name</label>
                <input type="text" className="w-full p-3.5 rounded-lg border border-slate-200 text-base bg-slate-50 transition-colors focus:outline-none focus:border-blue-500 focus:bg-white" placeholder="Full Name" required />
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label className="block mb-2 font-semibold text-slate-700 text-sm tracking-wide uppercase">Department</label>
                  <input type="text" className="w-full p-3.5 rounded-lg border border-slate-200 text-base bg-slate-50 transition-colors focus:outline-none focus:border-blue-500 focus:bg-white" placeholder="Department" required />
                </div>
                <div className="flex-1">
                  <label className="block mb-2 font-semibold text-slate-700 text-sm tracking-wide uppercase">Batch Year</label>
                  <input type="number" className="w-full p-3.5 rounded-lg border border-slate-200 text-base bg-slate-50 transition-colors focus:outline-none focus:border-blue-500 focus:bg-white" placeholder="Batch Year" required />
                </div>
              </div>

              <div>
                <label className="block mb-2 font-semibold text-slate-700 text-sm tracking-wide uppercase">Contribution Type</label>
                <select className="w-full p-3.5 rounded-lg border border-slate-200 text-base bg-slate-50 transition-colors focus:outline-none focus:border-blue-500 focus:bg-white" onChange={handleSelectChange} required>
                  <option value="1">Select Type...</option>
                  <option value="2">Asset (Equipment/Infra)</option>
                  <option value="3">Financial Donation</option>
                  <option value="4">Scholarship Fund</option>
                </select>
              </div>

              {/* Dynamic Sections */}
              {showContactDetails && (
                <div className="p-6 rounded-xl mt-2 text-sm bg-blue-50 border border-blue-100 text-blue-800">
                  <h4 className="flex items-center gap-2 m-0 mb-2 font-bold text-base"><FaUniversity /> Asset Support</h4>
                  <p className="m-0 mb-2">Please contact our administrative office to coordinate asset delivery.</p>
                  <ul className="pl-5 m-0">
                    <li><strong>Email:</strong> admin@college.edu</li>
                    <li><strong>Phone:</strong> +91 98765 43210</li>
                  </ul>
                </div>
              )}

              {showScholarshipDetails && (
                <div className="p-6 rounded-xl mt-2 text-sm bg-green-50 border border-green-100 text-green-800">
                  <h4 className="flex items-center gap-2 m-0 mb-2 font-bold text-base"><FaGraduationCap /> Scholarship Program</h4>
                  <p className="m-0 mb-2">Our team will guide you through the student selection process.</p>
                  <ul className="pl-5 m-0">
                    <li><strong>Email:</strong> scholarship@college.edu</li>
                  </ul>
                </div>
              )}

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-lg transition-all shadow-md active:scale-95">Process Contribution</button>
            </form>
          </div>
        </div>

      </div>

      {/* Payment Modal */}
      {showPaymentPortal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white p-10 rounded-2xl text-center max-w-[400px] w-[90%] shadow-2xl">
            <h3 className="text-xl font-bold text-slate-800 mb-2">Secure Payment Gateway</h3>
            <p className="text-slate-500 mb-6">You are being redirected to the secure payment portal...</p>
            <div className="h-[150px] bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 font-medium mb-6">
              [ Mock Payment Interface ]
            </div>
            <button className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-300 transition-colors" onClick={() => setShowPaymentPortal(false)}>Abort Transaction</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contributepage;

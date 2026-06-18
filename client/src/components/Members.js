import React, { useState, useEffect } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { defaultMembers } from "../data/membersData";

const Members = () => {
  const [members, setMembers] = useState([]);
  useEffect(() => {
    const loadMembers = () => {
      const storedMembers = localStorage.getItem("aacaa_members");
      if (storedMembers) {
        setMembers(JSON.parse(storedMembers));
      } else {
        setMembers(defaultMembers);
      }
    };
    loadMembers();
  }, []);



  return (
    <>
      <Navbar />
      <div className="text-center font-sans tracking-wide">
        <h1 className="text-3xl mt-24 mb-16 uppercase text-gray-800 font-bold">
          AACAA-<span className="text-[rgb(6,98,104)]">MEMBERS</span>
        </h1>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8 justify-center p-4 md:p-8 max-w-[1400px] mx-auto">
          {members.map((m, index) => (
            <div
              className="bg-slate-50 w-full max-w-[200px] h-[250px] flex flex-col items-center justify-center rounded-[20px] shadow-[0_3px_8px_rgba(80,224,237,0.24)] relative mx-auto transition-transform hover:-translate-y-1"
              key={m.id || index}
            >
              <img
                src={
                  typeof m.image === 'string'
                    ? (m.image.startsWith('http') || m.image.startsWith('data:') || m.image.includes('/static/media'))
                      ? m.image
                      : m.image.startsWith('uploads/')
                        ? `${require("../config").API_URL}/${m.image}`
                        : `${require("../config").API_URL}/uploads/${m.image}`
                    : m.image
                }
                alt={m.name}
                loading="lazy"
                className="w-full h-[170px] rounded-[10px] object-cover"
                onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/150?text=No+Image"; }}
              />
              <div className="mt-2 text-center">
                <h5 className="font-bold text-gray-800 text-sm m-0 px-2">{m.name}</h5>
                <h6 className="text-xs text-gray-500 m-0 mt-1">{m.position}</h6>
              </div>

            </div>
          ))}
        </div>

        <Footer />
      </div>
    </>
  );
};

export default Members;

import React, { useState, useEffect } from "react";
import axios from "axios";
import aboutimgJPG from "../assets/e11.jpg";
import Navbar from "./Navbar";
import { API_URL } from "../config";

const defaultContent = `The Arul Anandar College Alumni Association (AACAA) has its establishment since 1987 when the college became an autonomous institution. The association plays an instrumental role in bridging the alumni with the institution through the coordinated efforts of its executive committee members. The objective of this association is to network with the alumni across the globe and to instigate in them, the sense of commitment, spirit of oneness, effective participation and contribution for the growth of the college. The strenuous and persistent efforts of AACAA in recent times have increased the nexuses of the alumni with the college to a greater extent. AACAA provides opportunities for the alumni to associate themselves with the alumni of other Jesuit institutions through Jesuit Alumni Association of Tamil Nadu (JAAT), Jesuit Alumni Association of India (JAAI) and World Union of Jesuit Alumni (WUJA). The General Body meeting is convened every year on 2nd October which reunites the alumni from various places to share their nostalgic memories. The significant amendments and the election of office bearers also take place during the meeting. The alumni associate themselves with the college at various capacities and have made extensive contributions to the student community through knowledge sharing and scholarships. They have also rendered support for the amenities of the college such as Health Center, Student Service Center and many other student support endeavours for the rural village development of this area along with the Arul Anandar College Extension Services. Presently, AACAA has seven chapters across the State and has also planned to inaugurate chapters at both national and international levels in the coming years to augment the bonding with the alumni across the world. The alumni of our college are volunteering several initiatives to promote the academic excellence, training and employment opportunities of the students. The selfless service and contributions of the alumni are escalating at recent times and as the Director of AACAA, I invite you all to become an embodiment of this association and become the ambassadors of Jesuit values.`;

const About = ({ standalone = true }) => {
  const [siteContent, setSiteContent] = useState({
    aboutText: defaultContent,
    aboutImage: "",
    directorName: "Rev. Dr. A. Antonysamy, SJ",
    directorTitle: "Director, AACAA"
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/site-content`);
        if (response.data) {
          setSiteContent({
            aboutText: response.data.aboutText || defaultContent,
            aboutImage: response.data.aboutImage || "",
            directorName: response.data.directorName || "Rev. Dr. A. Antonysamy, SJ",
            directorTitle: response.data.directorTitle || "Director, AACAA"
          });
        }
      } catch (error) {
        console.error("Error fetching about content:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  const displayImage = siteContent.aboutImage
    ? `${API_URL}/api/image/${siteContent.aboutImage}`
    : aboutimgJPG;

  return (
    <>
      {standalone && <Navbar />}
      <div className={`w-full ${standalone ? 'pt-[120px]' : 'pt-0'} pb-20 px-5 bg-slate-50 font-sans flex justify-center`}>
        <div className="max-w-[1200px] bg-white rounded-[20px] p-8 lg:p-16 shadow-xl relative overflow-hidden before:absolute before:top-0 before:left-0 before:w-[6px] before:h-full before:bg-gradient-to-b before:from-slate-900 before:to-sky-400">
          <div className="flex justify-between items-center mb-10 pb-5 border-b-2 border-slate-200">
            <h1 className="text-left text-3xl lg:text-[2.5rem] font-extrabold text-slate-900 tracking-tighter m-0">ABOUT ACCAA</h1>
          </div>

          <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-center justify-between">
            <div className="flex-1">
              {loading ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-4 bg-slate-100 rounded w-full"></div>
                  <div className="h-4 bg-slate-100 rounded w-full"></div>
                  <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                </div>
              ) : (
                <p className="text-base lg:text-lg leading-loose text-slate-600 text-justify m-0 whitespace-pre-line">
                  {siteContent.aboutText}
                </p>
              )}
            </div>

            <div className="flex-[0_0_auto] lg:flex-[0_0_400px] flex flex-col items-center text-center w-full lg:w-auto">
              <img
                src={displayImage}
                alt="Director"
                loading="lazy"
                className="w-[300px] h-[300px] object-cover rounded-full mb-5 border-4 border-white shadow-xl transition-transform duration-300 hover:scale-105"
                onError={(e) => { e.target.onerror = null; e.target.src = aboutimgJPG; }}
              />
              <h5 className="text-lg font-bold text-slate-900 leading-normal m-0 whitespace-pre-line">
                {siteContent.directorName || "Rev. Dr. A. Antonysamy, SJ"} <br />
                <span className="text-base text-slate-600 font-medium">{siteContent.directorTitle || "Director, AACAA"}</span>
              </h5>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default About;

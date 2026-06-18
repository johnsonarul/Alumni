import React, { useState, useRef } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { FaTimes, FaBuilding, FaMapMarkerAlt, FaEnvelopeOpenText, FaPenAlt, FaPaperclip, FaPaperPlane, FaUsers } from "react-icons/fa";

import "aos/dist/aos.css";

const indianStates = [
  "Tamil Nadu", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry", "Other"
];

const districtsByState = {
  "Andhra Pradesh": ["Anantapur", "Chittoor", "East Godavari", "Guntur", "Krishna", "Kurnool", "Nellore", "Prakasam", "Srikakulam", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa"],
  "Arunachal Pradesh": ["Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Kamle", "Kra Daadi", "Kurung Kumey", "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley", "Lower Siang", "Lower Subansiri", "Namsai", "Pakke Kessang", "Papum Pare", "Shi Yomi", "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang"],
  "Assam": ["Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo", "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh", "Dima Hasao", "Goalpara", "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup", "Kamrup Metropolitan", "Karbi Anglong", "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon", "Nagaon", "Nalbari", "Sivasagar", "Sonitpur", "South Salmara-Mankachar", "Tinsukia", "Udalguri", "West Karbi Anglong"],
  "Bihar": ["Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar", "Darbhanga", "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali", "West Champaran"],
  "Chhattisgarh": ["Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur", "Dantewada", "Dhamtari", "Durg", "Gariaband", "Gaurela-Pendra-Marwahi", "Janjgir-Champa", "Jashpur", "Kabirdham", "Kanker", "Kondagaon", "Korba", "Koriya", "Mahasamund", "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sukma", "Surajpur", "Surguja"],
  "Goa": ["North Goa", "South Goa"],
  "Gujarat": ["Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar", "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar", "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"],
  "Haryana": ["Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Nuh", "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Yamunanagar"],
  "Himachal Pradesh": ["Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul and Spiti", "Mandi", "Shimla", "Sirmaur", "Solan", "Una"],
  "Jharkhand": ["Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahibganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"],
  "Karnataka": ["Bagalkot", "Bangalore Rural", "Bangalore Urban", "Belgaum", "Bellary", "Bidar", "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Gulbarga", "Hassan", "Haveri", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysore", "Raichur", "Ramanagara", "Shimoga", "Tumkur", "Udupi", "Uttara Kannada", "Vijayapura", "Yadgir"],
  "Kerala": ["Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"],
  "Madhya Pradesh": ["Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind", "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Hoshangabad", "Indore", "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Mandla", "Mandsaur", "Morena", "Narsinghpur", "Neemuch", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni", "Shahdol", "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha", "Niwari"],
  "Maharashtra": ["Ahmednagar", "Akola", "Amravati", "Aurangabad", "Beed", "Bhandara", "Buldhana", "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik", "Osmanabad", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"],
  "Manipur": ["Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam", "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"],
  "Meghalaya": ["East Garo Hills", "East Jaintia Hills", "East Khasi Hills", "North Garo Hills", "Ri Bhoi", "South Garo Hills", "South West Garo Hills", "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"],
  "Mizoram": ["Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai", "Lunglei", "Mamit", "Saiha", "Saitual", "Serchhip"],
  "Nagaland": ["Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon", "Peren", "Phek", "Tuensang", "Wokha", "Zunheboto"],
  "Odisha": ["Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Kendujhar", "Khordha", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh"],
  "Punjab": ["Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka", "Ferozepur", "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana", "Mansa", "Moga", "Muktsar", "Pathankot", "Patiala", "Rupnagar", "Sahibzada Ajit Singh Nagar", "Sangrur", "Shahid Bhagat Singh Nagar", "Sri Muktsar Sahib", "Tarn Taran"],
  "Rajasthan": ["Ajmer", "Alwar", "Banswara", "Baran", "Barmer", "Bharatpur", "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Dholpur", "Dungarpur", "Hanumangarh", "Jaipur", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Karauli", "Kota", "Nagaur", "Pali", "Pratapgarh", "Rajsamand", "Sawai Madhopur", "Sikar", "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur"],
  "Sikkim": ["East Sikkim", "North Sikkim", "South Sikkim", "West Sikkim"],
  "Tamil Nadu": [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore",
    "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram",
    "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
    "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
    "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi",
    "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
    "Tirupattur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur",
    "Vellore", "Viluppuram", "Virudhunagar"
  ],
  "Telangana": ["Adilabad", "Bhadradri Kothagudem", "Hyderabad", "Jagtial", "Jangaon", "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam", "Kumuram Bheem", "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak", "Medchal", "Nagarkurnool", "Nalgonda", "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Rangareddy", "Sangareddy", "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal (Rural)", "Warangal (Urban)", "Yadadri Bhuvanagiri"],
  "Tripura": ["Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura", "Unakoti", "West Tripura"],
  "Uttar Pradesh": ["Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya", "Azamgarh", "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki", "Bareilly", "Basti", "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli", "Chitrakoot", "Deoria", "Etah", "Etawah", "Farrukhabad", "Fatehpur", "Firozabad", "Gautam Buddha Nagar", "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur", "Hapur", "Hardoi", "Hathras", "Jalaun", "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat", "Kanpur Nagar", "Kasganj", "Kaushambi", "Kheri", "Kushinagar", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri", "Mathura", "Mau", "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh", "Prayagraj", "Raebareli", "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar", "Shahjahanpur", "Shamli", "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra", "Sultanpur", "Unnao", "Varanasi"],
  "Uttarakhand": ["Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar", "Nainital", "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal", "Udham Singh Nagar", "Uttarkashi"],
  "West Bengal": ["Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"],
  "Andaman and Nicobar Islands": ["Nicobar", "North and Middle Andaman", "South Andaman"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli", "Daman", "Diu"],
  "Delhi": ["Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi", "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi", "West Delhi"],
  "Jammu and Kashmir": ["Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri", "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur"],
  "Ladakh": ["Kargil", "Leh"],
  "Lakshadweep": ["Lakshadweep"],
  "Puducherry": ["Karaikal", "Mahe", "Puducherry", "Yanam"],
  "Other": ["Other"]
};

const MessageSend = ({ onClose, onMessageSent, isInline }) => {
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [availableDistricts, setAvailableDistricts] = useState([]);

  const [reason, setReason] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [file, setFile] = useState(null); // Document attachment
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  React.useEffect(() => {
    if (selectedState) {
      const districts = districtsByState[selectedState] || [];
      const uniqueDistricts = districts.includes("Other") ? districts : [...districts, "Other"];
      setAvailableDistricts(uniqueDistricts);
      setSelectedDistrict("");
    } else {
      setAvailableDistricts([]);
    }
  }, [selectedState]);

  // Removed unused filters logic

  const handleSendMessage = async () => {
    if (!reason.trim() || !messageContent.trim()) {
      alert("Please provide a reason and message content.");
      return;
    }

    setLoading(true);

    const targetGroup = selectedDepartment || "All";

    const formData = new FormData();
    formData.append("sender", "Admin");
    formData.append("recipientEmail", targetGroup);
    if (selectedState) formData.append("state", selectedState);
    if (selectedDistrict) formData.append("district", selectedDistrict);
    formData.append("subject", reason);
    formData.append("content", messageContent);
    if (file) {
      formData.append("attachment", file);
    }

    try {
      // 1. Save to Database (for Dashboard notification) and trigger Backend Email
      await axios.post(`${API_URL}/api/messages`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert(`Success! Message delivered to Dashboard and ${targetGroup} Email Inbox.`);
      setReason("");
      setMessageContent("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = ""; // Reset input
      if (onMessageSent) onMessageSent();
    } catch (error) {
      console.error("Sending failed:", error);
      const errorMsg = error.response?.data?.message || error.message || "Unknown error";
      alert(`Failed to send message: ${errorMsg}. Please check console for details.`);
    }

    setLoading(false);
  };

  const handleRemoveFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formContent = (
    <div className="flex flex-col gap-6">

      {/* Recipient Constraints Group */}
      <div className="p-6 md:p-8 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shadow-sm"><FaUsers size={16} /></div>
          <div>
            <h4 className="text-base font-black text-slate-800 m-0 tracking-wide">Target Audience</h4>
            <p className="text-xs font-bold text-slate-400 mt-0.5 m-0 uppercase tracking-widest">Select who receives this email</p>
          </div>
        </div>

        {/* Department Selection */}
        <div>
          <label className="block mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Target Department</label>
          <div className="relative group">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none"><FaBuilding /></span>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full pl-12 pr-4 py-4 text-sm bg-white border-2 border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-700 appearance-none cursor-pointer shadow-sm hover:border-slate-300"
            >
              <option value="">Broadcast to All Departments</option>
              {[
                "Department of History",
                "Department of Economics",
                "Department of Philosophy",
                "Department of Mathematics",
                "Department of Physics",
                "Department of Chemistry",
                "Department of Rural Development Science",
                "Department of Tamil-Aided",
                "Department of English-Aided",
                "Department of Tamil-SF",
                "Department of English-SF",
                "Department of Commerce",
                "Department of Commerce with Computer Applications",
                "Department of Business Administration",
                "Department of Information Technology and Management",
                "Department of Physical Education",
                "Department of Computer Science and Applications",
                "Department of Food Science and Technology",
              ].map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none border-l-4 border-l-transparent border-t-[5px] border-t-slate-400 border-r-4 border-r-transparent group-focus-within:border-t-indigo-500"></div>
          </div>
        </div>

        {/* State/District Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Target State</label>
            <div className="relative group">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none"><FaMapMarkerAlt /></span>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full pl-12 pr-4 py-4 text-sm bg-white border-2 border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-700 appearance-none cursor-pointer shadow-sm hover:border-slate-300"
              >
                <option value="">All States</option>
                {indianStates.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none border-l-4 border-l-transparent border-t-[5px] border-t-slate-400 border-r-4 border-r-transparent group-focus-within:border-t-indigo-500"></div>
            </div>
          </div>

          <div>
            <label className="block mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Target District</label>
            <div className="relative group">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none"><FaMapMarkerAlt /></span>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                disabled={!selectedState || availableDistricts.length === 0}
                className="w-full pl-12 pr-4 py-4 text-sm bg-white border-2 border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-700 appearance-none disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed cursor-pointer shadow-sm disabled:shadow-none hover:border-slate-300"
              >
                <option value="">All Districts</option>
                {availableDistricts.map((dist) => (
                  <option key={dist} value={dist}>{dist}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none border-l-4 border-l-transparent border-t-[5px] border-t-slate-400 border-r-4 border-r-transparent group-focus-within:border-t-indigo-500"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Messaging Group */}
      <div className="p-6 md:p-8 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center shadow-sm"><FaEnvelopeOpenText size={16} /></div>
          <div>
            <h4 className="text-base font-black text-slate-800 m-0 tracking-wide">Message Content</h4>
            <p className="text-xs font-bold text-slate-400 mt-0.5 m-0 uppercase tracking-widest">Compose the email body</p>
          </div>
        </div>

        {/* Reason Box */}
        <div>
          <label className="block mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Subject / Reason</label>
          <div className="relative group">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-500 transition-colors pointer-events-none"><FaPenAlt /></span>
            <input
              type="text"
              placeholder="Enter the reason or email subject..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full pl-12 pr-4 py-4 text-sm bg-white border-2 border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all font-bold text-slate-800 placeholder-slate-400 shadow-sm hover:border-slate-300"
            />
          </div>
        </div>

        {/* Message Box */}
        <div>
          <label className="block mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Body Text</label>
          <textarea
            placeholder="Type your message here... You can use standard formatting."
            value={messageContent}
            onChange={(e) => setMessageContent(e.target.value)}
            className="w-full p-5 text-sm bg-white border-2 border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all font-medium text-slate-800 resize-y min-h-[160px] leading-relaxed placeholder-slate-400 shadow-sm hover:border-slate-300"
            rows="5"
          ></textarea>
        </div>

        {/* File Upload (Optional) */}
        <div>
          <label className="block mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Attach Media (Optional)</label>

          <div className={`relative border-2 border-dashed ${file ? 'border-emerald-400 bg-emerald-50/50' : 'border-slate-300 hover:border-cyan-400 bg-white'} rounded-xl p-6 transition-all shadow-sm flex items-center justify-center group overflow-hidden`}>
            {file ? (
              <div className="flex items-center justify-between w-full relative z-20">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
                    <FaPaperclip size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-800 truncate max-w-[250px]">{file.name}</span>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 mt-0.5">File Ready to Attach</span>
                  </div>
                </div>
                <button
                  onClick={handleRemoveFile}
                  className="w-10 h-10 rounded-full bg-red-50 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all border-none cursor-pointer shadow-sm transform hover:scale-105 active:scale-95"
                  title="Remove file"
                >
                  <FaTimes size={14} />
                </button>
              </div>
            ) : (
              <>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => setFile(e.target.files[0])}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-cyan-600 transition-colors pointer-events-none gap-3 relative z-0">
                  <div className="w-12 h-12 rounded-full bg-slate-100 group-hover:bg-cyan-50 flex items-center justify-center transition-colors">
                    <FaPaperclip size={20} />
                  </div>
                  <span className="text-sm font-bold text-slate-600 group-hover:text-cyan-700 transition-colors">Click to upload a document or image</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Send Button */}
      <div className="pt-2 pb-2 md:pt-4 flex justify-end">
        <button
          onClick={handleSendMessage}
          className={`px-12 py-5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-2xl text-sm font-black uppercase tracking-[0.15em] flex items-center gap-3 transition-all shadow-[0_10px_40px_-5px_rgb(79,70,229,0.5)] transform hover:-translate-y-1 active:translate-y-1 disabled:opacity-50 disabled:pointer-events-none border-none cursor-pointer ${loading ? "btn-loading" : ""}`}
          disabled={loading}
        >
          <FaPaperPlane size={16} className={loading ? 'animate-bounce' : ''} /> {loading ? "Broadcasting..." : "Send Email Blast"}
        </button>
      </div>

    </div>
  );

  if (isInline) {
    return <div>{formContent}</div>;
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 md:p-8" data-aos="fade-in">
      <div className="bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] w-full max-w-[800px] flex flex-col relative animate-[fade-in_0.4s_cubic-bezier(0.16,1,0.3,1)] max-h-[95vh] overflow-hidden border border-white/20">

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
        <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

        {/* Modal Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white/70 backdrop-blur-md z-10 sticky top-0">
          <div>
            <h3 className="m-0 text-2xl font-black text-slate-800 flex items-center gap-3"><FaEnvelopeOpenText className="text-indigo-600" /> Advanced Mailing System</h3>
            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest pl-9">Send Broadcasts to the Alumni Network</p>
          </div>
          <button
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center border-none cursor-pointer transition-all transform hover:scale-105 active:scale-95"
            onClick={onClose}
          >
            <FaTimes size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 md:p-8 overflow-y-auto custom-scrollbar flex-1 bg-white/50 relative z-10">
          {formContent}
        </div>
      </div>
    </div>
  );
};

export default MessageSend;

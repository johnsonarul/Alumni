import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";
import Navbar from "./Navbar";

const Signup = () => {
  const [name, setName] = useState("");
  const [Department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [Phone, setPhone] = useState("");
  const [Address, setAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [State, setState] = useState("");
  const [roll, setRoll] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);

  const [errors, setErrors] = useState({});
  const [timer, setTimer] = useState(0);
  const [resendTimer, setResendTimer] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let interval;
    if (isOtpSent && !isOtpVerified && (timer > 0 || resendTimer > 0)) {
      interval = setInterval(() => {
        if (timer > 0) setTimer((prev) => prev - 1);
        if (resendTimer > 0) setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOtpSent, isOtpVerified, timer, resendTimer]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const departments = [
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
  ];

  /* const tamilNaduDistricts = [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore",
    "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram",
    "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
    "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
    "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi",
    "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
    "Tirupattur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur",
    "Vellore", "Viluppuram", "Virudhunagar"
  ]; */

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

  const [availableDistricts, setAvailableDistricts] = useState([]);

  useEffect(() => {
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

    if (State) {
      const districts = districtsByState[State] || [];
      // Prevent duplicate "Other" if it already exists in the list (though it shouldn't)
      const uniqueDistricts = districts.includes("Other") ? districts : [...districts, "Other"];
      setAvailableDistricts(uniqueDistricts);
      setDistrict("");
    } else {
      setAvailableDistricts([]);
    }
  }, [State]);

  const validate = () => {
    let tempErrors = {};
    // Removed required field checks as requested
    // if (!name) tempErrors.name = "Name is required";
    // if (!Department) tempErrors.Department = "Department is required";
    // if (!year) tempErrors.year = "Year is required";
    // if (!roll) tempErrors.roll = "Roll Number is required";
    // if (!email) tempErrors.email = "Email is required";
    // else if (!/\S+@\S+\.\S+/.test(email)) tempErrors.email = "Email is invalid";
    // if (!Phone) tempErrors.Phone = "Phone Number is required";
    // if (!Address) tempErrors.Address = "Address is required";
    // if (!district) tempErrors.district = "District is required";
    // if (!password) tempErrors.password = "Password is required";
    // if (!confirmPassword) tempErrors.confirmPassword = "Confirm Password is required";

    // Only check password mismatch if both are present
    if (password && confirmPassword && password !== confirmPassword) {
      tempErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);

  const handleSendOtp = async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setErrors({ ...errors, email: "Valid email is required to send OTP" });
      return;
    }

    setIsSendingOtp(true);
    try {
      await axios.post(`${API_URL}/api/auth/send-otp`, { email });
      setIsOtpSent(true);
      setTimer(600);
      setResendTimer(60);
      alert("OTP Sent to " + email);
    } catch (err) {
      alert("Failed to send OTP. " + (err.response?.data?.message || ""));
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      alert("Please enter OTP");
      return;
    }
    setIsVerifyingOtp(true);
    try {
      await axios.post(`${API_URL}/api/auth/verify-otp`, { email, otp });
      setIsOtpVerified(true);
      alert("Email Verified!");
    } catch (err) {
      alert("Invalid OTP or Expired");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (!isOtpVerified) {
      setErrors({ ...errors, form: "You must verify your email first." });
      return;
    }

    setIsSigningUp(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("Department", Department);
      formData.append("year", year);
      formData.append("graduationYear", graduationYear);
      formData.append("Phone", Phone);
      formData.append("Address", Address);
      formData.append("state", State);
      formData.append("district", district);
      formData.append("roll", roll);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("otp", otp);
      if (profilePhoto) {
        formData.append("profilePhoto", profilePhoto);
      }

      await axios.post(`${API_URL}/api/auth/signup`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setIsSigningUp(false);
      navigate("/login");
    } catch (err) {
      console.error(err);
      setIsSigningUp(false);
      if (err.response && err.response.data && err.response.data.message) {
        setErrors({ form: err.response.data.message });
      } else {
        setErrors({ form: "An error occurred during signup" });
      }
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-start justify-center p-8 pt-32 bg-slate-50 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px]">
        <div className="w-full max-w-[800px] bg-white rounded-3xl p-10 shadow-xl mb-8 fade-in">
          <div className="text-center mb-8">
            <img src={process.env.PUBLIC_URL + "/college_logo.jpg"} alt="Logo" className="w-14 h-14 object-contain mx-auto mb-4 mix-blend-multiply" loading="lazy" />
            <h2 className="text-2xl font-bold mb-2 text-gray-800">Create Account</h2>
            <p className="text-sm text-gray-500 m-0">Join the Alumni Association</p>
          </div>

          <form onSubmit={handleSignup} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* ... (Existing fields 1) */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.name ? "border-red-500 bg-red-50" : ""}`}
              />
              {errors.name && <span className="text-red-500 text-xs">{errors.name}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Department</label>
              <select
                className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.Department ? "border-red-500 bg-red-50" : ""}`}
                value={Department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                <option value="">Select Department</option>
                {departments.map((dept, index) => (
                  <option key={index} value={dept}>{dept}</option>
                ))}
              </select>
              {errors.Department && <span className="text-red-500 text-xs">{errors.Department}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Year of Admission</label>
              <input
                type="number"
                placeholder="Year of Admission"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.year ? "border-red-500 bg-red-50" : ""}`}
              />
              {errors.year && <span className="text-red-500 text-xs">{errors.year}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Year of Graduation</label>
              <input
                type="number"
                placeholder="Year of Graduation"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Roll Number (Optional)</label>
              <input
                type="text"
                placeholder="Roll Number"
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.roll ? "border-red-500 bg-red-50" : ""}`}
              />
              {errors.roll && <span className="text-red-500 text-xs">{errors.roll}</span>}
            </div>



            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Phone Number</label>
              <input
                type="tel"
                placeholder="Phone Number"
                value={Phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.Phone ? "border-red-500 bg-red-50" : ""}`}
              />
              {errors.Phone && <span className="text-red-500 text-xs">{errors.Phone}</span>}
            </div>
            {/* ... (Existing fields 2) */}


            <div className="col-span-1 sm:col-span-2 flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Address</label>
              <textarea
                placeholder="Address"
                value={Address}
                onChange={(e) => setAddress(e.target.value)}
                className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.Address ? "border-red-500 bg-red-50" : ""}`}
                rows="2"
              />
              {errors.Address && <span className="text-red-500 text-xs">{errors.Address}</span>}
            </div>



            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">State</label>
              <select
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10"
                value={State}
                onChange={(e) => setState(e.target.value)}
              >
                <option value="">Select State</option>
                {indianStates.map((st, index) => (
                  <option key={index} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">District</label>
              <select
                className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.district ? "border-red-500 bg-red-50" : ""}`}
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              >
                <option value="">Select District</option>
                {availableDistricts.length > 0 ? (
                  availableDistricts.map((dist, index) => (
                    <option key={index} value={dist}>{dist}</option>
                  ))
                ) : (
                  <option value="" disabled>Select a State first</option>
                )}
              </select>
              {errors.district && <span className="text-red-500 text-xs">{errors.district}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Profile Photo</label>
              <div className="relative">
                {profilePhoto ? (
                  /* Preview State */
                  <div className="flex items-center gap-4 p-4 border-2 border-indigo-200 bg-indigo-50/50 rounded-xl">
                    <div className="relative shrink-0">
                      <img
                        src={URL.createObjectURL(profilePhoto)}
                        alt="Preview"
                        className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow-md"
                      />
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{profilePhoto.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{(profilePhoto.size / 1024).toFixed(1)} KB</p>
                      <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest mt-1">Photo Selected ✓</p>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      {/* Change button */}
                      <label
                        htmlFor="profilePhotoInput"
                        className="cursor-pointer px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 transition-colors text-center"
                      >
                        Change
                      </label>
                      {/* Remove button */}
                      <button
                        type="button"
                        onClick={() => setProfilePhoto(null)}
                        className="px-3 py-1.5 bg-red-50 text-red-500 text-xs font-bold rounded-lg hover:bg-red-100 border border-red-200 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Upload Zone */
                  <label
                    htmlFor="profilePhotoInput"
                    className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-gray-200 rounded-xl bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center group-hover:border-indigo-300 group-hover:shadow-indigo-100 transition-all">
                      <svg className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                      </svg>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">Click to upload photo</p>
                      <p className="text-xs text-slate-400 mt-0.5">JPG, PNG, WEBP up to 5MB</p>
                    </div>
                  </label>
                )}
                <input
                  id="profilePhotoInput"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProfilePhoto(e.target.files[0] || null)}
                  className="hidden"
                />
              </div>
            </div>

            <div className="col-span-1 sm:col-span-2 flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Email Address</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full sm:flex-1 px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.email ? "border-red-500 bg-red-50" : ""}`}
                  disabled={isOtpVerified}
                />
                {!isOtpVerified && !isOtpSent && (
                  <button
                    type="button"
                    className={`w-full sm:w-auto px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium whitespace-nowrap ${isSendingOtp ? "btn-loading" : ""}`}
                    onClick={handleSendOtp}
                    disabled={isSendingOtp}
                  >
                    Verify
                  </button>
                )}
                {isOtpVerified && <span className="text-green-600 self-center font-bold px-2">Verified ✓</span>}
              </div>
              {errors.email && <span className="text-red-500 text-xs">{errors.email}</span>}

              {isOtpSent && !isOtpVerified && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full sm:flex-1 px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10"
                    />
                    <button
                      type="button"
                      className={`w-full sm:w-auto px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium ${isVerifyingOtp ? "btn-loading" : ""}`}
                      onClick={handleVerifyOtp}
                      disabled={isVerifyingOtp}
                    >
                      Confirm
                    </button>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-xs font-medium text-slate-500">
                      OTP expires in: <span className="text-indigo-600 font-bold">{formatTime(timer)}</span>
                    </span>
                    {resendTimer > 0 ? (
                      <span className="text-xs text-slate-400">Resend in {resendTimer}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={isSendingOtp}
                        className={`text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors underline bg-transparent border-none p-0 cursor-pointer ${isSendingOtp ? "btn-loading" : ""}`}
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Password</label>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.password ? "border-red-500 bg-red-50" : ""}`}
              />
              {errors.password && <span className="text-red-500 text-xs">{errors.password}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 ${errors.confirmPassword ? "border-red-500 bg-red-50" : ""}`}
              />
              {errors.confirmPassword && <span className="text-red-500 text-xs">{errors.confirmPassword}</span>}
            </div>

            <div className="col-span-1 sm:col-span-2 mt-4">
              <button
                type="submit"
                className={`w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-md shadow-indigo-200 ${isSigningUp ? 'btn-loading' : ''}`}
                disabled={isSigningUp}
              >
                Create Account
              </button>
            </div>

            {errors.form && <div className="col-span-1 sm:col-span-2 text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg border border-red-100">{errors.form}</div>}
          </form>

          <div className="text-center mt-6 text-sm text-gray-500">
            <p>Already have an account? <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">Sign in</Link></p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Signup;

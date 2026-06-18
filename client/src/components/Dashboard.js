import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import Navbar from "./Navbar";
import { API_URL } from "../config";

import {
  FaCalendarAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaChartLine,
  FaCog,
  FaPaperPlane,
  FaInbox,
  FaUserCircle,
  FaTimes,
  FaBriefcase,
  FaUpload,
  FaCheckCircle,
  FaCalendarCheck,
  FaMapPin,
  FaTag,
  FaFilePdf,
  FaNewspaper,
  FaUsers,
  FaPaperclip
} from "react-icons/fa";
import BatchGroup from "./BatchGroup";
import { subscribeUserToPush } from "../pushNotifications";

const Dashboard = () => {
  const [userEmail] = useState(sessionStorage.getItem("userEmail") || "Guest");


  const [activeTab, setActiveTab] = useState("details");
  const [userProfile, setUserProfile] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/auth/profile/${userEmail}`);
      setUserProfile(res.data);
      setEditForm(res.data);
    } catch (err) {
      console.error(err);
    }
  }, [userEmail]);



  useEffect(() => {
    // sessionStorage.removeItem("isLoggedIn"); // Removed to avoid clearing across roles
    if (userEmail !== "Guest") {
      fetchProfile();
      subscribeUserToPush(userEmail); // Register for Push Notifications
    }
  }, [userEmail, fetchProfile]);

  const handleUpdateProfile = async () => {
    setIsUpdatingProfile(true);
    try {
      const formData = new FormData();
      formData.append("email", userEmail);
      formData.append("name", editForm.name || "");
      formData.append("Phone", editForm.Phone || "");
      formData.append("Address", editForm.Address || "");
      formData.append("district", editForm.district || "");
      formData.append("state", editForm.state || "");
      formData.append("Department", editForm.Department || "");
      formData.append("year", editForm.year || "");
      formData.append("graduationYear", editForm.graduationYear || "");
      formData.append("roll", editForm.roll || "");

      if (selectedImage) {
        formData.append("profilePhoto", selectedImage);
      }

      await axios.put(`${API_URL}/api/auth/profile/update`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      alert("Profile updated successfully!");
      setIsEditing(false);
      fetchProfile();
    } catch (err) {
      console.error(err);
      alert("Failed to update profile");
    } finally {
      setIsUpdatingProfile(false);
    }
  };



  /* Messages State */
  const [messages, setMessages] = useState([]); // Inbox
  const [sentMessages, setSentMessages] = useState([]); // User Sent History
  const [userMessage, setUserMessage] = useState(""); // For sending to admin
  const [messageSubject, setMessageSubject] = useState(""); // Reason/Subject for admin msg
  const [events, setEvents] = useState([]);
  const [news, setNews] = useState([]);
  const [editingMessage, setEditingMessage] = useState(null); // {id, content}
  const [editingMessageFile, setEditingMessageFile] = useState(null);
  const [userMessageFile, setUserMessageFile] = useState(null);
  const [isSendingToAdmin, setIsSendingToAdmin] = useState(false);
  const [isUpdatingMessage, setIsUpdatingMessage] = useState(false);
  const [userAttendingEvents, setUserAttendingEvents] = useState([]); // List of event IDs user is attending
  const [isJoiningEvent, setIsJoiningEvent] = useState(null); // ID of event being joined
  const [viewingMessage, setViewingMessage] = useState(null); // For modal

  /* Jobs State */
  const [userJobs, setUserJobs] = useState([]);
  const [viewingNews, setViewingNews] = useState(null); // For news modal
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: "", company: "", description: "", skills: "", experienceLevel: "Entry Level",
    location: "", applyLink: "", contactEmail: "", jobType: "Full-time", deadline: ""
  });
  const [editingJobId, setEditingJobId] = useState(null);
  const [isSavingJob, setIsSavingJob] = useState(false);

  // Refs for file inputs
  const userMessageFileRef = useRef(null);
  const editingMessageFileRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    if (userEmail === "Guest") return;
    try {
      const dept = userProfile.Department ? encodeURIComponent(userProfile.Department) : "";

      // Fetch Inbox
      const responseInbox = await axios.get(`${API_URL}/api/messages/${userEmail}?department=${dept}`);
      setMessages(responseInbox.data);

      // Fetch Sent History
      const responseSent = await axios.get(`${API_URL}/api/messages/${userEmail}?type=sent`);
      setSentMessages(responseSent.data);

    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  }, [userEmail, userProfile.Department]);

  /* Notifications State */


  useEffect(() => {


    const fetchEvents = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/events?email=${userEmail}`);
        setEvents(response.data);

        // If user logged in, fetch which events they are attending
        if (userEmail !== "Guest") {
          const attendanceRes = await axios.get(`${API_URL}/api/events/user/${userEmail}/attendance`);
          setUserAttendingEvents(attendanceRes.data);
        }
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    const fetchNews = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/news?email=${userEmail}`);
        setNews(response.data);
      } catch (error) {
        console.error("Error fetching news:", error);
      }
    };


    fetchEvents();
    fetchNews();

    if (userEmail !== "Guest") {
      fetchMessages();
    }
  }, [userEmail, userProfile.Department, fetchMessages]);

  const handleSendMessageToAdmin = async () => {
    if (!userMessage.trim()) return alert("Message cannot be empty");

    setIsSendingToAdmin(true);
    const formData = new FormData();
    formData.append("sender", userEmail);
    formData.append("recipientEmail", "Admin");
    formData.append("content", userMessage);
    formData.append("subject", messageSubject);

    if (userMessageFile) {
      formData.append("attachment", userMessageFile);
    }

    try {
      await axios.post(`${API_URL}/api/messages`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Message sent to Admin successfully!");
      setUserMessage("");
      setMessageSubject("");
      setUserMessageFile(null);
      fetchMessages(); // Refresh lists
    } catch (error) {
      console.error(error);
      alert("Failed to send message");
    } finally {
      setIsSendingToAdmin(false);
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!id) {
      alert("Error: Message ID is missing.");
      return;
    }
    if (!window.confirm("Delete this message?")) return;
    try {
      await axios.delete(`${API_URL}/api/messages/${id}`);
      setSentMessages(prev => prev.filter(m => String(m.id || m._id) !== String(id))); // Optimistic UI removal
      fetchMessages();
      alert("Message deleted successfully");
    } catch (err) {
      console.error(err);
      const errorMsg = err.response && err.response.data && err.response.data.error
        ? err.response.data.error
        : "Failed to delete message";
      alert(errorMsg);
    }
  };

  const handleUpdateMessage = async () => {
    if (!editingMessage || !editingMessage.content) return;
    setIsUpdatingMessage(true);
    try {
      const formData = new FormData();
      formData.append("content", editingMessage.content);
      if (editingMessage.subject) {
        formData.append("subject", editingMessage.subject);
      }
      if (editingMessageFile) {
        formData.append("attachment", editingMessageFile);
      }

      await axios.put(`${API_URL}/api/messages/${editingMessage.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setEditingMessage(null);
      setEditingMessageFile(null);
      fetchMessages(); // Refresh lists
      alert("Message updated successfully");
    } catch (err) {
      alert("Failed to update");
    } finally {
      setIsUpdatingMessage(false);
    }
  };

  const handleJoinEvent = async (eventId) => {
    if (userEmail === "Guest") return alert("Please log in to join events");
    setIsJoiningEvent(eventId);
    try {
      await axios.post(`${API_URL}/api/events/${eventId}/attend`, {
        userEmail: userEmail,
        userName: userProfile.name,
        userDepartment: userProfile.Department
      });
      alert("You have successfully joined the event!");
      setUserAttendingEvents(prev => [...prev, eventId]);
    } catch (error) {
      console.error("Error joining event:", error);
      const msg = error.response?.data?.message || "Failed to join event";
      alert(msg);
    } finally {
      setIsJoiningEvent(null);
    }
  };

  /* Job Functions */
  const fetchUserJobs = useCallback(async () => {
    if (userEmail === "Guest") return;
    try {
      const res = await axios.get(`${API_URL}/api/jobs/my-jobs/${userEmail}`);
      setUserJobs(res.data);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    }
  }, [userEmail]);

  useEffect(() => {
    if (activeTab === "jobs") {
      fetchUserJobs();
    }
  }, [activeTab, fetchUserJobs]);

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    if (!jobForm.title || !jobForm.company || !jobForm.description || !jobForm.location) {
      return alert("Please fill in all required fields.");
    }

    setIsSavingJob(true);
    const payload = { ...jobForm, postedBy: userEmail };

    try {
      if (editingJobId) {
        await axios.put(`${API_URL}/api/jobs/update/${editingJobId}`, { ...payload, status: 'Pending', adminRemarks: '' });
        alert("Job updated and re-submitted for approval!");
      } else {
        await axios.post(`${API_URL}/api/jobs/create`, payload);
        alert("Job submitted for approval!");
      }
      setShowJobForm(false);
      setJobForm({
        title: "", company: "", description: "", skills: "", experienceLevel: "Entry Level",
        location: "", applyLink: "", contactEmail: "", jobType: "Full-time", deadline: ""
      });
      setEditingJobId(null);
      fetchUserJobs();
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.error || error.message || "Failed to save job.";
      alert(`Error: ${msg}`);
    } finally {
      setIsSavingJob(false);
    }
  };

  const handleEditJob = (job) => {
    setJobForm(job);
    setEditingJobId(job.id);
    setShowJobForm(true);
  };

  // Delete job function removed as it is no longer used in the UI for users.

  // No static mock data needed

  const SidebarItem = ({ icon, label, id, onClick }) => (
    <div
      className={`flex items-center justify-center w-[50px] md:w-[60px] h-[45px] md:h-[50px] rounded-xl cursor-pointer transition-all duration-300 relative group ${activeTab === id
        ? "bg-white text-black shadow-lg scale-110 md:scale-100"
        : "text-gray-400 hover:bg-white/10 hover:text-white"
        }`}
      onClick={() => onClick ? onClick(id) : setActiveTab(id)}
      title={label}
    >
      <span className="text-xl md:text-2xl">{icon}</span>
    </div>
  );

  const handleLogout = async () => {
    if (window.confirm("Logout?")) {
      try {
        await axios.post(`${API_URL}/api/auth/logout`, { email: userEmail });
      } catch (err) {
        console.error("Logout error tracking:", err);
      }
      sessionStorage.removeItem("userEmail");
      sessionStorage.removeItem("token");
      window.location.href = "/alumni"; // Force reload to clear state cleanly
    }
  };

  return (
    <>
      <Navbar hideAdminLink={true} isLoggedIn={true} onLogout={handleLogout} disableAdminUI={true} />
      <div className="min-h-screen bg-[#f8fafc] pt-[70px] font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
        <div className="flex flex-col md:flex-row pt-6 pb-24 md:pb-16 w-full px-4 md:px-8 gap-8">


          {/* Sidebar */}
          <aside className="fixed bottom-0 left-0 w-full md:fixed md:top-[110px] md:left-8 md:w-[90px] bg-black md:rounded-[2.5rem] shadow-2xl py-6 md:py-10 px-4 flex md:flex-col items-center justify-around md:justify-start h-auto md:h-[calc(100vh-140px)] text-white z-40 border-t md:border-none border-white/10 transition-all duration-300">
            <div className="hidden md:block text-center mb-6 pb-4 border-b border-white/10 w-full">
              <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] opacity-60">Alumni</h3>
            </div>

            <div className="flex flex-row md:flex-col gap-4 md:gap-5 flex-1 w-full items-center justify-around md:justify-start overflow-x-auto md:overflow-y-auto no-scrollbar md:pr-1">
              <SidebarItem icon={<FaUserCircle />} label="My Details" id="details" />
              <SidebarItem icon={<FaChartLine />} label="Overview" id="overview" />
              <SidebarItem icon={<FaCalendarCheck />} label="Events" id="events" />
              <SidebarItem icon={<FaPaperPlane />} label="Contact" id="contact" />
              <SidebarItem icon={<FaInbox />} label="Inbox" id="inbox" />
              <SidebarItem icon={<FaBriefcase />} label="Jobs" id="jobs" />
              <SidebarItem icon={<FaUsers />} label="Batch Group" id="batch" />
              <SidebarItem icon={<FaCog />} label="Settings" id="settings" />
              <div className="h-4 w-full hidden md:block"></div> {/* Spacer for scroll end */}
            </div>


          </aside>

          {/* Main Content Area */}
          <main className="flex-1 flex flex-col gap-8 md:ml-[110px]">

            {/* Minimalist Dashboard Heading */}
            <div className="mb-4">
              <h1 className="text-3xl font-black text-black m-0 border-l-[6px] border-black pl-5 flex items-center gap-3">
                Dashboard Overview
              </h1>
            </div>

            <div className="flex flex-col gap-8 w-full">


              {activeTab === "overview" && (
                <div className="flex flex-col gap-6 animate-fade-in">

                  {/* Hero / Welcome Mobile Block */}
                  <div className="md:hidden mb-2">
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Welcome back,</p>
                    <h2 className="text-3xl font-black text-slate-900 leading-none">{userProfile.name?.split(' ')[0] || 'Alumni'}</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

                    {/* Column 1: Upcoming Events */}
                    <div className="flex flex-col gap-4">
                      <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden relative group h-full">
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-600"></div>
                        <div className="p-6 md:p-8 flex flex-col h-full">
                          <div className="flex justify-between items-center mb-6">
                            <h3 className="m-0 text-lg flex items-center gap-3 text-slate-900 font-black uppercase tracking-tight">
                              <span className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs"><FaCalendarAlt /></span>
                              Events
                            </h3>
                            <button onClick={() => setActiveTab("events")} className="bg-slate-50 text-slate-500 hover:bg-slate-100 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-colors">Browse Full List</button>
                          </div>

                          <div className="flex flex-col gap-4 flex-1">
                            {events.length > 0 ? (
                              events.slice(0, 3).map((event, index) => {
                                const dateObj = new Date(event.date);
                                const month = dateObj.toLocaleString('default', { month: 'short' });
                                const day = dateObj.getDate();
                                const isAttending = userAttendingEvents.includes(event.id);

                                return (
                                  <div key={event.id || index} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl transition-all duration-300 hover:bg-white hover:shadow-lg border border-transparent hover:border-indigo-100 cursor-pointer group/event">
                                    <div className={`w-14 h-14 rounded-2xl text-center shadow-sm border border-slate-100 flex flex-col justify-center items-center shrink-0 transition-colors ${isAttending ? 'bg-emerald-100 text-emerald-600 border-emerald-200' : 'bg-white text-indigo-600 group-hover/event:bg-indigo-600 group-hover/event:text-white'}`}>
                                      <span className="text-[0.6rem] uppercase font-black tracking-tighter opacity-70">{month}</span>
                                      <span className="text-xl font-black leading-none">{day}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="m-0 text-sm text-slate-900 font-black tracking-tight leading-tight truncate">{event.title}</h4>
                                      <div className="mt-1 flex items-center gap-2">
                                        <span className="text-[10px] text-slate-400 font-bold truncate">{event.location}</span>
                                      </div>
                                    </div>
                                    <div>
                                      {!event.allowAttendance ? (
                                        <span className="w-2 h-2 rounded-full bg-slate-300 block"></span>
                                      ) : isAttending ? (
                                        <FaCheckCircle className="text-emerald-500" />
                                      ) : (
                                        <button
                                          className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                                          onClick={(e) => { e.stopPropagation(); handleJoinEvent(event.id); }}
                                          disabled={isJoiningEvent === event.id}
                                          title="Quick Join"
                                        >
                                          {isJoiningEvent === event.id ? <div className="loading-spinner w-3 h-3 border-2 border-indigo-600 border-t-transparent" /> : "+"}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <div className="text-center py-12 opacity-40 flex-1 flex flex-col justify-center">
                                <FaCalendarAlt className="text-4xl mx-auto mb-3 text-slate-300" />
                                <p className="font-bold text-sm text-slate-400">No upcoming events.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Inbox Messages */}
                    <div className="flex flex-col gap-4">
                      <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden relative group h-full">
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500"></div>
                        <div className="p-6 md:p-8 flex flex-col h-full">
                          <div className="flex justify-between items-center mb-6">
                            <h3 className="m-0 text-lg flex items-center gap-3 text-slate-900 font-black uppercase tracking-tight">
                              <span className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center text-xs"><FaEnvelope /></span>
                              My Inbox
                            </h3>
                            <span className="bg-rose-50 text-rose-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{messages.length} New</span>
                          </div>

                          <div className="flex flex-col gap-4 flex-1 overflow-y-auto max-h-[400px] custom-scrollbar pr-1">
                            {messages.length > 0 ? (
                              messages.slice(0, 5).map((msg, index) => (
                                <div key={msg.id || index} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-rose-200 hover:bg-white hover:shadow-lg transition-all group/msg cursor-pointer" onClick={() => setViewingMessage(msg)}>
                                  <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-black text-slate-500">{(msg.sender || "A").charAt(0)}</div>
                                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">{msg.sender || "Admin"}</span>
                                    </div>
                                    <small className="text-[9px] font-bold text-slate-400">{new Date(msg.date).toLocaleDateString()}</small>
                                  </div>
                                  <div className="flex flex-col gap-0.5 mb-2">
                                    <h4 className="text-sm font-black text-slate-900 leading-tight truncate">
                                      {msg.subject || (msg.content.match(/^\[(.*?)\]/) ? msg.content.match(/^\[(.*?)\]/)[1] : 'Announcement')}
                                    </h4>
                                    {msg.subject && (
                                      <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest">Reason: {msg.subject}</span>
                                    )}
                                  </div>
                                  <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-2 mb-3">{msg.content.replace(/^\[.*?\]\s*/, '')}</p>
                                  <div className="flex justify-between items-center">
                                    {msg.documentPath ? (
                                      <span className="text-[9px] font-bold bg-indigo-50 text-indigo-600 px-2 py-1 rounded uppercase tracking-wider flex items-center gap-1"><FaFilePdf /> FILE</span>
                                    ) : <span></span>}
                                    <span className="text-[10px] font-black uppercase tracking-widest text-rose-500 group-hover/msg:underline">View Details →</span>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="text-center py-12 opacity-40 flex-1 flex flex-col justify-center">
                                <FaInbox className="text-4xl mx-auto mb-3 text-slate-300" />
                                <p className="font-bold text-sm text-slate-400">No new messages.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Column 3: Campus News */}
                    <div className="flex flex-col gap-4">
                      <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden relative group h-full">
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-500"></div>
                        <div className="p-6 md:p-8 flex flex-col h-full">
                          <div className="flex justify-between items-center mb-6">
                            <h3 className="m-0 text-lg flex items-center gap-3 text-slate-900 font-black uppercase tracking-tight">
                              <span className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs"><FaNewspaper /></span>
                              Campus News
                            </h3>
                          </div>

                          <div className="flex flex-col gap-4 flex-1 overflow-y-auto max-h-[400px] custom-scrollbar pr-1">
                            {news.length > 0 ? (
                              news.slice(0, 3).map((item, index) => (
                                <div key={item.id || index} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-white hover:shadow-lg transition-all group/news cursor-pointer flex flex-col h-full" onClick={() => setViewingNews(item)}>
                                  <div className="flex justify-between items-center mb-3">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-100 px-2 py-1 rounded-md">{item.category}</span>
                                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                                      {new Date(item.createdAt).toLocaleDateString()}
                                    </span>
                                  </div>

                                  <h4 className="text-sm font-black text-slate-800 leading-tight mb-2 group-hover/news:text-blue-600 transition-colors line-clamp-2">{item.title}</h4>

                                  <p className="m-0 text-slate-500 leading-relaxed text-xs line-clamp-3 mb-4 flex-1">
                                    {item.content}
                                  </p>

                                  <div className="flex justify-end mt-auto pt-3 border-t border-slate-100/50">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-blue-500 group-hover/news:translate-x-1 transition-transform flex items-center gap-1">
                                      Read More <span className="text-lg leading-none">→</span>
                                    </span>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="text-center py-12 opacity-40 flex-1 flex flex-col justify-center">
                                <FaNewspaper className="text-4xl mx-auto mb-3 text-slate-300" />
                                <p className="font-bold text-sm text-slate-400">No updates available.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {activeTab === "events" && (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                      <span className="w-1.5 h-8 bg-indigo-600 rounded-full"></span>
                      All Events
                    </h2>
                    <span className="bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                      {events.length} Events
                    </span>
                  </div>

                  {events.length === 0 ? (
                    <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 p-16 text-center">
                      <FaCalendarAlt className="text-5xl text-slate-200 mx-auto mb-4" />
                      <p className="font-black text-slate-400 uppercase tracking-widest text-sm">No events scheduled yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {events.map((event, index) => {
                        const dateObj = new Date(event.date);
                        const month = dateObj.toLocaleString('default', { month: 'short' });
                        const day = dateObj.getDate();
                        const year = dateObj.getFullYear();
                        const isAttending = userAttendingEvents.includes(event.id);
                        const isJoining = isJoiningEvent === event.id;

                        return (
                          <div key={event.id || index} className={`bg-white rounded-[2rem] shadow-xl border overflow-hidden flex flex-col transition-all hover:shadow-2xl hover:-translate-y-1 duration-300 ${isAttending ? 'border-emerald-200' : 'border-slate-100'
                            }`}>
                            {/* Color bar */}
                            <div className={`h-1.5 w-full ${isAttending ? 'bg-emerald-500' : 'bg-indigo-600'
                              }`}></div>

                            <div className="p-6 flex flex-col flex-1">
                              {/* Date badge + type */}
                              <div className="flex items-start justify-between mb-5">
                                <div className="flex items-center gap-3">
                                  <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 shadow-sm ${isAttending ? 'bg-emerald-50 border border-emerald-100' : 'bg-indigo-50 border border-indigo-100'
                                    }`}>
                                    <span className={`text-[0.55rem] font-black uppercase tracking-widest ${isAttending ? 'text-emerald-400' : 'text-indigo-400'
                                      }`}>{month}</span>
                                    <span className={`text-2xl font-black leading-none ${isAttending ? 'text-emerald-600' : 'text-indigo-600'
                                      }`}>{day}</span>
                                    <span className="text-[0.5rem] font-bold text-slate-400">{year}</span>
                                  </div>
                                  <div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                                      <FaTag size={8} /> {event.type}
                                    </span>
                                    {isAttending && (
                                      <span className="mt-1 flex items-center gap-1 text-[10px] font-black text-emerald-600 uppercase tracking-wider">
                                        <FaCheckCircle size={9} /> Attending
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Title */}
                              <h3 className="text-base font-black text-slate-900 leading-tight mb-2">{event.title}</h3>

                              {/* Location */}
                              {event.location && (
                                <p className="text-xs text-slate-500 font-bold flex items-center gap-1.5 mb-3">
                                  <FaMapPin className="text-slate-300 shrink-0" size={10} />
                                  {event.location}
                                </p>
                              )}

                              {/* Description */}
                              {event.description && (
                                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4 flex-1">
                                  {event.description}
                                </p>
                              )}

                              {/* Attend Button */}
                              <div className="mt-auto pt-4 border-t border-slate-50">
                                {!event.allowAttendance ? (
                                  <div className="w-full py-3 bg-slate-100 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 border border-slate-200">
                                    Attendance Closed
                                  </div>
                                ) : isAttending ? (
                                  <div className="w-full py-3 bg-emerald-50 text-emerald-700 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 border border-emerald-100">
                                    <FaCheckCircle /> You are attending
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleJoinEvent(event.id)}
                                    disabled={isJoining}
                                    className={`w-full py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 ${isJoining ? 'opacity-60 cursor-wait' : ''
                                      }`}
                                  >
                                    <FaCalendarCheck />
                                    {isJoining ? 'Registering...' : 'Mark Attendance'}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {
                activeTab === "contact" && (
                  <div className="flex flex-col gap-8 animate-fade-in">


                    {/* Contact Admin Form */}
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden transform transition-all hover:shadow-md">
                      <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                        <h3 className="m-0 text-xl flex items-center gap-3 text-slate-800 font-bold">
                          <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm"><FaEnvelope /></span>
                          Compose Message
                        </h3>
                        <p className="text-slate-500 mt-1 pl-11 text-sm">Send a direct inquiry or feedback to the admin team.</p>
                      </div>
                      <div className="p-8 grid gap-6">
                        <div>
                          <label className="block mb-2 text-sm font-bold text-slate-700 uppercase tracking-wide">Subject</label>
                          <input
                            type="text"
                            className="w-full px-5 py-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-slate-400"
                            placeholder="What is this regarding?"
                            value={messageSubject}
                            onChange={(e) => setMessageSubject(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-bold text-slate-700 uppercase tracking-wide">Message Content</label>
                          <textarea
                            className="w-full px-5 py-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-y placeholder-slate-400 min-h-[150px]"
                            rows="5"
                            placeholder="Type your detailed message here..."
                            value={userMessage}
                            onChange={(e) => setUserMessage(e.target.value)}
                          ></textarea>
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-bold text-slate-700 uppercase tracking-wide">Attach Document (Optional)</label>
                          <input
                            type="file"
                            ref={userMessageFileRef}
                            onChange={(e) => setUserMessageFile(e.target.files[0])}
                            className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 hover:file:scale-105 file:transition-transform file:duration-200"
                          />
                          {userMessageFile && (
                            <div className="mt-2 flex items-center justify-between bg-green-50 px-3 py-2 rounded-lg border border-green-100 animate-fade-in">
                              <p className="text-xs text-green-700 font-bold flex items-center gap-2 m-0">
                                <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                Selected: {userMessageFile.name}
                              </p>
                              <button
                                onClick={() => { setUserMessageFile(null); if (userMessageFileRef.current) userMessageFileRef.current.value = ""; }}
                                className="text-red-500 hover:text-red-700 bg-transparent border-0 cursor-pointer p-1 flex items-center justify-center transition-colors"
                                title="Remove file"
                              >
                                <FaTimes />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="flex justify-end">
                          <button
                            className={`px-10 py-4 bg-black hover:bg-zinc-800 text-white font-black rounded-xl transition-all shadow-lg uppercase tracking-widest text-sm ${isSendingToAdmin ? "btn-loading" : ""}`}
                            onClick={() => { handleSendMessageToAdmin().then(() => { if (userMessageFileRef.current) userMessageFileRef.current.value = ""; window.location.reload(); }) }}
                            disabled={isSendingToAdmin}
                          >
                            Send Message
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              }

              {
                activeTab === "jobs" && (
                  <div className="flex flex-col gap-8 animate-fade-in w-full max-w-5xl mx-auto px-1 md:px-0">
                    <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-2">
                      <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Career Center</p>
                        <h2 className="text-3xl font-black text-slate-900 leading-none">Job Postings</h2>
                      </div>
                      {!showJobForm && (
                        <button
                          onClick={() => setShowJobForm(true)}
                          className="bg-black text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                        >
                          <span className="text-lg leading-none">+</span> Post Opportunity
                        </button>
                      )}
                    </div>

                    {showJobForm ? (
                      <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 relative animate-[slide-up_0.3s]">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                        <div className="p-8 md:p-10">
                          <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-6">
                            <h3 className="text-xl font-black text-slate-900">New Position</h3>
                            <button
                              onClick={() => { setShowJobForm(false); setEditingJobId(null); setJobForm({ title: "", company: "", description: "", skills: "", experienceLevel: "Entry Level", location: "", applyLink: "", contactEmail: "", jobType: "Full-time", deadline: "" }); }}
                              className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500 flex items-center justify-center font-bold transition-colors"
                            >
                              ✕
                            </button>
                          </div>

                          <form onSubmit={handleJobSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Job Title</label>
                              <input type="text" placeholder="e.g. Senior Software Engineer" className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300 placeholder:font-medium" value={jobForm.title} onChange={e => setJobForm({ ...jobForm, title: e.target.value })} required />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Company</label>
                              <input type="text" placeholder="e.g. Google" className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300 placeholder:font-medium" value={jobForm.company} onChange={e => setJobForm({ ...jobForm, company: e.target.value })} required />
                            </div>
                            <div className="space-y-1 md:col-span-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Description</label>
                              <textarea placeholder="Describe the role and responsibilities..." className="w-full p-4 bg-slate-50 border-none rounded-2xl font-medium text-slate-700 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300 min-h-[120px] resize-y" value={jobForm.description} onChange={e => setJobForm({ ...jobForm, description: e.target.value })} required />
                            </div>
                            <div className="space-y-1 md:col-span-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Required Skills</label>
                              <input type="text" placeholder="e.g. React, Node.js, Python" className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300 placeholder:font-medium" value={jobForm.skills} onChange={e => setJobForm({ ...jobForm, skills: e.target.value })} />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Experience</label>
                              <div className="relative">
                                <select className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-800 appearance-none outline-none focus:ring-2 focus:ring-indigo-100" value={jobForm.experienceLevel} onChange={e => setJobForm({ ...jobForm, experienceLevel: e.target.value })}>
                                  <option value="Entry Level">Entry Level</option>
                                  <option value="Mid Level">Mid Level</option>
                                  <option value="Senior Level">Senior Level</option>
                                  <option value="Internship">Internship</option>
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Type</label>
                              <div className="relative">
                                <select className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-800 appearance-none outline-none focus:ring-2 focus:ring-indigo-100" value={jobForm.jobType} onChange={e => setJobForm({ ...jobForm, jobType: e.target.value })}>
                                  <option value="Full-time">Full-time</option>
                                  <option value="Part-time">Part-time</option>
                                  <option value="Contract">Contract</option>
                                  <option value="Internship">Internship</option>
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Location</label>
                              <input type="text" placeholder="e.g. Remote, Bangalore" className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300 placeholder:font-medium" value={jobForm.location} onChange={e => setJobForm({ ...jobForm, location: e.target.value })} required />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Deadline (Optional)</label>
                              <input
                                type="date"
                                className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300 placeholder:font-medium text-sm"
                                value={jobForm.deadline || ""}
                                onChange={e => setJobForm({ ...jobForm, deadline: e.target.value })}
                              />
                            </div>

                            <div className="space-y-1 md:col-span-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Apply Link</label>
                              <input type="text" placeholder="https://..." className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300 placeholder:font-medium" value={jobForm.applyLink} onChange={e => setJobForm({ ...jobForm, applyLink: e.target.value })} />
                            </div>
                            <div className="space-y-1 md:col-span-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-3">Contact Email</label>
                              <input type="text" placeholder="details@example.com" className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300 placeholder:font-medium" value={jobForm.contactEmail} onChange={e => setJobForm({ ...jobForm, contactEmail: e.target.value })} />
                            </div>

                            <div className="md:col-span-2 pt-6 flex justify-end">
                              <button
                                type="submit"
                                className={`px-10 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-xl uppercase tracking-widest text-xs transform hover:scale-[1.02] active:scale-95 ${isSavingJob ? 'btn-loading' : ''}`}
                                disabled={isSavingJob}
                              >
                                {editingJobId ? "Update Listing" : "Submit Listing"}
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-5">
                        {userJobs.length === 0 ? (
                          <div className="bg-white rounded-[2rem] p-12 text-center border border-slate-100 shadow-sm opacity-60">
                            <FaBriefcase className="text-6xl mx-auto mb-4 text-slate-200" />
                            <p className="font-bold text-slate-400">No active job postings found.</p>
                            <button onClick={() => setShowJobForm(true)} className="mt-4 text-indigo-600 font-bold hover:underline">Create Job Posting</button>
                          </div>
                        ) : (
                          userJobs.map((job, index) => (
                            <div key={job.id || index} className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm hover:shadow-xl border border-slate-100 hover:border-indigo-100 transition-all group relative overflow-hidden">
                              {/* Status Tab */}
                              <div className={`absolute top-0 right-0 px-6 py-2 rounded-bl-2xl text-[10px] font-black uppercase tracking-widest ${job.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                                job.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                  'bg-amber-100 text-amber-700'
                                }`}>
                                {job.status}
                              </div>

                              <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
                                <div>
                                  <h4 className="text-xl md:text-2xl font-black text-slate-900 leading-tight mb-2 group-hover:text-indigo-900 transition-colors">{job.title}</h4>
                                  <div className="flex flex-wrap gap-3 items-center text-xs font-bold text-slate-500">
                                    <span className="flex items-center gap-1"><FaBriefcase className="text-slate-300" /> {job.company}</span>
                                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                    <span>{job.location}</span>
                                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                    <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                                  </div>

                                  {job.status === 'Rejected' && job.adminRemarks && (
                                    <div className="mt-4 p-3 bg-red-50 border-l-4 border-red-400 rounded-r-lg">
                                      <p className="text-xs text-red-700 font-bold">Admin Remarks: {job.adminRemarks}</p>
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center gap-3">
                                  <button onClick={() => handleEditJob(job)} className="px-5 py-2.5 bg-slate-50 text-slate-600 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-900 hover:text-white transition-all">
                                    Edit
                                  </button>

                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )
              }

              {
                activeTab === "batch" && (
                  <div className="animate-fade-in w-full pb-8">
                    <BatchGroup userProfile={userProfile} />
                  </div>
                )
              }

              {
                activeTab === "inbox" && (
                  <div className="flex flex-col gap-8 animate-fade-in">


                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 w-full">
                      {/* Column 1: Inbox */}
                      <div className="flex flex-col h-full">
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
                          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h3 className="m-0 text-lg flex items-center gap-3 text-slate-800 font-bold">
                              <span className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-sm"><FaEnvelope /></span>
                              Inbox
                            </h3>
                            <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs font-bold">{messages.length}</span>
                          </div>
                          <div className="p-6 flex flex-col gap-4 max-h-[600px] overflow-y-auto custom-scrollbar bg-slate-50 h-full">
                            {messages.length === 0 ? (
                              <div className="flex flex-col items-center justify-center h-48 opacity-50">
                                <FaEnvelope className="text-4xl mb-3 text-slate-300" />
                                <p className="text-slate-500 font-medium">No messages received yet.</p>
                              </div>
                            ) : (
                              messages.map((msg, index) => (
                                <div key={msg.id || index} className="group p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col gap-3">
                                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 rounded-l-full"></div>

                                  {/* Header */}
                                  <div className="flex justify-between items-start pl-2">
                                    <div className="flex flex-col">
                                      <strong className="text-slate-800 text-lg font-black leading-tight">
                                        {msg.subject || (msg.content.match(/^\[(.*?)\]/) ? msg.content.match(/^\[(.*?)\]/)[1] : 'Announcement')}
                                      </strong>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                        From: {msg.sender || "Admin"}
                                      </span>
                                    </div>
                                    <span className="shrink-0 text-[0.65rem] uppercase font-bold tracking-wider text-slate-400 bg-slate-100 px-2 py-1 rounded ml-2">
                                      {new Date(msg.date).toLocaleDateString()}
                                    </span>
                                  </div>

                                  {/* Body */}
                                  <p className="m-0 text-slate-600 leading-relaxed pl-2 text-sm whitespace-pre-wrap">
                                    {msg.content.replace(/^\[.*?\]\s*/, '')}
                                  </p>

                                  {/* Footer */}
                                  <div className="pl-2 mt-2 pt-2 border-t border-slate-50 flex items-center justify-between">
                                    {/* Attachment */}
                                    <div>
                                      {msg.documentPath && (
                                        <a
                                          href={`${API_URL}/uploads/${encodeURIComponent((msg.documentPath).split(/[\\/]/).pop())}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <FaPaperclip className="inline-block mr-1" /> {msg.originalFileName || "Attachment"}
                                        </a>
                                      )}
                                    </div>

                                    {/* View Button */}
                                    <button
                                      onClick={(e) => { e.stopPropagation(); setViewingMessage(msg); }}
                                      className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-black transition-all shadow-md active:scale-95"
                                    >
                                      View Details
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Column 2: News Updates */}
                      <div className="flex flex-col h-full">
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
                          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h3 className="m-0 text-lg flex items-center gap-3 text-slate-800 font-bold">
                              <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm"><FaNewspaper /></span>
                              News
                            </h3>
                            <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs font-bold">{news.length}</span>
                          </div>
                          <div className="p-6 flex flex-col gap-4 max-h-[600px] overflow-y-auto custom-scrollbar bg-slate-50 h-full">
                            {news.length === 0 ? (
                              <div className="flex flex-col items-center justify-center h-48 opacity-50">
                                <FaNewspaper className="text-4xl mb-3 text-slate-300" />
                                <p className="text-slate-500 font-medium">No news updates.</p>
                              </div>
                            ) : (
                              news.map((item, index) => (
                                <div key={item.id || index} className="group p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden cursor-pointer" onClick={() => setActiveTab("overview")}>
                                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 rounded-l-full"></div>
                                  <div className="flex justify-between items-start mb-2 pl-2">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-blue-500 bg-blue-50 px-2 py-1 rounded">{item.category}</span>
                                    <span className="text-[0.7rem] uppercase font-bold tracking-wider text-slate-400">{item.date}</span>
                                  </div>
                                  <h4 className="text-sm font-bold text-slate-900 leading-tight mb-1 pl-2">{item.title}</h4>
                                  <p className="m-0 text-slate-500 leading-relaxed pl-2 text-xs line-clamp-2">
                                    {item.content}
                                  </p>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); setViewingNews(item); }}
                                    className="mt-3 ml-2 px-3 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-blue-100 transition-colors"
                                  >
                                    View Details
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Column 3: Sent History */}
                      <div className="flex flex-col h-full">
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
                          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h3 className="m-0 text-lg flex items-center gap-3 text-slate-800 font-bold">
                              <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm"><FaEnvelope /></span>
                              Sent History
                            </h3>
                            <span className="bg-slate-200 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">{sentMessages.length}</span>
                          </div>
                          <div className="p-6 flex flex-col gap-4 max-h-[600px] overflow-y-auto custom-scrollbar bg-slate-50 h-full">
                            {sentMessages.length === 0 ? (
                              <div className="flex flex-col items-center justify-center h-48 opacity-50">
                                <FaEnvelope className="text-4xl mb-3 text-slate-300" />
                                <p className="text-slate-500 font-medium">No sent messages.</p>
                              </div>
                            ) : (
                              sentMessages.map((msg, index) => (
                                <div key={msg.id || msg._id || index} className="group p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all">
                                  {editingMessage && editingMessage.id === (msg.id || msg._id) ? (
                                    <div className="flex flex-col gap-3">
                                      {/* Subject Edit Input */}
                                      <input
                                        type="text"
                                        className="w-full p-3 border border-indigo-300 ring-2 ring-indigo-50 rounded-xl text-slate-800 font-bold focus:outline-none placeholder-slate-400"
                                        placeholder="Reason / Subject"
                                        value={editingMessage.subject || ""}
                                        onChange={(e) => setEditingMessage({ ...editingMessage, subject: e.target.value })}
                                      />
                                      <textarea
                                        className="w-full p-3 border border-indigo-300 ring-2 ring-indigo-100 rounded-xl resize-y text-slate-800 focus:outline-none"
                                        rows="3"
                                        value={editingMessage.content}
                                        onChange={(e) => setEditingMessage({ ...editingMessage, content: e.target.value })}
                                      />
                                      <div className="flex flex-col gap-2 mt-2">
                                        <label className="text-[10px] font-bold text-indigo-500 uppercase">Change Attachment (Optional)</label>
                                        <input
                                          type="file"
                                          ref={editingMessageFileRef}
                                          onChange={(e) => setEditingMessageFile(e.target.files[0])}
                                          className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 hover:file:scale-105 file:transition-transform file:duration-200"
                                        />
                                        {editingMessageFile && (
                                          <span className="text-[10px] text-green-600 font-bold animate-fade-in flex items-center gap-1 mt-1">
                                            <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                                            Selected: {editingMessageFile.name}
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex gap-2 justify-end mt-2">
                                        <button className="px-4 py-2 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 text-xs transition-colors" onClick={() => { setEditingMessage(null); setEditingMessageFile(null); }}>Cancel Process</button>
                                        <button
                                          className={`px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 text-xs transition-colors ${isUpdatingMessage ? 'btn-loading' : ''}`}
                                          onClick={() => handleUpdateMessage().then(() => { if (editingMessageFileRef.current) editingMessageFileRef.current.value = ""; })}
                                          disabled={isUpdatingMessage}
                                        >
                                          Save Changes
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <div className="flex justify-between items-start mb-3">
                                        <div>
                                          <span className="inline-block bg-indigo-50 text-indigo-700 text-[0.7rem] font-bold px-2 py-0.5 rounded mb-1">TO: ADMIN</span>
                                          {msg.subject && (
                                            <h4 className="text-sm font-black text-slate-900 leading-tight mb-2 mt-1">
                                              Subject: {msg.subject}
                                            </h4>
                                          )}
                                          <p className="m-0 text-slate-700 leading-relaxed text-sm font-medium whitespace-pre-wrap">{msg.content}</p>

                                          {/* Attachment Link */}
                                          {(msg.documentPath) && (
                                            <div className="mt-2">
                                              <a
                                                href={`${API_URL}/uploads/${encodeURIComponent((msg.documentPath || "").split(/[\\/]/).pop())}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 hover:bg-slate-200 transition-colors"
                                              >
                                                Attachment: {msg.originalFileName || "Document"}
                                              </a>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                      <div className="flex justify-between items-center border-t border-slate-100 pt-3 mt-2">
                                        <small className="text-xs text-slate-400 font-bold">{new Date(msg.date).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</small>
                                        <div className="flex gap-2">
                                          <button
                                            className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors"
                                            onClick={() => setEditingMessage({ id: msg.id || msg._id, content: msg.content })}
                                          >
                                            Edit
                                          </button>
                                          <button
                                            className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors"
                                            onClick={() => handleDeleteMessage(msg.id || msg._id)}
                                          >
                                            Delete
                                          </button>
                                        </div>
                                      </div>
                                    </>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              }

              {activeTab === "details" && (
                <div className="w-full animate-fade-in">
                  <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden transition-all hover:shadow-2xl">

                    {/* Gradient Header Section */}
                    <div className="relative bg-gradient-to-br from-indigo-600 to-blue-700 p-8 md:p-10">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                      <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-800/30 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

                      <div className="flex flex-col md:flex-row items-center md:items-end gap-8 relative z-10">
                        {/* Avatar */}
                        <div className="w-32 h-32 md:w-40 md:h-40 rounded-[2rem] p-1.5 bg-white/20 backdrop-blur-md shadow-2xl border border-white/30 shrink-0 hover:scale-105 transition-transform duration-500">
                          <img
                            src={userProfile.profilePhoto || "https://via.placeholder.com/300?text=No+Photo"}
                            alt="Profile"
                            className="w-full h-full rounded-[1.5rem] object-cover border-2 border-white/50"
                            onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/300?text=User" }}
                          />
                        </div>

                        {/* Name & Identity */}
                        <div className="text-center md:text-left flex-1">
                          <p className="text-indigo-200 font-black uppercase tracking-[0.25em] text-[10px] mb-2">Alumni Profile</p>
                          <h2 className="text-3xl md:text-4xl font-black text-white leading-tight drop-shadow-lg">{userProfile.name || "Alumni Member"}</h2>
                          <p className="text-indigo-100 font-bold text-sm mt-2 opacity-90">{userProfile.Department || "Department not set"}</p>
                          <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-4">
                            <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-sm border border-white/20">
                              Roll: {userProfile.roll || "N/A"}
                            </span>
                            <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-sm border border-white/20">
                              Batch {userProfile.year || "N/A"}
                            </span>
                          </div>
                        </div>

                        {/* Edit Button */}
                        <button
                          onClick={() => setActiveTab("settings")}
                          className="shrink-0 px-6 py-3 bg-white text-indigo-700 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-50 transition-all shadow-xl active:scale-95 flex items-center gap-2 group"
                        >
                          <FaCog className="group-hover:rotate-90 transition-transform duration-300" /> Edit Profile
                        </button>
                      </div>
                    </div>

                    {/* Info Grid Section */}
                    <div className="p-8 md:p-10">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
                        {[
                          { label: "Email Address", value: userProfile.email, icon: <FaEnvelope /> },
                          { label: "Phone Number", value: userProfile.Phone, icon: <FaMapMarkerAlt /> },
                          { label: "Year of Admission", value: userProfile.year, icon: <FaCalendarAlt /> },
                          { label: "Graduation Year", value: userProfile.graduationYear, icon: <FaCalendarAlt /> },
                          { label: "Current District", value: userProfile.district, icon: <FaMapMarkerAlt /> },
                          { label: "Resident State", value: userProfile.state, icon: <FaMapMarkerAlt /> },
                        ].map((item, idx) => (
                          <div key={idx} className="group p-5 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-100 transition-all">
                            <label className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black flex items-center gap-2 mb-2">
                              <span className="text-indigo-400">{item.icon}</span> {item.label}
                            </label>
                            <p className="text-sm font-black text-slate-800 truncate">{item.value || "—"}</p>
                          </div>
                        ))}
                      </div>

                      {/* Address — Full Width */}
                      <div className="mt-6 p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-100 transition-all">
                        <label className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black flex items-center gap-2 mb-3">
                          <FaMapMarkerAlt className="text-indigo-400" /> Permanent Mailing Address
                        </label>
                        <p className="text-sm font-bold text-slate-700 leading-relaxed italic">
                          {userProfile.Address || "No permanent address on file."}
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
              )}


              {activeTab === "settings" && (
                <div className="w-full mt-5 animate-fade-in pb-10">
                  <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
                    <div className="p-8 md:p-10 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center shadow-lg transform -rotate-3"><FaCog /></div>
                        <div>
                          <h3 className="text-xl font-black text-slate-900 m-0 leading-tight">Identity & Vault</h3>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Configure your alumni credentials</p>
                        </div>
                      </div>
                      {!isEditing && (
                        <button
                          className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-[10px] rounded-xl transition-all shadow-xl hover:shadow-indigo-200 active:scale-95"
                          onClick={() => setIsEditing(true)}
                        >
                          Unlock Editing
                        </button>
                      )}
                    </div>

                    <div className="p-8 md:p-12">
                      {isEditing ? (
                        <div className="space-y-12">
                          {/* Image Upload Section */}
                          <div className="flex flex-col md:flex-row items-center gap-10 p-8 bg-indigo-50/30 rounded-[2rem] border border-indigo-100/50">
                            <div className="group relative">
                              <div className="w-32 h-32 rounded-[2rem] overflow-hidden border-4 border-white shadow-2xl relative">
                                <img
                                  src={selectedImage ? URL.createObjectURL(selectedImage) : (userProfile.profilePhoto || "https://via.placeholder.com/150?text=User")}
                                  alt="Preview"
                                  className="w-full h-full object-cover"
                                  onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/150?text=Profile" }}
                                />
                              </div>
                              <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-indigo-600 text-white rounded-xl shadow-lg border border-white flex items-center justify-center cursor-pointer hover:bg-black transition-all group-hover:scale-110">
                                <FaUpload size={14} />
                                <input
                                  type="file"
                                  onChange={(e) => setSelectedImage(e.target.files[0])}
                                  className="hidden"
                                />
                              </label>
                            </div>
                            <div className="text-center md:text-left">
                              <h4 className="text-lg font-black text-slate-800 m-0">Signature Photo</h4>
                              <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mt-1">PNG, JPG up to 5MB. Recommended square.</p>
                              {selectedImage && (
                                <span className="inline-block mt-3 px-3 py-1 bg-white text-[10px] font-mono font-bold text-indigo-600 rounded-lg border border-indigo-100 animate-pulse">
                                  Selected: {selectedImage.name}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                            {[
                              { label: "Full Name", key: "name", type: "text" },
                              { label: "Phone Number", key: "Phone", type: "text" },
                              { label: "Year of Admission", key: "year", type: "number" },
                              { label: "Year of Graduation", key: "graduationYear", type: "number" },
                              { label: "Roll Number", key: "roll", type: "text" },
                              { label: "Resident District", key: "district", type: "text" },
                              { label: "State", key: "state", type: "text" },
                            ].map((field) => (
                              <div key={field.key} className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{field.label}</label>
                                <input
                                  className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800"
                                  type={field.type}
                                  value={editForm[field.key] || ""}
                                  onChange={e => setEditForm({ ...editForm, [field.key]: e.target.value })}
                                />
                              </div>
                            ))}

                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Academic Department</label>
                              <select
                                className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800 appearance-none"
                                value={editForm.Department || ""}
                                onChange={e => setEditForm({ ...editForm, Department: e.target.value })}
                              >
                                <option value="">Select Branch...</option>
                                {[
                                  "Department of History", "Department of Economics", "Department of Philosophy", "Department of Mathematics",
                                  "Department of Physics", "Department of Chemistry", "Department of Rural Development Science",
                                  "Department of Tamil-Aided", "Department of English-Aided", "Department of Tamil-SF",
                                  "Department of English-SF", "Department of Commerce", "Department of Commerce with Computer Applications",
                                  "Department of Business Administration", "Department of Information Technology and Management",
                                  "Department of Physical Education", "Department of Computer Science and Applications",
                                  "Department of Food Science and Technology"
                                ].map(dept => <option key={dept} value={dept}>{dept}</option>)}
                              </select>
                            </div>

                            <div className="md:col-span-2 space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Permanent Address</label>
                              <textarea
                                className="w-full p-6 bg-slate-50 border border-transparent rounded-[2rem] focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800 resize-none"
                                rows="3"
                                value={editForm.Address || ""}
                                onChange={e => setEditForm({ ...editForm, Address: e.target.value })}
                                placeholder="Enter your full postal address here..."
                              ></textarea>
                            </div>
                          </div>

                          <div className="flex flex-col md:flex-row gap-4 pt-6">
                            <button
                              className="flex-1 py-5 bg-slate-100 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-all transform active:scale-95"
                              onClick={() => { setIsEditing(false); setEditForm(userProfile); setSelectedImage(null); }}
                              disabled={isUpdatingProfile}
                            >
                              Discard Changes
                            </button>
                            <button
                              className={`flex-1 py-5 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 transform active:scale-95 flex items-center justify-center gap-3 ${isUpdatingProfile ? 'btn-loading' : ''}`}
                              onClick={handleUpdateProfile}
                              disabled={isUpdatingProfile}
                            >
                              <FaCheckCircle size={14} /> Commit Updates
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-12">
                          <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100 flex items-center gap-8 group">
                            <div className="w-20 h-20 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                              <FaUserCircle size={32} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">Authenticated Email</p>
                              <h4 className="text-xl font-black text-slate-800 m-0 break-all">{userProfile.email}</h4>
                              <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 bg-green-50 text-green-600 rounded text-[9px] font-black uppercase tracking-widest border border-green-100">
                                <FaCheckCircle size={8} /> Verified Account
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
                            {[
                              { label: "Identity", value: userProfile.name, sub: "Full Name" },
                              { label: "Academy", value: userProfile.Department, sub: "Department" },
                              { label: "Batch", value: `${userProfile.year} - ${userProfile.graduationYear}`, sub: "Academic Years" },
                              { label: "Contact", value: userProfile.Phone, sub: "Phone" },
                              { label: "ID Code", value: userProfile.roll, sub: "Registration Number" },
                              { label: "Geolocation", value: `${userProfile.district}, ${userProfile.state}`, sub: "Location" },
                            ].map((item, idx) => (
                              <div key={idx} className="p-4 border-l-2 border-slate-100 hover:border-indigo-500 transition-colors">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.sub}</p>
                                <p className="text-sm font-black text-slate-800 truncate">{item.value || "N/A"}</p>
                              </div>
                            ))}
                          </div>

                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div >
          </main >
        </div >
      </div >

      {/* Message Details Modal */}
      {viewingMessage && (
        <div className="fixed inset-0 z-[5000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setViewingMessage(null)}>
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden relative border border-slate-100 transform scale-100 transition-all" onClick={e => e.stopPropagation()}>
            <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 m-0 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm shadow-inner"><FaEnvelope /></span>
                Message Details
              </h3>
              <button
                onClick={() => setViewingMessage(null)}
                className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors font-bold shadow-sm"
              >
                <FaTimes />
              </button>
            </div>
            <div className="p-6 md:p-8 space-y-6">

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-1 block">From / Inputs Name</label>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-black text-sm uppercase">
                    {(viewingMessage.sender || "Admin").charAt(0)}
                  </div>
                  <div>
                    <p className="text-base font-black text-slate-800 leading-none">{viewingMessage.sender || "System Admin"}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      {new Date(viewingMessage.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                </div>
              </div>

              {viewingMessage.subject && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-1 block">Reason / Subject</label>
                  <div className="text-base font-black text-slate-900 bg-slate-50 p-4 rounded-2xl border border-slate-100 italic">
                    {viewingMessage.subject}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-1 block">Message Details</label>
                <div className="text-sm font-medium text-slate-700 bg-slate-50 p-5 rounded-2xl border border-slate-100 leading-relaxed max-h-[300px] overflow-y-auto custom-scrollbar whitespace-pre-wrap">
                  {viewingMessage.content}
                </div>
              </div>

              {viewingMessage.documentPath && (
                <div className="pt-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-1 block mb-2">Attachments</label>
                  <a
                    href={`${API_URL}/uploads/${encodeURIComponent((viewingMessage.documentPath).split(/[\\/]/).pop())}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 px-6 py-4 bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-widest rounded-2xl border border-indigo-100 hover:bg-indigo-100 hover:scale-[1.02] transition-all shadow-sm w-full justification-center"
                  >
                    <FaUpload className="text-sm" /> Download Attached File
                  </a>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-slate-100 bg-slate-50/30 flex justify-end">
              <button
                onClick={() => setViewingMessage(null)}
                className="px-8 py-3 bg-slate-900 text-white text-xs font-black uppercase tracking-[0.15em] rounded-2xl hover:bg-black transition-all shadow-lg active:scale-95"
              >
                Close Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* News Details Modal */}
      {viewingNews && (
        <div className="fixed inset-0 z-[5000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setViewingNews(null)}>
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden relative border border-slate-100 transform scale-100 transition-all" onClick={e => e.stopPropagation()}>
            <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 m-0 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-sm shadow-inner"><FaNewspaper /></span>
                News Details
              </h3>
              <button
                onClick={() => setViewingNews(null)}
                className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors font-bold shadow-sm"
              >
                <FaTimes />
              </button>
            </div>
            <div className="p-6 md:p-8 space-y-6">

              <div className="space-y-2">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">{viewingNews.category}</span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{viewingNews.date}</span>
                </div>
                <h2 className="text-2xl font-black text-slate-900 leading-tight">{viewingNews.title}</h2>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-1 block">Content</label>
                <div className="text-sm font-medium text-slate-700 bg-slate-50 p-5 rounded-2xl border border-slate-100 leading-relaxed max-h-[300px] overflow-y-auto custom-scrollbar">
                  {viewingNews.content}
                </div>
              </div>

            </div>
            <div className="p-6 border-t border-slate-100 bg-slate-50/30 flex justify-end">
              <button
                onClick={() => setViewingNews(null)}
                className="px-8 py-3 bg-slate-900 text-white text-xs font-black uppercase tracking-[0.15em] rounded-2xl hover:bg-black transition-all shadow-lg active:scale-95"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default Dashboard;

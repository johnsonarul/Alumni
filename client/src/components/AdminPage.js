import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";
import Navbar from "./Navbar";
import MessageSendPage from "../components/MessageSend";
import {
  FaEnvelope, FaUpload, FaChartPie, FaSearch, FaFilePdf, FaCalendarAlt, FaNewspaper,
  FaUserPlus, FaUserGraduate, FaMapMarkerAlt, FaKey, FaCloudUploadAlt, FaCheckCircle, FaTrash, FaGlobeAsia, FaBriefcase,
  FaCogs, FaPaperPlane, FaInbox, FaUsers, FaEdit, FaTimes, FaGlobe
} from "react-icons/fa";
import { defaultMembers } from "../data/membersData";
import { indianStates, districtsByState } from "../data/locationData";
import AdminBatchView from "./AdminBatchView";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminPage = () => {
  const historyRef = useRef(null);
  const editingMessageFileRef = useRef(null);
  const [activeTab, setActiveTab] = useState("overview"); // Tab state
  const [users, setUsers] = useState([]);

  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [showAlumniModal, setShowAlumniModal] = useState(false);


  // Prevent background scroll when modal is open
  useEffect(() => {
    if (showAlumniModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => { document.body.style.overflow = "auto"; };
  }, [showAlumniModal]);


  // Filters
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [eventAvailableDistricts, setEventAvailableDistricts] = useState([]);

  useEffect(() => {
    if (selectedState) {
      const districts = districtsByState[selectedState] || [];
      setAvailableDistricts(districts.includes("Other") ? districts : [...districts, "Other"]);
      setSelectedDistrict("");
    } else {
      setAvailableDistricts([]);
      setSelectedDistrict("");
    }
  }, [selectedState]);

  // File Upload State
  const [galleryFile, setGalleryFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [imageTitle, setImageTitle] = useState("");
  const [imageLocation, setImageLocation] = useState("");
  const [galleryImages, setGalleryImages] = useState([]);
  const [editingGalleryId, setEditingGalleryId] = useState(null);
  const [galleryEditForm, setGalleryEditForm] = useState({ title: "", location: "" });

  // PDF Upload Metadata
  const [pdfCategory, setPdfCategory] = useState("");
  const [chapterCity, setChapterCity] = useState("");

  // Event State
  const [events, setEvents] = useState([]);
  const [eventForm, setEventForm] = useState({
    title: "", date: "", type: "General", otherType: "", description: "", location: "",
    targetDepartment: "All", targetState: "All", targetDistrict: "All", allowAttendance: true
  });
  const [selectedEventAttendees, setSelectedEventAttendees] = useState([]);
  const [showAttendeesModal, setShowAttendeesModal] = useState(false);
  const [isFetchingAttendees, setIsFetchingAttendees] = useState(false);
  const [attendeeCounts, setAttendeeCounts] = useState({}); // { eventId: count }

  const [news, setNews] = useState([]);
  const [newsForm, setNewsForm] = useState({
    title: "", content: "", category: "General", otherCategory: ""
  });


  useEffect(() => {
    if (eventForm.targetState && eventForm.targetState !== "All") {
      const districts = districtsByState[eventForm.targetState] || [];
      setEventAvailableDistricts(districts.includes("Other") ? districts : [...districts, "Other"]);
    } else {
      setEventAvailableDistricts([]);
    }
  }, [eventForm.targetState]);



  // Messages State
  const [inboxMessages, setInboxMessages] = useState([]);
  const [sentMessages, setSentMessages] = useState([]);
  const [editingMessage, setEditingMessage] = useState(null); // { id, content }
  const [editingMessageFile, setEditingMessageFile] = useState(null);
  const [viewingMessage, setViewingMessage] = useState(null); // For modal

  const [editingNewsId, setEditingNewsId] = useState(null);
  const [newsEditForm, setNewsEditForm] = useState({
    title: "", content: "", category: "", otherCategory: ""
  });

  // Add Member State
  const [memberForm, setMemberForm] = useState({
    name: "", position: "", image: null
  });
  const [members, setMembers] = useState([]);
  const [showMembers, setShowMembers] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", position: "" });

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [historyType, setHistoryType] = useState("");
  const [editingFileId, setEditingFileId] = useState(null);
  const [fileEditForm, setFileEditForm] = useState({ originalName: "", category: "", chapterCity: "", file: null });
  const [isSavingFile, setIsSavingFile] = useState(false);

  // Chapter State
  const [chapters, setChapters] = useState([]);
  const [chapterForm, setChapterForm] = useState({ name: "", description: "", image: null });
  const [editingChapterId, setEditingChapterId] = useState(null);
  const [chapterEditForm, setChapterEditForm] = useState({ name: "", description: "", image: null });

  // Loading States
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [isSavingMember, setIsSavingMember] = useState(false);
  const [isSavingEvent, setIsSavingEvent] = useState(false);
  const [isSavingNews, setIsSavingNews] = useState(false);
  const [isUpdatingMessage, setIsUpdatingMessage] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [isSavingChapter, setIsSavingChapter] = useState(false);
  const [isSavingJob, setIsSavingJob] = useState(false);
  const [isUpdatingJobStatus, setIsUpdatingJobStatus] = useState(false);
  const [siteContent, setSiteContent] = useState({ aboutText: "", aboutImage: "", videoUrl: "", videoFile: "", videoType: "link" });
  const [isSavingAbout, setIsSavingAbout] = useState(false);
  const [isSavingVideo, setIsSavingVideo] = useState(false);
  const [aboutImageFile, setAboutImageFile] = useState(null);
  const [videoUploadFile, setVideoUploadFile] = useState(null);

  // Jobs State
  const [jobRequests, setJobRequests] = useState([]);
  const [jobFilter, setJobFilter] = useState("Pending"); // Pending, Approved, Rejected

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return "";
    if (url.includes("embed/")) return url;
    let videoId = "";
    if (url.includes("v=")) {
      videoId = url.split("v=")[1].split("&")[0];
    } else if (url.includes("youtu.be/")) {
      videoId = url.split("youtu.be/")[1].split("?")[0];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  };

  const handleAddMember = async () => {
    if (!memberForm.name || !memberForm.position) {
      return alert("Name and Position are required");
    }

    setIsAddingMember(true);
    const newMember = {
      id: Date.now(),
      name: memberForm.name,
      position: memberForm.position,
      image: null
    };

    if (memberForm.image) {
      const reader = new FileReader();
      reader.onloadend = () => {
        newMember.image = reader.result; // Base64 string
        const updatedMembers = [...members, newMember];
        setMembers(updatedMembers);
        localStorage.setItem("aacaa_members", JSON.stringify(updatedMembers));
        alert("Member Added Successfully");
        setMemberForm({ name: "", position: "", image: null });
        setIsAddingMember(false);
      };
      reader.onerror = () => {
        alert("Failed to read image");
        setIsAddingMember(false);
      };
      reader.readAsDataURL(memberForm.image);
    } else {
      const updatedMembers = [...members, newMember];
      setMembers(updatedMembers);
      localStorage.setItem("aacaa_members", JSON.stringify(updatedMembers));
      alert("Member Added Successfully");
      setMemberForm({ name: "", position: "", image: null });
      setIsAddingMember(false);
    }
  };

  const handleEditClick = (member) => {
    setEditingId(member.id);
    setEditForm({ name: member.name, position: member.position });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({ name: "", position: "" });
  };

  const handleSaveEdit = (id) => {
    setIsSavingMember(true);
    const updatedMembers = members.map(m => {
      if (m.id === id) {
        return { ...m, name: editForm.name, position: editForm.position };
      }
      return m;
    });
    setMembers(updatedMembers);
    localStorage.setItem("aacaa_members", JSON.stringify(updatedMembers));
    setEditingId(null);
    alert("Member updated successfully");
    setIsSavingMember(false);
  };

  const handleUpdateImage = (id, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const updatedMembers = members.map(m => {
        if (m.id === id) {
          return { ...m, image: reader.result };
        }
        return m;
      });
      setMembers(updatedMembers);
      localStorage.setItem("aacaa_members", JSON.stringify(updatedMembers));
      alert("Image updated successfully");
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteMember = (id) => {
    if (!window.confirm("Are you sure you want to remove this member?")) return;
    const updatedMembers = members.filter(m => m.id !== id);
    setMembers(updatedMembers);
    localStorage.setItem("aacaa_members", JSON.stringify(updatedMembers));
  };


  const navigate = useNavigate();

  // Authentication Check
  useEffect(() => {
    const isAdminLoggedIn = sessionStorage.getItem("isLoggedIn") === "true";
    if (!isAdminLoggedIn) {
      navigate("/admin");
    }
  }, [navigate]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/auth/users`);
        setUsers(response.data);
        setFilteredUsers(response.data);
      } catch (error) {
        console.error("Error fetching alumni records:", error);
      }
    };

    const fetchEvents = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/events`);
        setEvents(response.data);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    const fetchNews = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/news`);
        setNews(response.data);
      } catch (error) {
        console.error("Error fetching news:", error);
      }
    };

    const fetchGallery = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/images`);
        setGalleryImages(response.data);
      } catch (error) {
        console.error("Error fetching gallery:", error);
      }
    };

    const fetchFiles = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/files`);
        setUploadedFiles(response.data);
      } catch (error) {
        console.error("Error fetching files:", error);
      }
    };

    const fetchChapters = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/chapters`);
        setChapters(response.data);
      } catch (error) {
        console.error("Error fetching chapters:", error);
      }
    };

    const loadMembers = () => {
      const storedMembers = localStorage.getItem("aacaa_members");
      if (storedMembers) {
        setMembers(JSON.parse(storedMembers));
      } else {
        setMembers(defaultMembers);
        localStorage.setItem("aacaa_members", JSON.stringify(defaultMembers));
      }
    };

    // Initial Calls
    const fetchJobs = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/jobs/admin/all`);
        setJobRequests(response.data);
      } catch (error) {
        console.error("Error fetching jobs:", error);
      }
    };

    const fetchSiteContent = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/site-content`);
        if (response.data) {
          setSiteContent({
            aboutText: "",
            aboutImage: "",
            videoUrl: "",
            videoFile: "",
            videoType: "link",
            ...response.data
          });
        }
      } catch (error) {
        console.error("Error fetching site content:", error);
      }
    };



    // Initial Calls
    fetchUsers();
    fetchEvents();
    fetchNews();
    fetchGallery();
    fetchFiles();
    fetchChapters();
    loadMembers();
    fetchJobs();
    fetchSiteContent();



  }, []);

  const fetchAdminMessages = async () => {
    try {
      const inboxRes = await axios.get(`${API_URL}/api/messages/Admin`); // Received
      setInboxMessages(inboxRes.data);

      const sentRes = await axios.get(`${API_URL}/api/messages/Admin?type=sent`); // Sent
      setSentMessages(sentRes.data);
    } catch (error) {
      console.error("Error fetching admin messages:", error);
    }
  };

  useEffect(() => {
    fetchAdminMessages();
  }, []);


  const handleAddEvent = async () => {
    if (!eventForm.title || !eventForm.date) return alert("Title and Date are required!");

    // Use otherType if type is "Other"
    const finalEventData = {
      ...eventForm,
      type: eventForm.type === "Other" ? eventForm.otherType : eventForm.type
    };

    if (eventForm.type === "Other" && !eventForm.otherType) {
      return alert("Please specify the event type");
    }

    setIsSavingEvent(true);
    try {
      const response = await axios.post(`${API_URL}/api/events`, finalEventData);
      setEvents([response.data, ...events]);
      setEventForm({
        title: "", date: "", type: "General", otherType: "", description: "", location: "",
        targetDepartment: "All", targetState: "All", targetDistrict: "All", allowAttendance: true
      });
      alert("Event Added and Broadcasted to filtered users Successfully");
    } catch (error) {
      console.error(error);
      alert("Failed to add event");
    } finally {
      setIsSavingEvent(false);
    }
  };

  const fetchAttendees = async (eventId) => {
    setIsFetchingAttendees(true);
    try {
      const response = await axios.get(`${API_URL}/api/events/${eventId}/attendees`);
      setSelectedEventAttendees(response.data);
      // Update the count for this event
      setAttendeeCounts(prev => ({ ...prev, [eventId]: response.data.length }));
      setShowAttendeesModal(true);
    } catch (error) {
      console.error("Error fetching attendees:", error);
      alert("Failed to fetch attendees list");
    } finally {
      setIsFetchingAttendees(false);
    }
  };

  // Fetch all attendee counts when events tab is active
  useEffect(() => {
    if (activeTab === "events" && events.length > 0) {
      events.forEach(async (ev) => {
        try {
          const res = await axios.get(`${API_URL}/api/events/${ev.id}/attendees`);
          setAttendeeCounts(prev => ({ ...prev, [ev.id]: res.data.length }));
        } catch (e) { /* silent */ }
      });
    }
  }, [activeTab, events]);

  const handleDeleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await axios.delete(`${API_URL}/api/events/${id}`);
      setEvents(events.filter(e => e.id !== id));
    } catch (error) {
      console.error(error);
      alert("Failed to delete event");
    }
  };

  const handleAddNews = async () => {
    if (!newsForm.title || !newsForm.content) return alert("Title and Content are required!");

    // Handle Custom Category
    const finalCategory = newsForm.category === "Other" ? newsForm.otherCategory : newsForm.category;
    if (newsForm.category === "Other" && !finalCategory) return alert("Please specify the category");

    const payload = {
      ...newsForm,
      category: finalCategory
    };

    setIsSavingNews(true);
    try {
      const response = await axios.post(`${API_URL}/api/news`, payload);
      setNews([response.data, ...news]);
      setNewsForm({ title: "", content: "", category: "General", otherCategory: "" });
      alert("News Added Successfully");
    } catch (error) {
      console.error(error);
      alert("Failed to add news");
    } finally {
      setIsSavingNews(false);
    }
  };

  const handleDeleteNews = async (id) => {
    if (!window.confirm("Are you sure you want to delete this news item?")) return;
    try {
      await axios.delete(`${API_URL}/api/news/${id}`);
      setNews(news.filter(n => n.id !== id));
      alert("News Deleted Successfully");
    } catch (error) {
      console.error(error);
      alert("Failed to delete news");
    }
  };

  const handleEditNews = (item) => {
    setEditingNewsId(item.id);
    const isStandard = ["General", "Sports", "Academics", "Placement", "Alumni"].includes(item.category);
    setNewsEditForm({
      title: item.title,
      content: item.content,
      category: isStandard ? item.category : "Other",
      otherCategory: isStandard ? "" : item.category
    });
  };

  const handleSaveNewsEdit = async (id) => {
    if (!id) return alert("Error: News ID is missing.");

    const finalCategory = newsEditForm.category === "Other" ? newsEditForm.otherCategory : newsEditForm.category;
    if (newsEditForm.category === "Other" && !finalCategory) return alert("Please specify the category");

    const payload = { ...newsEditForm, category: finalCategory };

    setIsSavingNews(true);
    try {
      const response = await axios.put(`${API_URL}/api/news/${id}`, payload);
      setNews(news.map(n => n.id === id ? response.data : n));
      setEditingNewsId(null);
      alert("News Updated and Broadcasted Successfully");
    } catch (error) {
      console.error("News update error:", error);
      const msg = error.response?.data?.message || error.message;
      alert(`Failed to update news: ${msg}`);
    } finally {
      setIsSavingNews(false);
    }
  };

  /* Message Management */
  const handleDeleteMessage = async (id, type) => {

    if (!id) {
      alert("Error: Message ID is undefined. Cannot delete.");
      return;
    }
    if (!window.confirm("Delete this message?")) return;
    try {
      await axios.delete(`${API_URL}/api/messages/${id}`);

      // Optimistic Update: Remove from UI immediately
      if (type === 'sent') {
        setSentMessages(prev => prev.filter(m => String(m.id || m._id) !== String(id)));
      } else if (type === 'inbox') {
        setInboxMessages(prev => prev.filter(m => String(m.id || m._id) !== String(id)));
      }

      fetchAdminMessages(); // Sync with server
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
      if (editingMessageFile) {
        formData.append("attachment", editingMessageFile);
      }

      await axios.put(`${API_URL}/api/messages/${editingMessage.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      fetchAdminMessages(); // Refresh list from server
      setEditingMessage(null);
      setEditingMessageFile(null);
      alert("Message updated successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to update");
    } finally {
      setIsUpdatingMessage(false);
    }
  };

  // Filter Logic
  useEffect(() => {
    let filtered = users;
    if (selectedDepartment) {
      filtered = filtered.filter(u => u.Department === selectedDepartment);
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(u =>
        (u.name && u.name.toLowerCase().includes(query)) ||
        (u.roll && u.roll.toLowerCase().includes(query))
      );
    }
    if (selectedState) {
      filtered = filtered.filter(u => u.state === selectedState);
    }
    if (selectedDistrict) {
      filtered = filtered.filter(u => u.district === selectedDistrict);
    }
    setFilteredUsers(filtered);
  }, [selectedDepartment, searchQuery, users, selectedState, selectedDistrict]);


  const handleFileUpload = (e, type) => {
    if (type === 'gallery') setGalleryFile(e.target.files[0]);
    else setPdfFile(e.target.files[0]);
  };

  const uploadGalleryImage = async () => {
    if (!galleryFile) return alert("Select an image file first.");
    if (!imageTitle) return alert("Please provide a title/description.");

    setIsUploadingGallery(true);
    const formData = new FormData();
    formData.append("file", galleryFile);
    formData.append("title", imageTitle);
    formData.append("location", imageLocation || "Campus"); // Default location if empty

    try {
      await axios.post(`${API_URL}/api/upload-gallery`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Gallery Image Uploaded Successfully!");
      setGalleryFile(null);
      setImageTitle("");
      setImageLocation("");

      // Refresh Gallery
      const response = await axios.get(`${API_URL}/api/images`);
      setGalleryImages(response.data);

      // Auto-switch history and scroll
      setHistoryType("Gallery");
      setTimeout(() => {
        historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err) {
      console.error(err);
      alert("Image Upload Failed");
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleDeleteGalleryImage = async (id) => {
    if (!window.confirm("Delete this image from gallery?")) return;
    try {
      await axios.delete(`${API_URL}/api/images/${id}`);
      setGalleryImages(galleryImages.filter(img => img.id !== id));
      alert("Image deleted");
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleReplaceGalleryImage = async (id, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.put(`${API_URL}/api/images/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Image Replaced Successfully!");
      // Refresh
      const response = await axios.get(`${API_URL}/api/images`);
      setGalleryImages(response.data);
    } catch (err) {
      console.error(err);
      alert("Replace failed");
    }
  };

  const handleSaveGalleryEdit = async (id) => {
    try {
      await axios.put(`${API_URL}/api/images/${id}`, galleryEditForm);
      alert("Gallery details updated successfully!");
      setEditingGalleryId(null);
      // Refresh
      const response = await axios.get(`${API_URL}/api/images`);
      setGalleryImages(response.data);
    } catch (err) {
      console.error(err);
      alert("Update failed");
    }
  };

  const uploadPdf = async () => {
    if (!pdfFile) return alert("Select a PDF file first.");
    if (!pdfCategory) return alert("Please select a category.");
    if (pdfCategory === "chapter" && !chapterCity) return alert("Please enter a Chapter City Name.");

    setIsUploadingPdf(true);
    const formData = new FormData();
    formData.append("file", pdfFile);
    formData.append("category", pdfCategory);
    formData.append("chapterCity", chapterCity);

    try {
      await axios.post(`${API_URL}/api/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const categoryToShow = pdfCategory;
      alert(`PDF Uploaded Successfully! Document added to ${categoryToShow} section.`);
      setHistoryType(categoryToShow); // Automatically switch to the correct history view
      setPdfFile(null);
      setPdfCategory("");
      setChapterCity("");

      // Refresh Files
      const res = await axios.get(`${API_URL}/api/files`);
      setUploadedFiles(res.data);

      // Scroll to history
      setTimeout(() => {
        historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err) {
      console.error(err);
      alert("PDF Upload Failed: " + (err.response?.data?.error || err.message));
    } finally {
      setIsUploadingPdf(false);
    }
  };

  const handleDeleteFile = async (id) => {
    if (!window.confirm("Delete this document?")) return;
    try {
      await axios.delete(`${API_URL}/api/files/${id}`);
      setUploadedFiles(uploadedFiles.filter(f => f.id !== id));
      alert("Document deleted");
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleEditFile = (file) => {
    setEditingFileId(file.id);
    setFileEditForm({
      originalName: file.originalName,
      category: file.category,
      chapterCity: file.chapterCity || "",
      file: null
    });
  };

  const handleSaveFileEdit = async (id) => {
    if (!id) return;
    setIsSavingFile(true);
    const formData = new FormData();
    formData.append("category", fileEditForm.category);
    formData.append("chapterCity", fileEditForm.chapterCity);
    formData.append("originalName", fileEditForm.originalName);
    if (fileEditForm.file) {
      formData.append("file", fileEditForm.file);
    }

    try {
      const response = await axios.put(`${API_URL}/api/files/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setUploadedFiles(uploadedFiles.map(f => f.id === id ? response.data.file : f));
      setEditingFileId(null);
      alert("Document updated successfully");
    } catch (err) {
      console.error(err);
      alert("Update failed: " + (err.response?.data?.error || err.message));
    } finally {
      setIsSavingFile(false);
    }
  };

  // Chapter Handlers
  const handleAddChapter = async () => {
    if (!chapterForm.name || !chapterForm.description) return alert("Name and Description are required!");

    setIsSavingChapter(true);
    const formData = new FormData();
    formData.append("name", chapterForm.name);
    formData.append("description", chapterForm.description);
    if (chapterForm.image) {
      formData.append("image", chapterForm.image);
    }

    try {
      const response = await axios.post(`${API_URL}/api/chapters`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setChapters([response.data, ...chapters]);
      setChapterForm({ name: "", description: "", image: null });
      alert("Chapter Added Successfully");
    } catch (error) {
      console.error(error);
      alert("Failed to add chapter");
    } finally {
      setIsSavingChapter(false);
    }
  };

  const handleDeleteChapter = async (id) => {
    if (!window.confirm("Are you sure you want to delete this chapter?")) return;
    try {
      await axios.delete(`${API_URL}/api/chapters/${id}`);
      setChapters(chapters.filter(c => c.id !== id));
      alert("Chapter Deleted Successfully");
    } catch (error) {
      console.error(error);
      alert("Failed to delete chapter");
    }
  };

  const handleEditChapter = (chapter) => {
    setEditingChapterId(chapter.id);
    setChapterEditForm({ name: chapter.name, description: chapter.description, image: null });
  };



  const handleSaveChapterEdit = async (id) => {
    setIsSavingChapter(true);
    const formData = new FormData();
    formData.append("name", chapterEditForm.name);
    formData.append("description", chapterEditForm.description);
    if (chapterEditForm.image) {
      formData.append("image", chapterEditForm.image);
    }

    try {
      const response = await axios.put(`${API_URL}/api/chapters/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setChapters(chapters.map(c => c.id === id ? response.data.chapter : c));
      setEditingChapterId(null);
      alert("Chapter Updated Successfully");
    } catch (error) {
      console.error(error);
      alert("Failed to update chapter");
    } finally {
      setIsSavingChapter(false);
    }
  };

  /* Job Management Functions */
  const [adminJobForm, setAdminJobForm] = useState({
    title: "", company: "", description: "", skills: "", experienceLevel: "Entry Level",
    location: "", applyLink: "", contactEmail: "", jobType: "Full-time", deadline: ""
  });
  const [editingJobId, setEditingJobId] = useState(null);
  const [editingJobForm, setEditingJobForm] = useState({});

  const handleAdminAddJob = async () => {
    if (!adminJobForm.title || !adminJobForm.company || !adminJobForm.description || !adminJobForm.location) {
      return alert("Please fill in all required fields (Title, Company, Description, Location).");
    }

    setIsSavingJob(true);
    const payload = { ...adminJobForm, postedBy: "Admin", status: "Approved" }; // Admin jobs are auto-approved

    try {
      const response = await axios.post(`${API_URL}/api/jobs/create`, payload);
      setJobRequests([response.data, ...jobRequests]);
      setAdminJobForm({
        title: "", company: "", description: "", skills: "", experienceLevel: "Entry Level",
        location: "", applyLink: "", contactEmail: "", jobType: "Full-time", deadline: ""
      });
      alert("Job Posted Successfully!");
    } catch (error) {
      console.error(error);
      alert("Failed to post job");
    } finally {
      setIsSavingJob(false);
    }
  };

  const handleJobStatus = async (id, status) => {
    let remarks = "";
    if (status === "Rejected") {
      remarks = prompt("Enter remarks for rejection:");
      if (remarks === null) return; // Cancelled
    }

    setIsUpdatingJobStatus(true);
    try {
      await axios.put(`${API_URL}/api/jobs/admin/status/${id}`, { status, adminRemarks: remarks });

      // Update local state
      setJobRequests(jobRequests.map(job =>
        job.id === id ? { ...job, status, adminRemarks: remarks } : job
      ));
      alert(`Job ${status} successfully`);
    } catch (error) {
      console.error(error);
      alert("Failed to update job status");
    } finally {
      setIsUpdatingJobStatus(false);
    }
  };

  const handleSaveAboutContent = async () => {
    setIsSavingAbout(true);
    try {
      let aboutImageUrl = siteContent.aboutImage;
      if (aboutImageFile) {
        const formData = new FormData();
        formData.append("file", aboutImageFile);
        const res = await axios.post(`${API_URL}/api/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        if (res.data && res.data.file) {
          aboutImageUrl = res.data.file.filename;
        }
      }
      const payload = { ...siteContent, aboutImage: aboutImageUrl };
      await axios.put(`${API_URL}/api/site-content`, payload);
      setSiteContent(prev => ({ ...prev, aboutImage: aboutImageUrl }));
      alert("About section updated successfully");
      setAboutImageFile(null);
    } catch (error) {
      console.error("Error saving about content:", error);
      alert("Failed to save about content");
    } finally {
      setIsSavingAbout(false);
    }
  };

  const handleSaveVideoContent = async () => {
    setIsSavingVideo(true);
    try {
      let videoFilePath = siteContent.videoFile;
      if (siteContent.videoType === "file" && videoUploadFile) {
        const formData = new FormData();
        formData.append("file", videoUploadFile);
        const res = await axios.post(`${API_URL}/api/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        if (res.data && res.data.file) {
          videoFilePath = res.data.file.filename;
        }
      }
      const payload = { ...siteContent, videoFile: videoFilePath };
      await axios.put(`${API_URL}/api/site-content`, payload);
      setSiteContent(prev => ({ ...prev, videoFile: videoFilePath }));
      alert("Video content updated successfully");
      setVideoUploadFile(null);
    } catch (error) {
      console.error("Error saving video content:", error);
      alert("Failed to save video content");
    } finally {
      setIsSavingVideo(false);
    }
  };

  const handleAdminDeleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this job?")) return;
    try {
      await axios.delete(`${API_URL}/api/jobs/${id}`);
      setJobRequests(jobRequests.filter(j => j.id !== id));
      alert("Job deleted");
    } catch (error) {
      alert("Failed to delete job");
    }
  };



  const handleAdminSaveJob = async (id) => {
    setIsSavingJob(true);
    try {
      await axios.put(`${API_URL}/api/jobs/update/${id}`, editingJobForm);
      setJobRequests(jobRequests.map(j => j.id === id ? { ...j, ...editingJobForm } : j));
      setEditingJobId(null);
      alert("Job updated successfully");
    } catch (error) {
      console.error(error);
      alert("Failed to update job");
    } finally {
      setIsSavingJob(false);
    }
  };

  const handleAdminEditJob = (job) => {
    setEditingJobId(job.id);
    setEditingJobForm({ title: job.title, company: job.company, description: job.description });
  };

  const SidebarItem = ({ id, icon, label }) => (
    <div
      className={`flex items-center justify-center w-[50px] md:w-[60px] h-[45px] md:h-[50px] rounded-xl cursor-pointer transition-all duration-300 relative group transform hover:scale-110 active:scale-90 ${activeTab === id
        ? "bg-white text-black shadow-lg scale-110 md:scale-105"
        : "text-gray-400 hover:bg-white/10 hover:text-white"
        }`}
      onClick={() => setActiveTab(id)}
      title={label}
    >
      <span className="text-xl md:text-2xl">{icon}</span>
    </div>
  );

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

  const dynamicChartData = React.useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      return d;
    });

    return last7Days.map(date => {
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const registrations = users.filter(u => {
        const uDate = new Date(u.createdAt || Date.now());
        return uDate >= date && uDate < nextDate;
      }).length;

      const activeRequests = jobRequests.filter(j => {
        const jDate = new Date(j.createdAt || Date.now());
        return jDate >= date && jDate < nextDate;
      }).length + sentMessages.filter(m => {
        const mDate = new Date(m.createdAt || Date.now());
        return mDate >= date && mDate < nextDate;
      }).length;

      const newPosts = events.filter(e => {
        const eDate = new Date(e.createdAt || Date.now());
        return eDate >= date && eDate < nextDate;
      }).length + news.filter(n => {
        const nDate = new Date(n.createdAt || Date.now());
        return nDate >= date && nDate < nextDate;
      }).length;

      return {
        name: dayName,
        registrations,
        activeRequests,
        newPosts
      };
    });
  }, [users, jobRequests, sentMessages, events, news]);

  return (
    <>
      <Navbar isAdminPanel={true} />
      <div className="min-h-screen bg-slate-50 text-slate-900 pt-20 font-sans overflow-x-hidden">
        <div className="flex flex-col md:flex-row pt-6 pb-24 md:pb-16 w-full px-4 md:px-8 gap-8">


          {/* Sidebar */}
          {/* Responsive Sidebar / Bottom Bar */}
          <aside className="fixed bottom-0 left-0 w-full md:fixed md:top-[110px] md:left-8 md:w-[90px] bg-black md:rounded-[2.5rem] shadow-2xl py-6 md:py-10 px-4 flex md:flex-col items-center justify-around md:justify-start h-auto md:h-[calc(100vh-140px)] text-white z-40 border-t md:border-none border-white/10 transition-all duration-300">
            <div className="hidden md:block text-center mb-6 pb-4 border-b border-white/10 w-full">
              <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] opacity-60">Admin</h3>
            </div>

            <div className="flex flex-row md:flex-col gap-4 md:gap-5 flex-1 w-full items-center justify-around md:justify-start overflow-x-auto md:overflow-y-auto no-scrollbar md:pr-1">
              <SidebarItem id="overview" icon={<FaChartPie />} label="Overview" />
              <SidebarItem id="alumni" icon={<FaUserGraduate />} label="Alumni Records" />
              <SidebarItem id="add_member" icon={<FaUserPlus />} label="Manage Members" />
              <SidebarItem id="messages" icon={<FaEnvelope />} label="Messages" />
              <SidebarItem id="events" icon={<FaCalendarAlt />} label="Events" />
              <SidebarItem id="news" icon={<FaNewspaper />} label="News" />
              <SidebarItem id="uploads" icon={<FaUpload />} label="Manage Uploads" />
              <SidebarItem id="chapters" icon={<FaGlobeAsia />} label="Chapters" />
              <SidebarItem id="jobs" icon={<FaBriefcase />} label="Job Approvals" />
              <SidebarItem id="site_content" icon={<FaGlobe />} label="Site Content" />
              <SidebarItem id="batch" icon={<FaUsers />} label="Batch Groups" />
              <div className="h-4 w-full hidden md:block"></div> {/* Spacer for scroll end */}
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col gap-8 md:ml-[110px]">

            {activeTab === "overview" && (
              <div className="animate-[fade-in_0.3s]">
                <h2 className="text-3xl font-extrabold mb-6 text-slate-900 border-l-4 border-black pl-4">Dashboard Overview</h2>

                {/* Primary Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6 mb-8">
                  {/* Alumni Card */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 relative overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all cursor-pointer group" onClick={() => setActiveTab("alumni")}>
                    <div className="absolute top-0 left-0 w-1 h-full bg-black group-hover:w-2 transition-all"></div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-slate-50 rounded-xl text-black group-hover:bg-black group-hover:text-white transition-colors">
                        <FaUserGraduate size={24} />
                      </div>
                      <span className="text-3xl font-black text-slate-900">{users.length}</span>
                    </div>
                    <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Total Alumni</p>
                  </div>

                  {/* Members Card */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 relative overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all cursor-pointer group" onClick={() => setActiveTab("add_member")}>
                    <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600 group-hover:w-2 transition-all"></div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-slate-50 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <FaUserPlus size={24} />
                      </div>
                      <span className="text-3xl font-black text-slate-900">{members.length}</span>
                    </div>
                    <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Association Members</p>
                  </div>

                  {/* Events Card */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 relative overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all cursor-pointer group" onClick={() => setActiveTab("events")}>
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-600 group-hover:w-2 transition-all"></div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-slate-50 rounded-xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <FaCalendarAlt size={24} />
                      </div>
                      <span className="text-3xl font-black text-slate-900">{events.length}</span>
                    </div>
                    <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Upcoming Events</p>
                  </div>

                  {/* News Card */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 relative overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all cursor-pointer group" onClick={() => setActiveTab("news")}>
                    <div className="absolute top-0 left-0 w-1 h-full bg-emerald-600 group-hover:w-2 transition-all"></div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-slate-50 rounded-xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <FaNewspaper size={24} />
                      </div>
                      <span className="text-3xl font-black text-slate-900">{news.length}</span>
                    </div>
                    <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">News Updates</p>
                  </div>

                  {/* Job Approvals Card */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 relative overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all cursor-pointer group" onClick={() => setActiveTab("jobs")}>
                    <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500 group-hover:w-2 transition-all"></div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-slate-50 rounded-xl text-yellow-500 group-hover:bg-yellow-500 group-hover:text-white transition-colors">
                        <FaBriefcase size={24} />
                      </div>
                      <span className="text-3xl font-black text-slate-900">{jobRequests.filter(j => j.status === 'Pending').length}</span>
                    </div>
                    <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Pending Jobs</p>
                  </div>

                  {/* Messages Card */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 relative overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all cursor-pointer group" onClick={() => setActiveTab("messages")}>
                    <div className="absolute top-0 left-0 w-1 h-full bg-violet-600 group-hover:w-2 transition-all"></div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-slate-50 rounded-xl text-violet-600 group-hover:bg-violet-600 group-hover:text-white transition-colors">
                        <FaEnvelope size={24} />
                      </div>
                      <span className="text-3xl font-black text-slate-900">{sentMessages.length}</span>
                    </div>
                    <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Sent Messages</p>
                  </div>
                </div>

                {/* User Interactions Graph */}
                <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm mt-8 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-cyan-500"></div>
                  <div className="flex justify-between items-center mb-6 pl-4">
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                      <FaChartPie className="text-cyan-500" /> User Interactions Trend
                    </h3>
                    <span className="text-[10px] uppercase tracking-widest font-black text-cyan-500 bg-cyan-50 px-3 py-1 rounded-full">Last 7 Days</span>
                  </div>
                  <div style={{ width: '100%', height: 350 }}>
                    <ResponsiveContainer width="99%" height="100%">
                      <LineChart data={dynamicChartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} dy={15} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} dx={-10} />
                        <Tooltip
                          contentStyle={{ borderRadius: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', padding: '12px 16px', fontWeight: 'bold' }}
                          itemStyle={{ fontSize: '13px' }}
                          labelStyle={{ color: '#64748b', fontSize: '12px', marginBottom: '8px' }}
                        />
                        <Line type="monotone" dataKey="registrations" name="New Registrations" stroke="#06b6d4" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                        <Line type="monotone" dataKey="activeRequests" name="Admin Activity" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                        <Line type="monotone" dataKey="newPosts" name="Content Posts" stroke="#8b5cf6" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "add_member" && (
              <div className="animate-[fade-in_0.3s]">
                <h2 className="text-3xl font-extrabold mb-6 text-slate-900 border-l-4 border-black pl-4">Add & Remove Members</h2>
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm mb-8">
                  <h3 className="text-2xl text-slate-900 mt-0 mb-6 font-bold">Member Details</h3>
                  <div className="flex flex-col gap-4">
                    <div className={`border-2 border-dashed rounded-xl p-8 mb-6 transition-all flex flex-col items-center gap-4 relative overflow-hidden ${memberForm.image ? 'border-violet-500 bg-violet-50/50' : 'border-slate-200 bg-slate-50 hover:border-black hover:bg-slate-100'}`}>
                      {memberForm.image && (
                        <div className="absolute top-2 right-2">
                          <button onClick={() => setMemberForm({ ...memberForm, image: null })} className="p-2 bg-white rounded-full shadow-sm text-red-500 hover:bg-red-50 transition-colors" title="Remove"><FaTrash size={12} /></button>
                        </div>
                      )}
                      {memberForm.image ? (
                        <FaCheckCircle size={40} className="text-violet-500 animate-[scale-up_0.2s]" />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-300">
                          <FaUserPlus size={30} />
                        </div>
                      )}

                      <label className="cursor-pointer group flex flex-col items-center">
                        <input type="file" accept="image/*" onChange={e => setMemberForm({ ...memberForm, image: e.target.files[0] })} className="hidden" />
                        <span className="px-6 py-2 rounded-full text-sm font-bold bg-black text-white hover:bg-slate-800 transition-all shadow-md mt-2">
                          {memberForm.image ? 'Change Photo' : 'Choose Member Photo'}
                        </span>
                        {memberForm.image && <span className="mt-2 text-xs font-mono text-black font-bold truncate max-w-[200px]">{memberForm.image.name}</span>}
                      </label>
                    </div>
                    <input type="text" className="w-full p-4 bg-transparent border border-slate-300 rounded-xl focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all" placeholder="Full Name" value={memberForm.name} onChange={e => setMemberForm({ ...memberForm, name: e.target.value })} />
                    <input type="text" className="w-full p-4 bg-transparent border border-slate-300 rounded-xl focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all" placeholder="Position in the College" value={memberForm.position} onChange={e => setMemberForm({ ...memberForm, position: e.target.value })} />
                  </div>
                  <button className={`w-full bg-black text-white p-4 rounded-full font-bold tracking-[0.1em] uppercase text-xs mt-6 hover:bg-slate-800 transition-all shadow-lg transform hover:scale-[1.02] active:scale-95 ${isAddingMember ? "btn-loading" : ""}`} onClick={handleAddMember} disabled={isAddingMember}>Register New Member</button>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="flex justify-between items-center p-6 border-b border-slate-200">
                    <h3 className="text-xl font-bold text-slate-800 m-0">Manage Existing Members</h3>
                    <button className="px-4 py-2 border border-black bg-black text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-all transform hover:scale-105 active:scale-95" onClick={() => setShowMembers(!showMembers)}>
                      {showMembers ? "Hide List" : "Show List"}
                    </button>
                  </div>

                  {showMembers && (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Image</th>
                            <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Name</th>
                            <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Position</th>
                            <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {members.map((m) => {
                            const isEditing = editingId === m.id;
                            return (
                              <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-4">
                                  <div className="flex flex-col items-center gap-2">
                                    {m.image ? (
                                      <img src={m.image} alt={m.name} className="w-10 h-10 rounded-full object-cover shadow-sm"
                                        onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/40" }} />
                                    ) : (
                                      <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-xs text-slate-500">N/A</div>
                                    )}
                                    <label className="text-[10px] text-blue-500 cursor-pointer hover:underline font-semibold uppercase tracking-wide">
                                      Change
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => handleUpdateImage(m.id, e.target.files[0])}
                                      />
                                    </label>
                                  </div>
                                </td>
                                <td className="p-4 text-sm font-medium text-slate-900">
                                  {isEditing ? (
                                    <input
                                      type="text"
                                      className="w-full p-2 border rounded-md"
                                      value={editForm.name}
                                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    />
                                  ) : (
                                    m.name
                                  )}
                                </td>
                                <td className="p-4 text-sm text-slate-600">
                                  {isEditing ? (
                                    <input
                                      type="text"
                                      className="w-full p-2 border rounded-md"
                                      value={editForm.position}
                                      onChange={(e) => setEditForm({ ...editForm, position: e.target.value })}
                                    />
                                  ) : (
                                    m.position
                                  )}
                                </td>
                                <td className="p-4">
                                  {isEditing ? (
                                    <div className="flex gap-2">
                                      <button className={`px-3 py-1 bg-black text-white text-xs rounded-md ${isSavingMember ? "btn-loading" : ""}`} onClick={() => handleSaveEdit(m.id)} disabled={isSavingMember}>Save Changes</button>
                                      <button className="px-3 py-1 border border-slate-300 text-xs rounded-md" onClick={handleCancelEdit}>Cancel Process</button>
                                    </div>
                                  ) : (
                                    <div className="flex gap-2">
                                      <button className="px-3 py-1 border border-slate-300 text-xs rounded-md hover:bg-slate-100" onClick={() => handleEditClick(m)}>Edit Details</button>
                                      <button className="px-3 py-1 bg-red-500 text-white text-xs rounded-md hover:bg-red-600" onClick={() => handleDeleteMember(m.id)}>Remove Entry</button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "alumni" && (
              <div className="animate-[fade-in_0.3s]">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                  <h2 className="text-3xl font-extrabold text-slate-900 border-l-4 border-black pl-4 m-0">Alumni Records</h2>
                  <div className="bg-slate-100 px-4 py-2 rounded-full border border-slate-200">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Members: {users.length}</span>
                  </div>
                </div>

                {/* Enhanced Search & Filter Section */}
                <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm mb-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="space-y-2 lg:col-span-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                        <FaSearch size={10} /> Search Directory
                      </label>
                      <div className="bg-slate-50 rounded-2xl px-5 py-4 flex items-center gap-4 border-2 border-transparent focus-within:border-black focus-within:bg-white transition-all shadow-inner">
                        <FaSearch className="text-slate-300" />
                        <input
                          type="text"
                          placeholder="Search by Name, Roll Number, or Graduation Year..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="bg-transparent border-none w-full outline-none text-slate-800 font-bold placeholder:font-normal placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                        <FaBriefcase size={10} /> Department
                      </label>
                      <select value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)} className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-black transition-all cursor-pointer font-bold text-slate-800 appearance-none">
                        <option value="">All Departments</option>
                        {departments.map((dept, index) => (
                          <option key={index} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                        <FaGlobeAsia size={10} /> Regional State
                      </label>
                      <select value={selectedState} onChange={(e) => setSelectedState(e.target.value)} className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-black transition-all cursor-pointer font-bold text-slate-800 appearance-none">
                        <option value="">All States</option>
                        {indianStates.map((st, index) => (
                          <option key={index} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2 lg:col-span-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                        <FaMapMarkerAlt size={10} /> District
                      </label>
                      <select
                        value={selectedDistrict}
                        onChange={(e) => setSelectedDistrict(e.target.value)}
                        className={`w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-black transition-all cursor-pointer font-bold appearance-none ${!selectedState ? 'text-slate-300 cursor-not-allowed' : 'text-slate-800'}`}
                        disabled={!selectedState}
                      >
                        <option value="">All Districts</option>
                        {availableDistricts.map((dist, index) => (
                          <option key={index} value={dist}>{dist}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-end lg:col-span-3">
                      <button
                        className="group px-8 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all transform active:scale-95 flex items-center gap-3"
                        onClick={() => { setSelectedDepartment(""); setSearchQuery(""); setSelectedState(""); setSelectedDistrict(""); }}
                      >
                        Reset Filters <span className="text-lg rotate-0 group-hover:rotate-180 transition-transform duration-500">↺</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Premium Alumni List Table */}
                <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-2xl relative mb-12">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500"></div>
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                    <h3 className="text-xl font-black text-slate-900 m-0">Directory Records</h3>
                    <div className="flex gap-2">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Database</span>
                    </div>
                  </div>

                  {/* Desktop view */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-100">
                          <th className="p-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Full Name & Roll No</th>
                          <th className="p-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Department</th>
                          <th className="p-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Graduation</th>
                          <th className="p-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Location</th>
                          <th className="p-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Management</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredUsers.length === 0 ? (
                          <tr><td colSpan="5" className="p-20 text-center text-slate-400 font-bold italic">No records matching your search.</td></tr>
                        ) : (
                          filteredUsers.slice(0, 50).map((user) => (
                            <tr key={user._id || user.roll} className="hover:bg-slate-50/50 transition-colors group">
                              <td className="p-6">
                                <div className="flex flex-col">
                                  <span className="text-[1rem] font-black text-slate-900 leading-none">{user.name}</span>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-widest font-mono">{user.roll}</span>
                                </div>
                              </td>
                              <td className="p-6">
                                <div className="flex flex-col">
                                  <span className="text-xs font-bold text-slate-600 uppercase tracking-tight line-clamp-1">{user.Department}</span>
                                  <span className="text-[10px] text-slate-400 font-medium">Batch: {user.year}</span>
                                </div>
                              </td>
                              <td className="p-6">
                                <span className="px-3 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                                  Class of {user.graduationYear || "-"}
                                </span>
                              </td>
                              <td className="p-6">
                                <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-tighter">
                                  <FaMapMarkerAlt size={10} className="text-indigo-300" /> {user.state || "N/A"}{user.district ? `, ${user.district}` : ""}
                                </div>
                              </td>
                              <td className="p-6">
                                <div className="flex gap-2 justify-end">
                                  <button
                                    className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-black hover:shadow-lg transition-all"
                                    onClick={() => { setSelectedAlumni(user); setShowAlumniModal(true); }}
                                  >
                                    Details
                                  </button>
                                  <button
                                    className="p-3 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-50 shadow-sm"
                                    onClick={() => {
                                      if (window.confirm(`Are you sure you want to remove ${user.name}? This cannot be undone.`)) {
                                        axios.delete(`${API_URL}/api/auth/profile/${user.email}`)
                                          .then(() => { alert("Alumni removed successfully"); setUsers(users.filter(u => u.email !== user.email)); setFilteredUsers(filteredUsers.filter(u => u.email !== user.email)); })
                                          .catch(err => { console.error(err); alert("Failed to remove alumni"); });
                                      }
                                    }}
                                  >
                                    <FaTrash size={12} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile View */}
                  <div className="md:hidden flex flex-col divide-y divide-slate-100">
                    {filteredUsers.slice(0, 50).map((user) => (
                      <div key={user._id || user.roll} className="p-6 flex flex-col gap-4 bg-white hover:bg-slate-50 transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex flex-col">
                            <h4 className="font-black text-slate-900 text-lg leading-tight">{user.name}</h4>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 font-mono">{user.roll || "NO ROLL"}</span>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-l-2 border-slate-100 pl-4 py-1">
                          <div>Dept: <span className="text-slate-600 block line-clamp-1">{user.Department}</span></div>
                          <div>Class: <span className="text-slate-600 block">{user.graduationYear || "-"}</span></div>
                        </div>
                        <div className="flex gap-3 mt-2">
                          <button onClick={() => { setSelectedAlumni(user); setShowAlumniModal(true); }} className="flex-1 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all">View Profile</button>
                          <button
                            onClick={() => { if (window.confirm(`Are you sure?`)) { axios.delete(`${API_URL}/api/auth/profile/${user.email}`).then(() => { setUsers(users.filter(u => u.email !== user.email)); setFilteredUsers(filteredUsers.filter(u => u.email !== user.email)); }); } }}
                            className="px-6 py-4 bg-red-50 text-red-500 rounded-2xl transition-all shadow-sm border border-red-100"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-8 text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] bg-slate-50/50 border-t border-slate-100">
                    Showing top {filteredUsers.length > 50 ? 50 : filteredUsers.length} records • End of query
                  </div>
                </div>
              </div>
            )}

            {activeTab === "messages" && (
              <div className="animate-[fade-in_0.3s]">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                  <h2 className="text-3xl font-extrabold text-slate-900 border-l-4 border-black pl-4 m-0">Messages Center</h2>
                  <div className="flex gap-2">
                    <div className="bg-slate-100 px-4 py-2 rounded-full border border-slate-200">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Inbox: {inboxMessages.length}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-10">
                  {/* Compose Section */}
                  <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg transform rotate-3"><FaPaperPlane /></div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900 m-0">Compose New Broadcast</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Send priority alerts to specific departments</p>
                      </div>
                    </div>
                    <div className="p-8">
                      <MessageSendPage onMessageSent={fetchAdminMessages} isInline={true} />
                    </div>
                  </div>

                  {/* Vertical Split for History */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* Inbox Card */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                      <div className="p-8 border-b border-slate-100 bg-white flex justify-between items-center">
                        <h3 className="text-xl font-black text-slate-900 m-0 flex items-center gap-3">
                          <FaInbox className="text-indigo-500" /> Received
                        </h3>
                        <span className="text-[10px] font-black bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full uppercase tracking-widest">Recent Activity</span>
                      </div>
                      <div className="p-4 bg-slate-50/50 flex-1 min-h-[400px]">
                        {inboxMessages.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center p-12 text-center opacity-40">
                            <FaEnvelope size={40} className="mb-4 text-slate-300" />
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Your inbox is empty</p>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-4">
                            {inboxMessages.map(msg => (
                              <div key={msg.id} className="group p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 rounded-l-full"></div>
                                <div className="flex justify-between items-start mb-2 pl-2">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-black text-xs uppercase shadow-inner italic border border-slate-200">{msg.sender ? msg.sender.charAt(0) : "U"}</div>
                                    <div className="flex flex-col">
                                      <span className="text-xs font-black text-slate-900">{msg.sender}</span>
                                      <span className="text-[0.6rem] font-bold text-slate-400 uppercase tracking-widest">{new Date(msg.date).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                  </div>
                                  <button
                                    className="opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                    onClick={() => handleDeleteMessage(msg.id || msg._id, 'inbox')}
                                    title="Remove Message"
                                  >
                                    <FaTrash size={12} />
                                  </button>
                                </div>

                                <div className="pl-2 mt-2">
                                  {msg.subject && (
                                    <div className="mb-2">
                                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded w-fit">
                                        Subject: {msg.subject}
                                      </span>
                                    </div>
                                  )}
                                  <p className="m-0 text-slate-600 leading-relaxed text-sm line-clamp-2 whitespace-pre-wrap">
                                    {msg.content}
                                  </p>
                                </div>

                                <div className="mt-3 pl-2 flex justify-between items-center">
                                  <button
                                    onClick={(e) => { e.stopPropagation(); setViewingMessage(msg); }}
                                    className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-black transition-all shadow-md active:scale-95"
                                  >
                                    View Details
                                  </button>

                                  {msg.documentPath && (
                                    <a
                                      href={`${API_URL}/uploads/${encodeURIComponent((msg.documentPath || "").split(/[\\/]/).pop())}`}
                                      target="_blank" rel="noopener noreferrer"
                                      className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 text-[9px] font-black uppercase tracking-widest rounded-lg border border-indigo-100 hover:bg-indigo-100 transition-all"
                                    >
                                      <FaFilePdf size={10} /> Attachment
                                    </a>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Sent History Card */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                      <div className="p-8 border-b border-slate-100 bg-white flex justify-between items-center">
                        <h3 className="text-xl font-black text-slate-900 m-0 flex items-center gap-3">
                          <FaPaperPlane className="text-slate-400" /> Outbox
                        </h3>
                        <span className="text-[10px] font-black bg-slate-50 text-slate-600 px-3 py-1 rounded-full uppercase tracking-widest">Sent History</span>
                      </div>
                      <div className="p-4 bg-slate-50/50 flex-1 min-h-[400px]">
                        {sentMessages.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center p-12 text-center opacity-40">
                            <FaPaperPlane size={40} className="mb-4 text-slate-300" />
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">No messages sent yet</p>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-4">
                            {sentMessages.map(msg => (
                              <div key={msg.id || msg._id} className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm transition-all group overflow-hidden">
                                {editingMessage && editingMessage.id === (msg.id || msg._id) ? (
                                  <div className="space-y-4 animate-[fade-in_0.2s]">
                                    <textarea
                                      value={editingMessage.content}
                                      onChange={(e) => setEditingMessage({ ...editingMessage, content: e.target.value })}
                                      className="w-full p-4 bg-slate-50 border-2 border-indigo-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-sm focus:outline-none transition-all font-medium"
                                      rows="4"
                                    />
                                    <div className="flex flex-col gap-2">
                                      <label className="flex items-center gap-2 cursor-pointer bg-slate-50 border-2 border-dashed border-slate-200 p-3 rounded-xl hover:bg-slate-100 transition-all">
                                        <FaUpload className="text-slate-400" />
                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                          {editingMessageFile ? editingMessageFile.name : (msg.documentPath ? "Change Attachment" : "Add Attachment")}
                                        </span>
                                        <input
                                          type="file"
                                          className="hidden"
                                          ref={editingMessageFileRef}
                                          onChange={(e) => setEditingMessageFile(e.target.files[0])}
                                        />
                                      </label>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                      <button className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all font-bold" onClick={() => { setEditingMessage(null); setEditingMessageFile(null); }}>Discard Changes</button>
                                      <button className={`flex-1 py-3 bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl ${isUpdatingMessage ? 'btn-loading' : ''}`} onClick={() => handleUpdateMessage().then(() => { if (editingMessageFileRef.current) editingMessageFileRef.current.value = ""; })} disabled={isUpdatingMessage}>Save Configuration</button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div className="flex justify-between items-start mb-3">
                                      <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-1">To: {msg.recipientEmail === 'All' ? 'BROADCAST' : msg.recipientEmail}</span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(msg.date).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                      </div>
                                      <div className="flex gap-2">
                                        <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" onClick={() => setEditingMessage({ id: msg.id || msg._id, content: msg.content })}><FaEdit size={12} /></button>
                                        <button className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all" onClick={() => handleDeleteMessage(msg.id || msg._id, 'sent')}><FaTrash size={12} /></button>
                                      </div>
                                    </div>
                                    {msg.subject && (
                                      <h4 className="text-sm font-black text-slate-900 leading-tight mb-2 truncate">
                                        {msg.subject}
                                      </h4>
                                    )}
                                    <p className="text-sm text-slate-600 leading-relaxed font-medium line-clamp-3 mb-4 whitespace-pre-wrap">{msg.content.replace(/^\[.*?\]\s*/, '')}</p>
                                    {msg.documentPath && (
                                      <div className="py-2 border-t border-slate-50 mt-2">
                                        <span className="text-[10px] font-black text-emerald-500 flex items-center gap-2 uppercase tracking-widest"><FaCheckCircle size={10} /> Attachment Attached</span>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "events" && (
              <div className="animate-[fade-in_0.3s]">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                  <h2 className="text-3xl font-extrabold text-slate-900 border-l-4 border-black pl-4 m-0">Event Management</h2>
                  <div className="bg-slate-100 px-4 py-2 rounded-full border border-slate-200">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Events: {events.length}</span>
                  </div>
                </div>

                {/* Add Event Form Section */}
                <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm mb-10 overflow-hidden">
                  <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-xl text-slate-900 m-0 font-black flex items-center gap-3">
                      <span className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center shadow-lg"><FaCalendarAlt /></span>
                      Schedule New Event
                    </h3>
                    <p className="text-slate-500 text-xs font-bold mt-2 ml-13 uppercase tracking-wider">Fill in details and target specific alumni groups</p>
                  </div>

                  <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {/* Basic Info Group */}
                      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-slate-100">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Event Title</label>
                          <input type="text" className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800 placeholder:font-normal" placeholder="e.g. Annual Reunion 2026"
                            value={eventForm.title} onChange={e => setEventForm({ ...eventForm, title: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date</label>
                          <input type="date" className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800"
                            value={eventForm.date} onChange={e => setEventForm({ ...eventForm, date: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Location</label>
                          <div className="relative">
                            <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                            <input type="text" className="w-full p-4 pl-10 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800 placeholder:font-normal" placeholder="e.g. College Main Hall"
                              value={eventForm.location} onChange={e => setEventForm({ ...eventForm, location: e.target.value })} />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Event Category</label>
                          <div className="flex flex-col gap-2">
                            <select className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all cursor-pointer font-bold text-slate-800 appearance-none" value={eventForm.type} onChange={e => setEventForm({ ...eventForm, type: e.target.value })}>
                              <option value="General">General</option>
                              <option value="Meetup">Meetup</option>
                              <option value="Webinar">Webinar</option>
                              <option value="Workshop">Workshop</option>
                              <option value="Other">Other Category...</option>
                            </select>
                            {eventForm.type === "Other" && (
                              <input
                                type="text"
                                className="p-3 bg-white border-2 border-black rounded-xl focus:outline-none transition-all animate-[slide-down_0.2s] font-bold text-sm"
                                placeholder="Type Category Name"
                                value={eventForm.otherType}
                                onChange={e => setEventForm({ ...eventForm, otherType: e.target.value })}
                              />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Targeting Group */}
                      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <FaBriefcase size={10} /> Target Department
                          </label>
                          <select className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all cursor-pointer font-bold text-slate-800 appearance-none" value={eventForm.targetDepartment} onChange={e => setEventForm({ ...eventForm, targetDepartment: e.target.value })}>
                            <option value="All">Broadcast to All Departments</option>
                            {[
                              "Department of History", "Department of Economics", "Department of Philosophy", "Department of Mathematics", "Department of Physics", "Department of Chemistry", "Department of Rural Development Science", "Department of Tamil-Aided", "Department of English-Aided", "Department of Tamil-SF", "Department of English-SF", "Department of Commerce", "Department of Commerce with Computer Applications", "Department of Business Administration", "Department of Information Technology and Management", "Department of Physical Education", "Department of Computer Science and Applications", "Department of Food Science and Technology"
                            ].map(d => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <FaGlobeAsia size={10} /> Target State
                          </label>
                          <select className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all cursor-pointer font-bold text-slate-800 appearance-none" value={eventForm.targetState} onChange={e => setEventForm({ ...eventForm, targetState: e.target.value })}>
                            <option value="All">All States</option>
                            {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <FaMapMarkerAlt size={10} /> Target District
                          </label>
                          <select
                            className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all cursor-pointer disabled:opacity-50 font-bold text-slate-800 appearance-none"
                            value={eventForm.targetDistrict}
                            onChange={e => setEventForm({ ...eventForm, targetDistrict: e.target.value })}
                            disabled={eventForm.targetState === "All"}
                          >
                            <option value="All">All Districts</option>
                            {eventAvailableDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                      </div>

                      <div className="lg:col-span-3 space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Detailed Description</label>
                        <textarea className="w-full p-6 bg-slate-50 border border-transparent rounded-[2rem] focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all resize-none min-h-[140px] font-medium text-slate-700 placeholder:font-normal leading-relaxed" placeholder="Mention event agenda, guest details, and other important information..."
                          value={eventForm.description} onChange={e => setEventForm({ ...eventForm, description: e.target.value })}></textarea>
                      </div>

                      {/* Allow Attendance Toggle */}
                      <div className="lg:col-span-3">
                        <div className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${eventForm.allowAttendance
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-slate-50 border-slate-200'
                          }`}>
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-slate-800">Allow Attendance Registration</span>
                            <span className="text-[11px] text-slate-500 font-medium mt-0.5">
                              {eventForm.allowAttendance
                                ? 'Users can mark their attendance for this event'
                                : 'Attendance is disabled — users cannot register for this event'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setEventForm({ ...eventForm, allowAttendance: !eventForm.allowAttendance })}
                            className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-300 focus:outline-none shrink-0 ${eventForm.allowAttendance ? 'bg-emerald-500' : 'bg-slate-300'
                              }`}
                          >
                            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${eventForm.allowAttendance ? 'translate-x-8' : 'translate-x-1'
                              }`} />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex justify-center">
                      <button
                        className={`w-full md:w-auto px-12 py-5 bg-black text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 hover:shadow-2xl transition-all transform active:scale-95 flex items-center justify-center gap-4 ${isSavingEvent ? "btn-loading" : ""}`}
                        onClick={handleAddEvent}
                        disabled={isSavingEvent}
                      >
                        <FaCheckCircle size={18} /> Add & Broadcast Event
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-2xl relative">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-black"></div>
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                    <h3 className="text-xl font-black text-slate-900 m-0">Scheduled Events History</h3>
                    <div className="flex gap-2">
                      <span className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></span>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Schedule</span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-100">
                          <th className="p-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Date</th>
                          <th className="p-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Event Details</th>
                          <th className="p-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Category</th>
                          <th className="p-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Location</th>
                          <th className="p-6 text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Attendees</th>
                          <th className="p-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {events.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="p-12 text-center text-slate-400 font-bold italic">No events scheduled. Create your first event above!</td>
                          </tr>
                        ) : (
                          events.map((ev, index) => (
                            <tr key={ev.id || index} className="hover:bg-slate-50/50 transition-colors group">
                              <td className="p-6">
                                <div className="flex flex-col">
                                  <span className="text-sm font-black text-slate-900">{new Date(ev.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date(ev.date).getFullYear()}</span>
                                </div>
                              </td>
                              <td className="p-6 max-w-[300px]">
                                <div className="flex flex-col">
                                  <span className="text-[1rem] font-bold text-slate-900 group-hover:text-black transition-colors">{ev.title}</span>
                                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">{ev.description}</p>
                                  <span className={`mt-1.5 inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest w-fit px-2 py-0.5 rounded-md ${ev.allowAttendance !== false
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : 'bg-slate-100 text-slate-400'
                                    }`}>
                                    {ev.allowAttendance !== false ? '● Attendance Open' : '● Attendance Closed'}
                                  </span>
                                </div>
                              </td>
                              <td className="p-6">
                                <span className="px-3 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                                  {ev.type}
                                </span>
                              </td>
                              <td className="p-6">
                                <div className="flex items-center gap-2 text-slate-500 font-bold text-xs">
                                  <FaMapMarkerAlt size={10} className="text-slate-300" /> {ev.location || "N/A"}
                                </div>
                              </td>
                              <td className="p-6 text-center">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black ${(attendeeCounts[ev.id] || 0) > 0
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                  : 'bg-slate-50 text-slate-400 border border-slate-100'
                                  }`}>
                                  <FaUsers size={10} />
                                  {attendeeCounts[ev.id] !== undefined ? attendeeCounts[ev.id] : '—'}
                                </span>
                              </td>
                              <td className="p-6">
                                <div className="flex gap-2 justify-end">
                                  <button
                                    className={`px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-black hover:shadow-lg transition-all flex items-center gap-2 ${isFetchingAttendees ? "opacity-50 cursor-not-allowed" : ""}`}
                                    onClick={() => fetchAttendees(ev.id)}
                                    disabled={isFetchingAttendees}
                                  >
                                    View List
                                  </button>
                                  <button className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-100" onClick={() => handleDeleteEvent(ev.id)} title="Delete Event">
                                    <FaTrash size={12} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "news" && (
              <div className="animate-[fade-in_0.3s]">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                  <h2 className="text-3xl font-extrabold text-slate-900 border-l-4 border-black pl-4 m-0">News & Highlights</h2>
                  <div className="bg-slate-100 px-4 py-2 rounded-full border border-slate-200">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Live Feed: {news.length} Items</span>
                  </div>
                </div>

                {/* Add News Card */}
                <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm mb-10 overflow-hidden">
                  <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-xl text-slate-900 m-0 font-black flex items-center gap-3">
                      <span className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center shadow-lg"><FaNewspaper /></span>
                      Publish New Update
                    </h3>
                  </div>
                  <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      <div className="space-y-2 lg:col-span-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Headline Title</label>
                        <input type="text" className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800 placeholder:font-normal" placeholder="e.g. Campus Landmark Achievement"
                          value={newsForm.title} onChange={e => setNewsForm({ ...newsForm, title: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                        <select className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all cursor-pointer font-bold text-slate-800 appearance-none" value={newsForm.category} onChange={e => setNewsForm({ ...newsForm, category: e.target.value })}>
                          <option value="General">General News</option>
                          <option value="Sports">Sports</option>
                          <option value="Academics">Academics</option>
                          <option value="Placement">Placement</option>
                          <option value="Alumni">Alumni Success</option>
                          <option value="Other">Other Category...</option>
                        </select>
                        {newsForm.category === "Other" && (
                          <input
                            type="text"
                            className="w-full p-3 mt-2 bg-white border-2 border-black rounded-xl focus:outline-none transition-all animate-[slide-down_0.2s] font-bold text-sm"
                            placeholder="Type Category Name (e.g. Cultural)"
                            value={newsForm.otherCategory}
                            onChange={e => setNewsForm({ ...newsForm, otherCategory: e.target.value })}
                          />
                        )}
                      </div>



                      <div className="space-y-2 lg:col-span-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">News Content</label>
                        <textarea className="w-full p-6 bg-slate-50 border border-transparent rounded-[2rem] focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all resize-none min-h-[160px] font-medium text-slate-700 leading-relaxed" placeholder="Write full news article here..."
                          value={newsForm.content} onChange={e => setNewsForm({ ...newsForm, content: e.target.value })}></textarea>
                      </div>
                    </div>
                    <div className="mt-8 flex justify-end">
                      <button className={`px-10 py-5 bg-black text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl transition-all active:scale-95 flex items-center gap-3 ${isSavingNews ? "btn-loading" : ""}`} onClick={handleAddNews} disabled={isSavingNews}>
                        <FaUpload size={16} /> Finalize & Post
                      </button>
                    </div>
                  </div>
                </div>

                {/* News History Header */}
                <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
                  <h3 className="text-xl font-bold text-slate-900 border-l-4 border-indigo-500 pl-3">News History</h3>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Past Updates</span>
                </div>

                {/* News Feed List */}
                <div className="grid grid-cols-1 gap-6">
                  {news.length === 0 ? (
                    <div className="p-20 text-center bg-white rounded-[2rem] border border-dashed border-slate-300">
                      <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Your news feed is empty.</p>
                    </div>
                  ) : (
                    news.map((item, index) => (
                      <div key={item.id || index} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
                        {editingNewsId === item.id ? (
                          <div className="space-y-6 animate-[fade-in_0.2s]">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <input type="text" className="w-full p-4 bg-slate-50 border-2 border-indigo-200 rounded-2xl font-bold" value={newsEditForm.title} onChange={e => setNewsEditForm({ ...newsEditForm, title: e.target.value })} />
                              <div className="flex flex-col gap-2">
                                <select className="w-full p-4 bg-slate-50 border-2 border-indigo-200 rounded-2xl font-bold" value={newsEditForm.category} onChange={e => setNewsEditForm({ ...newsEditForm, category: e.target.value })}>
                                  <option value="General">General</option>
                                  <option value="Sports">Sports</option>
                                  <option value="Academics">Academics</option>
                                  <option value="Placement">Placement</option>
                                  <option value="Alumni">Alumni Success</option>
                                  <option value="Other">Other...</option>
                                </select>
                                {newsEditForm.category === "Other" && (
                                  <input
                                    type="text"
                                    className="w-full p-3 bg-white border-2 border-indigo-400 rounded-xl focus:outline-none font-bold text-sm animate-[slide-down_0.2s]"
                                    placeholder="Type Custom Category"
                                    value={newsEditForm.otherCategory}
                                    onChange={e => setNewsEditForm({ ...newsEditForm, otherCategory: e.target.value })}
                                  />
                                )}
                              </div>
                            </div>



                            <textarea className="w-full p-6 bg-slate-50 border-2 border-indigo-200 rounded-[2rem] font-medium min-h-[120px]" value={newsEditForm.content} onChange={e => setNewsEditForm({ ...newsEditForm, content: e.target.value })}></textarea>
                            <div className="flex justify-end gap-3">
                              <button className="px-6 py-3 bg-slate-100 text-slate-500 rounded-xl font-black uppercase tracking-widest text-[10px]" onClick={() => setEditingNewsId(null)}>Cancel Process</button>
                              <button className={`px-8 py-3 bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg ${isSavingNews ? "btn-loading" : ""}`} onClick={() => handleSaveNewsEdit(item.id)} disabled={isSavingNews}>Publish Update</button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div className="w-full md:w-32 h-32 bg-slate-50 rounded-3xl flex flex-col items-center justify-center p-4 border border-slate-100 shadow-inner shrink-0 transform group-hover:-rotate-3 transition-transform">
                              <span className="text-3xl font-black text-slate-800">
                                <FaNewspaper />
                              </span>
                              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-tighter mt-2">{item.category}</span>
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-3">
                                <h3 className="text-xl font-black text-slate-900 m-0 group-hover:text-black transition-colors">{item.title}</h3>
                                <div className="flex gap-2">
                                  <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" onClick={() => handleEditNews(item)} title="Edit News"><FaCogs size={14} /></button>
                                  <button className="p-2.5 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm" onClick={() => handleDeleteNews(item.id)} title="Delete"><FaTrash size={14} /></button>
                                </div>
                              </div>
                              <p className="text-slate-600 leading-relaxed font-medium line-clamp-2 md:line-clamp-3 mb-4">{item.content}</p>
                              <div className="flex flex-wrap items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">
                                <span>Posted by Administrator</span>
                                <span className="text-slate-200">•</span>

                                <span className="text-slate-200 ml-auto">•</span>
                                <span>{new Date(item.createdAt).toLocaleDateString()} {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "uploads" && (
              <div className="animate-[fade-in_0.3s]">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                  <h2 className="text-3xl font-extrabold text-slate-900 border-l-4 border-black pl-4 m-0">Upload Management</h2>
                  <div className="flex gap-2">
                    <div className="bg-slate-100 px-4 py-2 rounded-full border border-slate-200">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Media Assets</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {/* Image Upload Card */}
                  <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg transform rotate-6"><FaUpload /></div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900 m-0">Gallery Upload</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Publish campus photography</p>
                      </div>
                    </div>
                    <div className="p-8 flex-1">
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Archive Title</label>
                            <input type="text" className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800" placeholder="e.g. Graduation Ceremony 2025" value={imageTitle} onChange={(e) => setImageTitle(e.target.value)} />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Event Location</label>
                            <input type="text" className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800" placeholder="e.g. Auditorium" value={imageLocation} onChange={(e) => setImageLocation(e.target.value)} />
                          </div>
                        </div>

                        <div className={`border-4 border-dashed rounded-[2rem] p-10 transition-all flex flex-col items-center justify-center gap-4 relative overflow-hidden group ${galleryFile ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-100 bg-slate-50 hover:border-indigo-400 hover:bg-slate-100/50'}`}>
                          {galleryFile ? (
                            <>
                              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-inner animate-[scale-up_0.2s]"><FaCheckCircle size={30} /></div>
                              <span className="text-xs font-black text-emerald-600 uppercase tracking-widest text-center mt-2 px-6">Ready: {galleryFile.name}</span>
                              <button onClick={() => setGalleryFile(null)} className="absolute top-4 right-4 p-2 bg-white rounded-xl shadow-lg text-red-500 hover:bg-red-50 transition-all"><FaTrash size={12} /></button>
                            </>
                          ) : (
                            <>
                              <div className="w-16 h-16 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform"><FaUpload size={24} /></div>
                              <label className="cursor-pointer">
                                <input type="file" onChange={(e) => handleFileUpload(e, 'gallery')} accept="image/*" className="hidden" />
                                <span className="px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] bg-black text-white hover:bg-slate-800 shadow-xl transition-all">Choose Image File</span>
                              </label>
                              <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">JPG, PNG up to 10MB</p>
                            </>
                          )}
                        </div>

                        <button className={`w-full py-5 bg-black text-white rounded-[2rem] font-black uppercase tracking-[0.3em] text-[10px] transition-all shadow-2xl transform active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3 ${isUploadingGallery ? "btn-loading" : ""}`} disabled={!galleryFile || isUploadingGallery} onClick={uploadGalleryImage}>
                          <FaUpload size={12} /> Upload to Gallery
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* PDF Upload Card */}
                  <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg transform -rotate-3"><FaFilePdf /></div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900 m-0">Document Upload</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Upload Rules, Activities, or Chapter Docs</p>
                      </div>
                    </div>
                    <div className="p-8 flex-1">
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Archive Category</label>
                            <select className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-slate-800 appearance-none" value={pdfCategory} onChange={(e) => setPdfCategory(e.target.value)}>
                              <option value="">Choose Repository...</option>
                              <option value="Activities">Activities Archive</option>
                              <option value="Rules">Rules & Regulations</option>
                              <option value="chapter">Regional Chapters</option>
                            </select>
                          </div>

                          {pdfCategory === "chapter" && (
                            <div className="space-y-2 animate-[slide-down_0.2s]">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Chapter</label>
                              <select className="w-full p-4 bg-slate-50 border border-transparent rounded-2xl focus:bg-white focus:border-black focus:ring-4 focus:ring-slate-100 focus:outline-none transition-all font-bold text-blue-600" value={chapterCity} onChange={(e) => setChapterCity(e.target.value)}>
                                <option value="">Select Target Chapter...</option>
                                {chapters.map((chapter) => <option key={chapter.id} value={chapter.name}>{chapter.name}</option>)}
                              </select>
                            </div>
                          )}
                        </div>

                        <div className={`border-4 border-dashed rounded-[2rem] p-10 transition-all flex flex-col items-center justify-center gap-4 relative overflow-hidden group ${pdfFile ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-100 bg-slate-50 hover:border-emerald-400 hover:bg-slate-100/50'}`}>
                          {pdfFile ? (
                            <>
                              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-inner animate-[scale-up_0.2s]"><FaCheckCircle size={30} /></div>
                              <span className="text-xs font-black text-emerald-600 uppercase tracking-widest text-center mt-2 px-6">Verified: {pdfFile.name}</span>
                              <button onClick={() => setPdfFile(null)} className="absolute top-4 right-4 p-2 bg-white rounded-xl shadow-lg text-red-500 hover:bg-red-50 transition-all"><FaTrash size={12} /></button>
                            </>
                          ) : (
                            <>
                              <div className="w-16 h-16 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform"><FaFilePdf size={24} /></div>
                              <label className="cursor-pointer">
                                <input type="file" onChange={(e) => handleFileUpload(e, 'pdf')} accept=".pdf" className="hidden" />
                                <span className="px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] bg-black text-white hover:bg-slate-800 shadow-xl transition-all">Choose Document File</span>
                              </label>
                              <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">Adobe PDF only</p>
                            </>
                          )}
                        </div>

                        <button className={`w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black uppercase tracking-[0.3em] text-[10px] transition-all shadow-2xl transform active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3 ${isUploadingPdf ? "btn-loading" : ""}`} disabled={!pdfFile || isUploadingPdf} onClick={uploadPdf}>
                          <FaUpload size={12} /> Document Upload
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Upload History Management Section */}
                <div ref={historyRef} className="mt-12 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm scroll-mt-10">
                  <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800 m-0">Upload History Management</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Show:</span>
                      <select
                        className="p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold uppercase tracking-wider focus:outline-none focus:border-black cursor-pointer"
                        value={historyType}
                        onChange={(e) => setHistoryType(e.target.value)}
                      >
                        <option value="">Select an option</option>
                        <option value="Gallery">Gallery Image</option>
                        <option value="Activities">Activities</option>
                        <option value="Rules">Rules</option>
                        <option value="chapter">Chapter</option>
                      </select>
                    </div>
                  </div>
                  <div className="p-6">
                    {!historyType ? (
                      <div className="py-20 text-center flex flex-col items-center gap-4 animate-[fade-in_0.3s]">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                          <FaCloudUploadAlt size={30} />
                        </div>
                        <div>
                          <p className="text-slate-500 font-bold">No Category Selected</p>
                          <p className="text-xs text-slate-400">Please select a category from the dropdown above to view upload history.</p>
                        </div>
                      </div>
                    ) : historyType === "Gallery" ? (
                      galleryImages.length === 0 ? (
                        <p className="text-slate-400 italic">No images in gallery yet.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                          {galleryImages.map((img, index) => {
                            const isEditing = editingGalleryId === img.id;
                            return (
                              <div key={img.id || index} className="group relative bg-slate-50 rounded-2xl p-4 border border-slate-100 hover:shadow-xl transition-all">
                                <div className="aspect-video w-full rounded-xl overflow-hidden mb-4 bg-slate-200 relative">
                                  <img
                                    src={`${API_URL}/api/image/${img.filename}`}
                                    alt={img.title}
                                    className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                  />
                                  <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                    <span className="text-white text-[10px] font-bold uppercase tracking-widest bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-sm">Change Image</span>
                                    <input
                                      type="file"
                                      className="hidden"
                                      onChange={(e) => handleReplaceGalleryImage(img.id, e.target.files[0])}
                                    />
                                  </label>
                                </div>

                                <div className="text-left space-y-2">
                                  {isEditing ? (
                                    <>
                                      <input
                                        className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-black"
                                        value={galleryEditForm.title}
                                        placeholder="Title"
                                        onChange={(e) => setGalleryEditForm({ ...galleryEditForm, title: e.target.value })}
                                      />
                                      <input
                                        className="w-full p-2 text-[10px] border border-slate-200 rounded-lg focus:outline-none focus:border-black uppercase font-bold"
                                        value={galleryEditForm.location}
                                        placeholder="Location"
                                        onChange={(e) => setGalleryEditForm({ ...galleryEditForm, location: e.target.value })}
                                      />
                                    </>
                                  ) : (
                                    <>
                                      <h4 className="text-sm font-bold text-slate-900 mb-1 truncate">{img.title}</h4>
                                      <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold flex items-center gap-1">
                                        <FaMapMarkerAlt size={10} /> {img.location}
                                      </p>
                                    </>
                                  )}
                                </div>

                                <div className="mt-4 flex gap-2">
                                  {isEditing ? (
                                    <>
                                      <button
                                        onClick={() => handleSaveGalleryEdit(img.id)}
                                        className="flex-1 bg-black text-white text-[10px] font-bold uppercase tracking-wider py-2 rounded-lg hover:bg-slate-800 transition-all"
                                      >
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setEditingGalleryId(null)}
                                        className="flex-1 bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider py-2 rounded-lg hover:bg-black hover:text-white transition-all"
                                      >
                                        Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        onClick={() => {
                                          setEditingGalleryId(img.id);
                                          setGalleryEditForm({ title: img.title, location: img.location });
                                        }}
                                        className="flex-1 bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider py-2 rounded-lg text-center hover:bg-black hover:text-white transition-all"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        onClick={() => handleDeleteGalleryImage(img.id)}
                                        className="flex-1 bg-slate-100 text-red-600 text-[10px] font-bold uppercase tracking-wider py-2 rounded-lg hover:bg-black hover:text-white transition-all"
                                      >
                                        Remove
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )
                    ) : (
                      /* PDF History Table */
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Document Name</th>
                              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Chapter City</th>
                              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Upload Date</th>
                              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {uploadedFiles.filter(f => f.category === historyType).length === 0 ? (
                              <tr>
                                <td colSpan="5" className="p-8 text-center text-slate-400 italic">No {historyType} documents uploaded yet.</td>
                              </tr>
                            ) : (
                              uploadedFiles
                                .filter(f => f.category === historyType)
                                .map((file, index) => {
                                  const isEditing = editingFileId === file.id;
                                  return (
                                    <tr key={file.id || index} className="hover:bg-slate-50 transition-colors">
                                      <td className="p-4 text-sm text-slate-900 font-bold text-left">
                                        {isEditing ? (
                                          <div className="space-y-2">
                                            <input
                                              type="text"
                                              className="w-full p-2 text-xs border border-slate-200 rounded-lg"
                                              value={fileEditForm.originalName}
                                              onChange={(e) => setFileEditForm({ ...fileEditForm, originalName: e.target.value })}
                                            />
                                            <label className="block">
                                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Replace File (Optional)</span>
                                              <input
                                                type="file"
                                                accept=".pdf"
                                                className="text-[10px]"
                                                onChange={(e) => setFileEditForm({ ...fileEditForm, file: e.target.files[0] })}
                                              />
                                            </label>
                                          </div>
                                        ) : (
                                          <a href={`${API_URL}/api/files/${file.filename}`} target="_blank" rel="noopener noreferrer" className="underline decoration-blue-200 hover:decoration-blue-500">
                                            {file.originalName}
                                          </a>
                                        )}
                                      </td>
                                      <td className="p-4 text-left">
                                        {isEditing ? (
                                          <select
                                            className="p-2 text-xs border border-slate-200 rounded-lg"
                                            value={fileEditForm.category}
                                            onChange={(e) => setFileEditForm({ ...fileEditForm, category: e.target.value })}
                                          >
                                            <option value="Activities">Activities</option>
                                            <option value="Rules">Rules</option>
                                            <option value="chapter">Chapter</option>
                                          </select>
                                        ) : (
                                          <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider border 
                                            ${file.category === 'Activities' ? 'bg-red-50 text-red-600 border-red-100' :
                                              file.category === 'Rules' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                file.category === 'chapter' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                  'bg-slate-100 text-slate-500 border-slate-200'}`}>
                                            {file.category}
                                          </span>
                                        )}
                                      </td>
                                      <td className="p-4 text-sm text-slate-600 font-medium text-left">
                                        {isEditing && fileEditForm.category === "chapter" ? (
                                          <input
                                            type="text"
                                            className="w-full p-2 text-xs border border-slate-200 rounded-lg"
                                            value={fileEditForm.chapterCity}
                                            onChange={(e) => setFileEditForm({ ...fileEditForm, chapterCity: e.target.value })}
                                            placeholder="Chapter City"
                                          />
                                        ) : (
                                          file.chapterCity || "-"
                                        )}
                                      </td>
                                      <td className="p-4 text-sm text-slate-400 font-mono italic text-left">{new Date(file.createdAt).toLocaleDateString()}</td>
                                      <td className="p-4 text-left">
                                        <div className="flex gap-2">
                                          {isEditing ? (
                                            <>
                                              <button
                                                onClick={() => handleSaveFileEdit(file.id)}
                                                className={`px-3 py-1.5 bg-green-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-green-700 transition-all shadow-md ${isSavingFile ? "btn-loading" : ""}`}
                                                disabled={isSavingFile}
                                              >
                                                Save
                                              </button>
                                              <button
                                                onClick={() => setEditingFileId(null)}
                                                className="px-3 py-1.5 bg-slate-400 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-500 transition-all shadow-md"
                                                disabled={isSavingFile}
                                              >
                                                Cancel
                                              </button>
                                            </>
                                          ) : (
                                            <>
                                              <button
                                                onClick={() => handleEditFile(file)}
                                                className="px-3 py-1.5 bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-800 transition-all shadow-md transform hover:scale-110 active:scale-90"
                                              >
                                                Edit
                                              </button>
                                              <button
                                                onClick={() => handleDeleteFile(file.id)}
                                                className="px-3 py-1.5 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-700 transition-all shadow-md transform hover:scale-110 active:scale-90"
                                              >
                                                Delete
                                              </button>
                                            </>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "jobs" && (
              <div className="animate-[fade-in_0.3s]">
                <h2 className="text-3xl font-extrabold mb-6 text-slate-900 border-l-4 border-black pl-4">Job Approvals & Posting</h2>

                {/* Admin Post Job Form */}
                <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm mb-8">
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm"><FaBriefcase /></span>
                    Post a New Job
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input type="text" placeholder="Job Title *" className="p-3 border rounded-xl" value={adminJobForm.title} onChange={e => setAdminJobForm({ ...adminJobForm, title: e.target.value })} />
                    <input type="text" placeholder="Company Name *" className="p-3 border rounded-xl" value={adminJobForm.company} onChange={e => setAdminJobForm({ ...adminJobForm, company: e.target.value })} />
                    <textarea placeholder="Job Description *" className="p-3 border rounded-xl md:col-span-2 min-h-[100px]" value={adminJobForm.description} onChange={e => setAdminJobForm({ ...adminJobForm, description: e.target.value })} />
                    <input type="text" placeholder="Skills (comma separated)" className="p-3 border rounded-xl" value={adminJobForm.skills} onChange={e => setAdminJobForm({ ...adminJobForm, skills: e.target.value })} />
                    <select className="p-3 border rounded-xl" value={adminJobForm.experienceLevel} onChange={e => setAdminJobForm({ ...adminJobForm, experienceLevel: e.target.value })}>
                      <option value="Entry Level">Entry Level</option>
                      <option value="Mid Level">Mid Level</option>
                      <option value="Senior Level">Senior Level</option>
                      <option value="Internship">Internship</option>
                    </select>
                    <select className="p-3 border rounded-xl" value={adminJobForm.jobType} onChange={e => setAdminJobForm({ ...adminJobForm, jobType: e.target.value })}>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                    </select>
                    <input type="text" placeholder="Location *" className="p-3 border rounded-xl" value={adminJobForm.location} onChange={e => setAdminJobForm({ ...adminJobForm, location: e.target.value })} />
                    <input type="text" placeholder="Apply Link (URL)" className="p-3 border rounded-xl" value={adminJobForm.applyLink} onChange={e => setAdminJobForm({ ...adminJobForm, applyLink: e.target.value })} />
                    <input type="text" placeholder="Contact Email" className="p-3 border rounded-xl" value={adminJobForm.contactEmail} onChange={e => setAdminJobForm({ ...adminJobForm, contactEmail: e.target.value })} />
                    <input type="date" className="p-3 border rounded-xl" value={adminJobForm.deadline} onChange={e => setAdminJobForm({ ...adminJobForm, deadline: e.target.value })} title="Application Deadline" />
                  </div>
                  <button
                    onClick={handleAdminAddJob}
                    className={`w-full bg-black text-white p-4 rounded-xl font-bold tracking-wide hover:bg-slate-800 transition-all shadow-md transform active:scale-95 ${isSavingJob ? "btn-loading" : ""}`}
                    disabled={isSavingJob}
                  >
                    Post Job
                  </button>
                </div>

                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                  {["Pending", "Approved", "Rejected"].map(status => (
                    <button
                      key={status}
                      onClick={() => setJobFilter(status)}
                      className={`px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wider transition-all ${jobFilter === status ? "bg-black text-white shadow-lg" : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-100"
                        }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {jobRequests.filter(j => j.status === jobFilter).length === 0 ? (
                    <p className="col-span-full text-center py-10 text-slate-400 italic">No {jobFilter} jobs found.</p>
                  ) : (
                    jobRequests.filter(j => j.status === jobFilter).map(job => (
                      <div key={job.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full relative overflow-hidden">
                        {editingJobId === job.id ? (
                          <div className="flex flex-col gap-3 h-full">
                            <input type="text" className="w-full p-2 border rounded font-bold" value={editingJobForm.title} onChange={e => setEditingJobForm({ ...editingJobForm, title: e.target.value })} placeholder="Title" />
                            <input type="text" className="w-full p-2 border rounded text-sm" value={editingJobForm.company} onChange={e => setEditingJobForm({ ...editingJobForm, company: e.target.value })} placeholder="Company" />
                            <textarea className="w-full p-2 border rounded text-sm flex-1" value={editingJobForm.description} onChange={e => setEditingJobForm({ ...editingJobForm, description: e.target.value })} placeholder="Description" />
                            <div className="flex gap-2">
                              <button onClick={() => handleAdminSaveJob(job.id)} className={`flex-1 bg-green-500 text-white py-2 rounded text-xs font-bold ${isSavingJob ? "btn-loading" : ""}`} disabled={isSavingJob}>Save Changes</button>
                              <button onClick={() => setEditingJobId(null)} className="flex-1 bg-gray-300 text-black py-2 rounded text-xs font-bold" disabled={isSavingJob}>Cancel Process</button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h3 className="font-bold text-lg text-slate-900 leading-snug">{job.title}</h3>
                                <p className="text-slate-500 text-sm font-medium">{job.company}</p>
                              </div>
                              <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider ${job.status === 'Pending' ? 'bg-yellow-50 text-yellow-600' :
                                job.status === 'Approved' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                }`}>
                                {job.status}
                              </span>
                            </div>

                            <div className="space-y-4 mb-6 flex-1">
                              <p className="text-sm text-slate-600 line-clamp-3">{job.description}</p>

                              <div className="flex flex-wrap gap-2">
                                <span className="text-xs bg-slate-50 border border-slate-100 px-2 py-1 rounded text-slate-500 font-medium">{job.jobType}</span>
                                <span className="text-xs bg-slate-50 border border-slate-100 px-2 py-1 rounded text-slate-500 font-medium">{job.location}</span>
                              </div>

                              <div className="text-xs text-slate-400 border-t border-slate-50 pt-3">
                                <p><strong>Posted By:</strong> {job.postedBy}</p>
                                <p><strong>Date:</strong> {new Date(job.createdAt).toLocaleDateString()}</p>
                                {job.adminRemarks && (
                                  <p className="mt-2 text-red-500 font-bold bg-red-50 p-2 rounded border border-red-100">
                                    <strong>Admin Remarks:</strong> {job.adminRemarks}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex gap-2 mt-auto">
                              {job.status === 'Pending' ? (
                                <>
                                  <button onClick={() => handleJobStatus(job.id, 'Approved')} className={`flex-1 py-2 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${isUpdatingJobStatus ? "btn-loading" : ""}`} disabled={isUpdatingJobStatus}>Approve Request</button>
                                  <button onClick={() => handleJobStatus(job.id, 'Rejected')} className={`flex-1 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${isUpdatingJobStatus ? "btn-loading" : ""}`} disabled={isUpdatingJobStatus}>Reject Request</button>
                                </>
                              ) : (
                                <>
                                  <button onClick={() => handleAdminEditJob(job)} className="flex-1 py-2 bg-slate-100 text-slate-600 hover:bg-black hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors">Edit Details</button>
                                  <button onClick={() => handleAdminDeleteJob(job.id)} className="flex-1 py-2 bg-slate-100 text-slate-600 hover:bg-black hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors">Delete Record</button>
                                </>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "site_content" && (
              <div className="animate-[fade-in_0.3s]">
                <h2 className="text-3xl font-extrabold mb-6 text-slate-900 border-l-4 border-black pl-4">Manage Site Content</h2>

                <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-8">
                  {/* About Content Section */}
                  <div>
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-1.5 h-6 bg-black rounded-full"></span>
                        Edit 'About Us' Section
                      </h3>
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded font-bold uppercase tracking-wider">Public Page Content</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Description Text</label>
                          <p className="text-[10px] text-slate-400 mb-2">This text appears on the public About page. You can update the history, mission, or vision here.</p>
                        </div>
                        <textarea
                          className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-black focus:outline-none transition-all resize-y min-h-[250px] text-sm leading-relaxed"
                          value={siteContent.aboutText}
                          onChange={(e) => setSiteContent({ ...siteContent, aboutText: e.target.value })}
                          placeholder="Enter about description here..."
                        />
                      </div>
                      <div className="space-y-4">
                        <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider">Director's Photo</label>
                        <div className={`border-2 border-dashed rounded-xl p-6 transition-all flex flex-col items-center gap-4 bg-slate-50 ${aboutImageFile ? 'border-black' : 'border-slate-200'}`}>
                          {aboutImageFile || siteContent.aboutImage ? (
                            <div className="relative group">
                              <img
                                src={aboutImageFile ? URL.createObjectURL(aboutImageFile) : `${API_URL}/api/image/${siteContent.aboutImage}`}
                                alt="Director"
                                className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md"
                                onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/150?text=Director" }}
                              />
                              <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 px-2">
                                <label htmlFor="about-image-upload" className="cursor-pointer text-white text-[9px] font-black uppercase tracking-widest bg-black/60 w-full py-1.5 rounded-full backdrop-blur-sm border border-white/20 transition-all hover:bg-black text-center">Change</label>
                                <button
                                  type="button"
                                  onClick={() => { setAboutImageFile(null); setSiteContent({ ...siteContent, aboutImage: "" }); }}
                                  className="text-white text-[9px] font-black uppercase tracking-widest bg-red-600/60 w-full py-1.5 rounded-full backdrop-blur-sm border border-white/20 transition-all hover:bg-red-700"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ) : (
                            <FaUserPlus size={40} className="text-slate-200" />
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            id="about-image-upload"
                            onChange={(e) => setAboutImageFile(e.target.files[0])}
                          />
                          {!aboutImageFile && !siteContent.aboutImage && (
                            <label htmlFor="about-image-upload" className="px-6 py-2.5 bg-black text-white rounded-full text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-slate-800 transition-all shadow-md">Upload Photo</label>
                          )}
                          {aboutImageFile && <span className="text-[10px] font-mono font-bold text-black bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-300 animate-pulse">Selected: {aboutImageFile.name}</span>}
                        </div>

                        <div className="space-y-3 mt-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Director Name</label>
                            <input
                              type="text"
                              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-black focus:outline-none transition-all text-sm font-bold text-slate-900"
                              value={siteContent.directorName || ""}
                              onChange={(e) => setSiteContent({ ...siteContent, directorName: e.target.value })}
                              placeholder="e.g. Rev. Dr. A. Antonysamy, SJ"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Designation / Title</label>
                            <input
                              type="text"
                              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-black focus:outline-none transition-all text-sm font-bold text-slate-900"
                              value={siteContent.directorTitle || ""}
                              onChange={(e) => setSiteContent({ ...siteContent, directorTitle: e.target.value })}
                              placeholder="e.g. Director, AACAA"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end pt-4">
                          <button
                            className={`px-8 py-3 bg-black text-white rounded-xl font-bold uppercase tracking-widest text-xs shadow-lg hover:bg-slate-800 transition-all transform active:scale-95 flex items-center gap-2 ${isSavingAbout ? "btn-loading" : ""}`}
                            onClick={handleSaveAboutContent}
                            disabled={isSavingAbout}
                          >
                            Save About Changes
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Video URL Section */}
                  <div className="pt-8 border-t border-slate-100">
                    <h3 className="text-xl font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                      <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                      Promotional Video
                    </h3>
                    <div className="space-y-6">
                      <div className="flex items-center gap-4 mb-4">
                        <button
                          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${siteContent.videoType === 'link' ? 'bg-black text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                          onClick={() => setSiteContent({ ...siteContent, videoType: 'link' })}
                        >
                          YouTube Link
                        </button>
                        <button
                          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${siteContent.videoType === 'file' ? 'bg-black text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                          onClick={() => setSiteContent({ ...siteContent, videoType: 'file' })}
                        >
                          Video File
                        </button>
                      </div>

                      <div className="flex flex-col md:flex-row gap-6 items-start">
                        <div className="flex-1 w-full space-y-4">
                          {siteContent.videoType === 'link' ? (
                            <>
                              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">YouTube Embed URL</label>
                              <input
                                type="text"
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-black focus:outline-none transition-all text-sm font-medium"
                                value={siteContent.videoUrl}
                                onChange={(e) => setSiteContent({ ...siteContent, videoUrl: e.target.value })}
                                placeholder="https://www.youtube.com/embed/..."
                              />
                              <p className="mt-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-2">
                                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                Please use the YouTube EMBED link
                              </p>
                            </>
                          ) : (
                            <>
                              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Upload Video File</label>
                              <div className={`border-2 border-dashed rounded-xl p-6 transition-all flex flex-col items-center gap-3 bg-slate-50 ${videoUploadFile ? 'border-blue-500' : 'border-slate-200'}`}>
                                <FaUpload size={30} className={videoUploadFile ? 'text-blue-500' : 'text-slate-300'} />
                                <label htmlFor="video-file-upload" className="px-6 py-2 bg-black text-white rounded-full text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-slate-800 transition-all shadow-md">
                                  {videoUploadFile ? 'Change Video' : 'Select Video'}
                                </label>
                                <input
                                  type="file"
                                  id="video-file-upload"
                                  className="hidden"
                                  accept="video/*"
                                  onChange={(e) => setVideoUploadFile(e.target.files[0])}
                                />
                                {videoUploadFile && (
                                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full animate-pulse">
                                    {videoUploadFile.name}
                                  </span>
                                )}
                                {siteContent.videoFile && !videoUploadFile && (
                                  <span className="text-[10px] font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                                    Current: {siteContent.videoFile}
                                  </span>
                                )}
                              </div>
                            </>
                          )}
                        </div>

                        <div className="w-full md:w-[320px] h-auto aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
                          {siteContent.videoType === 'link' && siteContent.videoUrl ? (
                            <iframe
                              src={getYouTubeEmbedUrl(siteContent.videoUrl)}
                              className="w-full h-full"
                              title="Video Preview"
                              frameBorder="0"
                              allowFullScreen
                            />
                          ) : siteContent.videoType === 'file' && (videoUploadFile || siteContent.videoFile) ? (
                            <video
                              src={videoUploadFile ? URL.createObjectURL(videoUploadFile) : `${API_URL}/${siteContent.videoFile}`}
                              className="w-full h-full object-cover"
                              controls
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs font-bold uppercase tracking-widest">No Video Preview</div>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-end pt-4">
                        <button
                          className={`px-8 py-3 bg-black text-white rounded-xl font-bold uppercase tracking-widest text-xs shadow-lg hover:bg-slate-800 transition-all transform active:scale-95 flex items-center gap-2 ${isSavingVideo ? "btn-loading" : ""}`}
                          onClick={handleSaveVideoContent}
                          disabled={isSavingVideo}
                        >
                          Save Video Changes
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
            }

            {showAlumniModal && selectedAlumni && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[fade-in_0.2s]">
                <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden transform transition-all animate-[scale-up_0.3s]">
                  {/* Profile Header (Blue Gradient Area) */}
                  <div className="relative p-6 md:p-8 bg-gradient-to-br from-blue-600 to-blue-800 text-white flex flex-col md:flex-row items-center gap-6 shrink-0">
                    <button
                      onClick={() => setShowAlumniModal(false)}
                      className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-all backdrop-blur-md z-10"
                    >
                      ✕
                    </button>

                    {/* Photo inside blue box */}
                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-white/20 p-1 backdrop-blur-md shrink-0 border border-white/30 shadow-2xl">
                      <img
                        src={selectedAlumni.profilePhoto || "https://via.placeholder.com/150?text=Profile"}
                        alt={selectedAlumni.name}
                        className="w-full h-full rounded-xl object-cover"
                        onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/150?text=No+Photo" }}
                      />
                    </div>

                    {/* Name and Dept inside blue box */}
                    <div className="text-center md:text-left">
                      <h2 className="text-2xl md:text-3xl font-black mb-1 drop-shadow-lg text-white">{selectedAlumni.name}</h2>
                      <p className="text-blue-100 font-bold uppercase tracking-widest text-xs md:text-sm opacity-90">{selectedAlumni.Department}</p>
                      <div className="mt-2 flex flex-wrap justify-center md:justify-start gap-2">
                        <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-sm border border-white/20">
                          {selectedAlumni.roll}
                        </span>
                        <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-sm border border-white/20">
                          Batch {selectedAlumni.year}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                    <div className="p-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Basic Information</h3>
                          <div className="flex items-center gap-3 text-slate-600">
                            <FaUserGraduate className="text-slate-400" />
                            <span className="text-sm">Batch: <strong>{selectedAlumni.year} - {selectedAlumni.graduationYear || 'N/A'}</strong></span>
                          </div>
                          <div className="flex items-center gap-3 text-slate-600">
                            <FaEnvelope className="text-slate-400" />
                            <span className="text-sm truncate max-w-[200px]">{selectedAlumni.email}</span>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Contact & Location</h3>
                          <div className="flex items-center gap-3 text-slate-600">
                            <FaMapMarkerAlt className="text-slate-400" />
                            <span className="text-sm">{selectedAlumni.state ? `${selectedAlumni.state}, ` : ""}{selectedAlumni.district}, {selectedAlumni.Address}</span>
                          </div>
                          <div className="flex items-center gap-3 text-slate-600 text-sm">
                            <span className="w-5 text-center">📞</span>
                            <span>{selectedAlumni.Phone}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                          <FaKey /> LOGIN DETAILS
                        </h3>
                        <div className="space-y-3">
                          <div className="flex flex-col md:flex-row md:justify-between md:items-center p-3 bg-white rounded-xl border border-slate-200 gap-1 md:gap-0">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email/Username</span>
                            <span className="text-sm font-mono text-slate-700 break-all">{selectedAlumni.email}</span>
                          </div>
                          <div className="flex flex-col md:flex-row md:justify-between md:items-center p-3 bg-white rounded-xl border border-slate-200 gap-1 md:gap-0">
                            <span className="text-xs font-bold text-black bg-slate-100 px-2 py-1 rounded w-fit">ALUMNI</span>
                          </div>
                          <div className="flex flex-col md:flex-row md:justify-between md:items-center p-3 bg-white rounded-xl border border-slate-200 gap-1 md:gap-0">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Last Login</span>
                            <span className="text-sm text-slate-700">{selectedAlumni.lastLogin ? new Date(selectedAlumni.lastLogin).toLocaleString() : 'Never'}</span>
                          </div>
                          <div className="flex flex-col md:flex-row md:justify-between md:items-center p-3 bg-white rounded-xl border border-slate-200 gap-1 md:gap-0">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Last Logout</span>
                            <span className="text-sm text-slate-700">{selectedAlumni.lastLogout ? new Date(selectedAlumni.lastLogout).toLocaleString() : 'N/A'}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => setShowAlumniModal(false)}
                        className="w-full mt-8 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-black transition-all transform hover:scale-[1.02] active:scale-95 shadow-xl shadow-slate-200"
                      >
                        Close Profile
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
            }
            {activeTab === "chapters" && (
              <div className="animate-[fade-in_0.3s]">
                <h2 className="text-3xl font-extrabold mb-6 text-slate-900 border-l-4 border-black pl-4">Manage Alumni Chapters</h2>

                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm mb-8">
                  <h3 className="text-2xl text-slate-900 mt-0 mb-6 font-bold">Add New Chapter</h3>
                  <div className="flex flex-col gap-4 mb-6">
                    <div className={`border-2 border-dashed rounded-xl p-8 mb-4 transition-all flex flex-col items-center gap-4 relative overflow-hidden ${chapterForm.image ? 'border-violet-500 bg-violet-50/50' : 'border-slate-200 bg-slate-50 hover:border-black hover:bg-slate-100'}`}>
                      {chapterForm.image && (
                        <div className="absolute top-2 right-2">
                          <button onClick={() => setChapterForm({ ...chapterForm, image: null })} className="p-2 bg-white rounded-full shadow-sm text-red-500 hover:bg-red-50 transition-colors" title="Remove"><FaTrash size={12} /></button>
                        </div>
                      )}
                      {chapterForm.image ? (
                        <FaCheckCircle size={40} className="text-violet-500 animate-[scale-up_0.2s]" />
                      ) : (
                        <FaGlobeAsia size={40} className="text-slate-300" />
                      )}

                      <label className="cursor-pointer group flex flex-col items-center">
                        <input type="file" accept="image/*" onChange={e => setChapterForm({ ...chapterForm, image: e.target.files[0] })} className="hidden" />
                        <span className="px-6 py-2 rounded-full text-sm font-bold bg-black text-white hover:bg-slate-800 transition-all shadow-md mt-2">
                          {chapterForm.image ? 'Change Photo' : 'Choose Cover Photo'}
                        </span>
                        {chapterForm.image && <span className="mt-2 text-xs font-mono text-black font-bold truncate max-w-[200px]">{chapterForm.image.name}</span>}
                      </label>
                    </div>

                    <input type="text" className="w-full p-4 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-black focus:outline-none transition-all" placeholder="City Name"
                      value={chapterForm.name} onChange={e => setChapterForm({ ...chapterForm, name: e.target.value })} />
                    <textarea className="w-full p-4 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-black focus:outline-none transition-all resize-y min-h-[100px]" rows="3" placeholder="Description about the image / chapter"
                      value={chapterForm.description} onChange={e => setChapterForm({ ...chapterForm, description: e.target.value })}></textarea>
                  </div>
                  <button className={`w-full bg-black text-white p-4 rounded-xl font-bold tracking-wide hover:bg-slate-800 transition-all shadow-md transform active:scale-95 ${isSavingChapter ? "btn-loading" : ""}`} onClick={handleAddChapter} disabled={isSavingChapter}>Establish Chapter</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {chapters.map((chapter) => {
                    const isEditing = editingChapterId === chapter.id;
                    return (
                      <div key={chapter.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 flex flex-col group">
                        <div className="h-[200px] relative overflow-hidden bg-slate-100">
                          {chapter.image ? (
                            <img src={`${API_URL}/${chapter.image}`} alt={chapter.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                              <FaGlobeAsia size={50} />
                            </div>
                          )}
                          {isEditing && (
                            <label className="absolute inset-0 bg-black/50 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                              <input type="file" accept="image/*" className="hidden" onChange={e => setChapterEditForm({ ...chapterEditForm, image: e.target.files[0] })} />
                              <span className="bg-white text-black px-3 py-1 rounded-full text-xs font-bold uppercase">Change Image</span>
                            </label>
                          )}
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                          {isEditing ? (
                            <div className="flex flex-col gap-3 flex-1">
                              <input
                                type="text"
                                className="w-full p-2 border rounded-lg font-bold"
                                value={chapterEditForm.name}
                                onChange={(e) => setChapterEditForm({ ...chapterEditForm, name: e.target.value })}
                              />
                              <textarea
                                className="w-full p-2 border rounded-lg text-sm flex-1"
                                rows="3"
                                value={chapterEditForm.description}
                                onChange={(e) => setChapterEditForm({ ...chapterEditForm, description: e.target.value })}
                              />
                              <div className="flex gap-2 mt-2">
                                <button className={`flex-1 bg-green-500 text-white py-2 rounded-lg font-bold text-xs ${isSavingChapter ? "btn-loading" : ""}`} onClick={() => handleSaveChapterEdit(chapter.id)} disabled={isSavingChapter}>Save Changes</button>
                                <button className="flex-1 bg-slate-200 text-slate-700 py-2 rounded-lg font-bold text-xs" onClick={() => setEditingChapterId(null)} disabled={isSavingChapter}>Cancel Process</button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <h3 className="text-xl font-bold text-slate-800 mb-2">{chapter.name}</h3>
                              <p className="text-slate-500 text-sm leading-relaxed mb-6 flex-1 line-clamp-3">{chapter.description}</p>
                              <div className="flex gap-2 mt-auto pt-4 border-t border-slate-100">

                                <button className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-lg font-bold text-xs hover:bg-black hover:text-white transition-colors" onClick={() => handleEditChapter(chapter)}>Edit Details</button>
                                <button className="flex-1 bg-red-50 text-red-600 py-2 rounded-lg font-bold text-xs hover:bg-red-500 hover:text-white transition-colors" onClick={() => handleDeleteChapter(chapter.id)}>Delete Record</button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
            }
            {showAttendeesModal && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[fade-in_0.2s]">
                <div className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl animate-[slide-up_0.3s]">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-900">Event Attendees</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Total: {selectedEventAttendees.length} People</p>
                    </div>
                    <button onClick={() => setShowAttendeesModal(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-slate-400 hover:text-black hover:shadow-md transition-all">×</button>
                  </div>
                  <div className="max-h-[60vh] overflow-y-auto p-4">
                    {selectedEventAttendees.length === 0 ? (
                      <div className="text-center py-12 text-slate-400 font-bold italic">No one has joined this event yet.</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="text-left border-b border-slate-100">
                              <th className="pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Name</th>
                              <th className="pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</th>
                              <th className="pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</th>
                              <th className="pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Joined On</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {selectedEventAttendees.map(attendee => (
                              <tr key={attendee.id} className="hover:bg-slate-50">
                                <td className="py-4 text-sm font-bold text-slate-900">{attendee.userName}</td>
                                <td className="py-4 text-xs font-bold text-slate-500">{attendee.userDepartment || "N/A"}</td>
                                <td className="py-4 text-xs text-slate-600 font-mono">{attendee.userEmail}</td>
                                <td className="py-4 text-[10px] text-slate-400 font-bold">{new Date(attendee.createdAt).toLocaleDateString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setShowAttendeesModal(false)} className="px-6 py-2 bg-black text-white rounded-xl text-xs font-bold uppercase tracking-widest">Close Window</button>
                  </div>
                </div>
              </div>
            )
            }
            {activeTab === "batch" && (
              <div className="animate-[fade-in_0.3s]">
                <h2 className="text-3xl font-extrabold mb-2 text-slate-900 border-l-4 border-black pl-4">Batch Group Management</h2>
                <p className="text-sm text-slate-400 font-medium mb-6 pl-5">Users are automatically grouped by their Department and Year of admission. Click <strong>View</strong> on any batch to see members, reports, and chat history.</p>

                {/* All Batch Groups */}
                <div className="mb-10">
                  <AdminBatchView API_URL={API_URL} />
                </div>


              </div>
            )}
          </main >
        </div >
      </div>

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
                    {(viewingMessage.sender || "Unknown").charAt(0)}
                  </div>
                  <div>
                    <p className="text-base font-black text-slate-800 leading-none">{viewingMessage.sender || "Unknown Sender"}</p>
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
    </>
  );
};

export default AdminPage;


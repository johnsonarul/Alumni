import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { FaUsers, FaPaperPlane, FaUserCircle, FaGraduationCap, FaComments, FaLock, FaExclamationTriangle, FaBan } from "react-icons/fa";

const BatchGroup = ({ userProfile }) => {
    const [messages, setMessages] = useState([]);
    const [members, setMembers] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [showMembers, setShowMembers] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [adminNote, setAdminNote] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [isUserBlocked, setIsUserBlocked] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchBatchData = useCallback(async () => {
        if (!userProfile.Department || !userProfile.year) return;

        // Clean strings to handle hidden newlines/spaces from old sessions
        const cleanDept = String(userProfile.Department).replace(/\s+/g, " ").trim();
        const cleanYear = String(userProfile.year).replace(/\s+/g, " ").trim();

        try {
            const [msgRes, memRes, lockRes] = await Promise.all([
                axios.get(`${API_URL}/api/batch/messages?department=${encodeURIComponent(cleanDept)}&year=${encodeURIComponent(cleanYear)}`),
                axios.get(`${API_URL}/api/batch/members?department=${encodeURIComponent(cleanDept)}&year=${encodeURIComponent(cleanYear)}`),
                axios.get(`${API_URL}/api/batch/lock-status?department=${encodeURIComponent(cleanDept)}&year=${encodeURIComponent(cleanYear)}&userId=${userProfile.id}`)
            ]);
            setMessages(msgRes.data);
            setMembers(memRes.data);
            setIsLocked(lockRes.data.isLocked);
            setAdminNote(lockRes.data.adminNote);
            setIsUserBlocked(lockRes.data.isUserBlocked);
        } catch (error) {
            console.error("Error fetching batch data:", error);
        } finally {
            setLoading(false);
        }
    }, [userProfile.Department, userProfile.year, userProfile.id]);

    useEffect(() => {
        fetchBatchData();
        const interval = setInterval(fetchBatchData, 5000);
        return () => clearInterval(interval);
    }, [fetchBatchData]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || isSending) return;

        setIsSending(true);
        const payload = {
            department: String(userProfile.Department).replace(/\s+/g, " ").trim(),
            year: String(userProfile.year).replace(/\s+/g, " ").trim(),
            senderName: userProfile.name,
            senderEmail: userProfile.email,
            content: newMessage,
            profilePhoto: userProfile.profilePhoto
        };

        try {
            const response = await axios.post(`${API_URL}/api/batch/messages`, payload);
            setMessages([...messages, response.data]);
            setNewMessage("");
        } catch (error) {
            const msg = error.response?.data?.message;
            if (msg) alert(msg);
            else console.error("Error sending message:", error);
        } finally {
            setIsSending(false);
        }
    };

    if (loading && messages.length === 0) {
        return (
            <div className="flex items-center justify-center h-[50vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-slate-900"></div>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Loading Batch Chat...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[85vh] md:h-[75vh] bg-slate-50 rounded-2xl md:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-[fade-in_0.3s] relative">
            {/* Header */}
            <div className="px-4 py-4 md:px-6 md:py-5 bg-slate-900 text-white flex justify-between items-center z-20 shadow-lg">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-xl flex items-center justify-center text-lg backdrop-blur-md border border-white/20">
                        {isLocked ? <FaLock className="text-red-400" /> : <FaUsers className="text-white" />}
                    </div>
                    <div>
                        <h3 className="text-sm md:text-base font-black tracking-tight leading-tight flex items-center gap-2">
                            Class of {userProfile.year}
                            {isLocked && <span className="text-[9px] bg-red-500/80 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-widest">Locked</span>}
                        </h3>
                        <p className="text-white/50 text-[10px] md:text-xs font-bold uppercase tracking-[0.15em] flex items-center gap-2">
                            {isLocked
                                ? <span className="text-red-400">Messaging disabled by admin</span>
                                : <><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>{members.length} Members</>
                            }
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setShowMembers(!showMembers)}
                    className="lg:hidden p-2 bg-white/10 rounded-lg text-white hover:bg-white/20 transition-colors"
                >
                    <FaUsers size={20} />
                </button>
            </div>

            <div className="flex-1 flex overflow-hidden relative">

                {/* Admin Note Banner */}
                {adminNote && (
                    <div className="absolute top-0 left-0 right-0 bg-amber-50 border-b border-amber-100 p-3 z-30 flex items-start gap-3 shadow-sm animate-slide-down">
                        <div className="p-1.5 bg-amber-100 rounded-lg shrink-0">
                            <FaExclamationTriangle className="text-amber-600 text-xs" />
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-0.5">Admin Announcement</h4>
                            <p className="text-xs font-medium text-slate-800 leading-snug">{adminNote}</p>
                        </div>
                    </div>
                )}

                {/* Chat Area */}
                <div className={`flex-1 flex flex-col transition-all duration-300 ${showMembers ? 'blur-sm md:blur-none opacity-50 md:opacity-100' : ''}`}>
                    <div className={`flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6 scroll-smooth bg-white/50 ${adminNote ? 'pt-20' : ''}`}>
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full opacity-20 text-center px-10 grayscale">
                                <FaComments size={64} className="mb-4" />
                                <h4 className="text-xl font-black uppercase tracking-tighter">Private Batch Room</h4>
                                <p className="text-sm font-bold">Encrypted connection active.</p>
                            </div>
                        ) : (
                            messages.map((msg, index) => {
                                const isMe = msg.senderEmail === userProfile.email;
                                return (
                                    <div key={msg.id || index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-[slide-up_0.2s]`}>
                                        <div className={`flex items-end gap-2 md:gap-3 max-w-[85%] md:max-w-[75%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                            {!isMe && (
                                                <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg overflow-hidden shrink-0 border border-slate-200 shadow-sm bg-white">
                                                    {msg.profilePhoto ? (
                                                        <img src={msg.profilePhoto} alt={msg.senderName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <FaUserCircle className="w-full h-full text-slate-300" />
                                                    )}
                                                </div>
                                            )}
                                            <div className={`relative px-4 py-3 md:p-4 rounded-2xl shadow-sm text-xs md:text-sm ${isMe
                                                ? 'bg-slate-900 text-white rounded-br-none shadow-slate-200'
                                                : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none shadow-sm'
                                                }`}>
                                                {!isMe && (
                                                    <p className="text-[10px] font-black uppercase tracking-widest mb-1 text-slate-400">
                                                        {msg.senderName.split(' ')[0]}
                                                    </p>
                                                )}
                                                <p className="leading-relaxed font-semibold tracking-tight whitespace-pre-wrap">{msg.content}</p>
                                                <p className={`text-[8px] md:text-[9px] mt-2 font-black uppercase tracking-widest ${isMe ? 'text-slate-500' : 'text-slate-300'}`}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-3 md:p-4 bg-white border-t border-slate-100 z-10">
                        {isUserBlocked ? (
                            <div className="flex items-center justify-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100">
                                <FaBan className="text-red-400" size={16} />
                                <p className="text-sm font-bold text-red-500">You are blocked by Admin from messaging in this batch.</p>
                            </div>
                        ) : isLocked ? (
                            <div className="flex items-center justify-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100">
                                <FaLock className="text-red-400" size={16} />
                                <p className="text-sm font-bold text-red-500">Messaging has been disabled by the admin for this batch.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSendMessage} className="flex gap-2 bg-slate-50 p-1 rounded-2xl border border-slate-200 focus-within:border-slate-400 transition-all shadow-inner">
                                <input
                                    type="text"
                                    placeholder="Message batch mates..."
                                    className="flex-1 px-4 py-3 bg-transparent border-none font-bold text-slate-800 outline-none text-sm placeholder:text-slate-300"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim() || isSending}
                                    className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-black disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-lg active:scale-95 shrink-0"
                                >
                                    <FaPaperPlane size={16} />
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* Sidebar - Members */}
                <div className={`
                    absolute lg:relative inset-y-0 right-0 w-72 md:w-80 bg-white border-l border-slate-200 flex flex-col z-30 transform transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none
                    ${showMembers ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
                    ${!showMembers && 'hidden lg:flex'}
                `}>
                    <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                        <div>
                            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 m-0">Members</h4>
                            <p className="text-[10px] font-bold text-slate-400">{members.length} alumni in this class</p>
                        </div>
                        <button onClick={() => setShowMembers(false)} className="lg:hidden p-2 text-slate-400">
                            <FaUsers />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
                        {members.map((member, index) => (
                            <div key={member.id || index} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors group">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 shrink-0">
                                    {member.profilePhoto ? (
                                        <img src={member.profilePhoto} alt={member.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                                            <FaUserCircle size={20} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-black text-slate-800 truncate m-0">{member.name}</p>
                                    <p className="text-[9px] text-slate-400 font-bold truncate uppercase tracking-tighter m-0">{member.roll || 'Verified Alumni'}</p>
                                </div>
                                {member.email === userProfile.email ? (
                                    <span className="px-2 py-0.5 bg-slate-900 text-[8px] text-white font-black rounded-full uppercase tracking-widest">You</span>
                                ) : (
                                    <button
                                        onClick={async () => {
                                            const reason = prompt(`Report ${member.name} for inappropriate behavior? \n\nPlease describe the issue:`);
                                            if (reason) {
                                                try {
                                                    await axios.post(`${API_URL}/api/batch/report`, {
                                                        reporterEmail: userProfile.email,
                                                        reportedId: member.id,
                                                        department: userProfile.Department,
                                                        year: userProfile.year,
                                                        reason
                                                    });
                                                    alert("Report submitted to Admin.");
                                                } catch (err) {
                                                    alert("Failed to submit report.");
                                                }
                                            }
                                        }}
                                        className="text-[9px] font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 py-1 rounded transition-colors"
                                    >
                                        Report
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="p-4 md:p-6 bg-white border-t border-slate-100">
                        <div className="bg-slate-900 rounded-2xl p-4 md:p-5 text-white shadow-xl">
                            <FaGraduationCap size={28} className="mb-3 text-slate-500" />
                            <h4 className="text-sm font-black mb-1">Batch Room</h4>
                            <p className="text-[9px] font-bold text-slate-400 uppercase leading-relaxed tracking-wider opacity-80">
                                Exclusive space for {userProfile.Department} class of {userProfile.year}.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BatchGroup;

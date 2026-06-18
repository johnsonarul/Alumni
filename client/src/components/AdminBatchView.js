import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    FaUsers, FaLock, FaBan, FaExclamationTriangle,
    FaArrowLeft, FaComments, FaUserCircle, FaCheckCircle, FaShieldAlt
} from 'react-icons/fa';

/* ─────────────────────────────────────────────
   CARD GRID VIEW  (list of all batch groups)
───────────────────────────────────────────── */
const BatchCard = ({ group, onClick }) => {
    const colors = [
        'from-violet-500 to-indigo-500',
        'from-sky-500 to-cyan-500',
        'from-emerald-500 to-teal-500',
        'from-orange-500 to-amber-500',
        'from-pink-500 to-rose-500',
        'from-purple-500 to-fuchsia-500',
    ];
    const colorIdx = (group.department.length + parseInt(group.year)) % colors.length;
    const gradient = colors[colorIdx];

    return (
        <div
            onClick={onClick}
            className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col items-center text-center cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group relative overflow-hidden"
        >
            {/* Locked badge */}
            {group.isLocked && (
                <div className="absolute top-3 right-3 bg-red-100 text-red-500 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full flex items-center gap-1">
                    <FaLock size={7} /> Locked
                </div>
            )}
            {/* Report badge */}
            {group.pendingReports > 0 && (
                <div className="absolute top-3 left-3 bg-amber-100 text-amber-600 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full flex items-center gap-1">
                    <FaExclamationTriangle size={7} /> {group.pendingReports}
                </div>
            )}

            {/* Icon */}
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                <FaUsers size={26} className="text-white" />
            </div>

            {/* Title */}
            <h3 className="text-base font-black text-slate-900 mb-1">Batch {group.year}</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mb-3 px-2">{group.department}</p>

            {/* Member count pill */}
            <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded-full">
                <FaUsers size={10} /> {group.memberCount} Member{group.memberCount !== 1 ? 's' : ''}
            </span>
        </div>
    );
};

/* ─────────────────────────────────────────────
   DETAIL VIEW  (single batch expanded)
───────────────────────────────────────────── */
const BatchDetailView = ({ group, API_URL, onBack, onGroupUpdate }) => {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isLocked, setIsLocked] = useState(group.isLocked);
    const [togglingLock, setTogglingLock] = useState(false);
    const [adminNote, setAdminNote] = useState('');
    const [noteEditing, setNoteEditing] = useState(false);
    const [noteSaved, setNoteSaved] = useState(false);
    const [activeTab, setActiveTab] = useState('members'); // members | reports | chat

    const fetchDetails = useCallback(async () => {
        try {
            const [memRes, msgRes, repRes] = await Promise.all([
                axios.get(`${API_URL}/api/batch/members`, { params: { department: group.department, year: group.year } }),
                axios.get(`${API_URL}/api/batch/messages`, { params: { department: group.department, year: group.year } }),
                axios.get(`${API_URL}/api/batch/reports`, { params: { department: group.department, year: group.year } })
            ]);
            setDetails({
                members: memRes.data,
                messages: msgRes.data,
                reports: repRes.data.filter(r => r.status === 'Pending')
            });
        } catch (err) {
            console.error('Error fetching batch details', err);
        } finally {
            setLoading(false);
        }
    }, [API_URL, group.department, group.year]);

    useEffect(() => {
        fetchDetails();
        const interval = setInterval(fetchDetails, 5000); // Poll every 5 seconds
        return () => clearInterval(interval);
    }, [fetchDetails]);

    useEffect(() => {
        if (group.adminNote) setAdminNote(group.adminNote);
    }, [group]);

    const handleToggleLock = async () => {
        setTogglingLock(true);
        try {
            if (isLocked) {
                await axios.post(`${API_URL}/api/batch/unlock`, { department: group.department, year: group.year });
                setIsLocked(false);
            } else {
                await axios.post(`${API_URL}/api/batch/lock`, { department: group.department, year: group.year });
                setIsLocked(true);
            }
            onGroupUpdate();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to toggle lock');
        } finally {
            setTogglingLock(false);
        }
    };

    const handleBlockUser = async (member) => {
        const reason = prompt(`Block ${member.name} from this batch? Enter reason:`);
        if (!reason) return;
        try {
            await axios.post(`${API_URL}/api/batch/block`, {
                userId: member.id,
                department: group.department,
                year: group.year,
                reason
            });
            alert('User blocked successfully.');
            fetchDetails();
            onGroupUpdate();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to block user');
        }
    };

    const handleUnblockUser = async (member) => {
        if (!window.confirm(`Unblock ${member.name}?`)) return;
        try {
            await axios.post(`${API_URL}/api/batch/unblock`, { userId: member.id });
            alert('User unblocked.');
            fetchDetails();
            onGroupUpdate();
        } catch (err) {
            alert('Failed to unblock user');
        }
    };

    const handleDismissReport = async (reportId) => {
        try {
            await axios.post(`${API_URL}/api/batch/report/dismiss`, { reportId });
            fetchDetails();
            onGroupUpdate();
        } catch (err) {
            alert('Failed to dismiss report');
        }
    };

    const handleBlockFromReport = async (report) => {
        if (!window.confirm(`Block ${report.reportedName}?`)) return;
        try {
            await axios.post(`${API_URL}/api/batch/block`, {
                userId: report.reportedId,
                department: report.department,
                year: report.year,
                reason: report.reason
            });
            alert('User blocked.');
            fetchDetails();
            onGroupUpdate();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to block');
        }
    };

    const handleSaveNote = async () => {
        try {
            await axios.post(`${API_URL}/api/batch/note`, {
                department: group.department,
                year: group.year,
                note: adminNote
            });
            setNoteEditing(false);
            setNoteSaved(true);
            setTimeout(() => setNoteSaved(false), 3000);
            onGroupUpdate(); // Refresh parent
        } catch (err) {
            alert("Failed to save note");
        }
    };

    return (
        <div className="animate-[fade-in_0.2s]">
            {/* Back button + Header */}
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"
                >
                    <FaArrowLeft size={14} /> Back to Groups
                </button>
            </div>

            {/* Batch Title Bar */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <div>
                    <h2 className="text-2xl font-black text-slate-900">Batch {group.year}</h2>
                    <p className="text-sm text-slate-500 font-medium mt-0.5">{group.department}</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold">
                    <FaUsers size={14} /> {details ? details.members.length : group.memberCount} Members
                </div>
            </div>

            {/* Group Controls Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                    <FaShieldAlt size={12} className="text-amber-500" />
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Group Controls</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Messaging Toggle */}
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Messaging Status</p>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleToggleLock}
                                disabled={togglingLock}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all ${isLocked
                                    ? 'bg-red-500 text-white hover:bg-red-600 shadow-red-200 shadow-md'
                                    : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-200 shadow-md'
                                    } ${togglingLock ? 'opacity-60 cursor-not-allowed' : ''}`}
                            >
                                {isLocked ? <><FaLock size={12} /> Messaging Locked</> : <><FaComments size={12} /> Messaging Active</>}
                            </button>
                            <span className="text-xs text-slate-400 font-medium">
                                {isLocked ? 'Members cannot send messages.' : 'Messaging active.'}
                            </span>
                        </div>
                    </div>

                    {/* Admin Note */}
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Admin Note / Announcement</p>
                        <div className="flex gap-2">
                            <textarea
                                value={adminNote}
                                onChange={e => { setAdminNote(e.target.value); setNoteEditing(true); setNoteSaved(false); }}
                                placeholder="Add a specific note for this batch (optional)..."
                                rows={2}
                                className="flex-1 text-sm px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-400 resize-none"
                            />
                            <div className="flex flex-col gap-1.5">
                                {noteSaved ? (
                                    <button className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white text-xs font-black rounded-xl whitespace-nowrap">
                                        <FaCheckCircle size={10} /> Saved
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleSaveNote}
                                        disabled={!noteEditing}
                                        className="px-3 py-2 bg-slate-900 text-white text-xs font-black rounded-xl hover:bg-black transition-colors disabled:opacity-40 whitespace-nowrap"
                                    >
                                        Save Note
                                    </button>
                                )}
                                <button
                                    onClick={() => { setNoteEditing(true); setNoteSaved(false); }}
                                    className="px-3 py-2 bg-slate-100 text-slate-600 text-xs font-black rounded-xl hover:bg-slate-200 transition-colors whitespace-nowrap"
                                >
                                    Edit
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-4 bg-slate-100 p-1 rounded-xl w-fit">
                {[
                    { id: 'members', label: `Members${details ? ` (${details.members.length})` : ''}`, icon: FaUsers },
                    { id: 'reports', label: `Reports${details ? ` (${details.reports.length})` : ''}`, icon: FaExclamationTriangle },
                    { id: 'chat', label: `Chat${details ? ` (${details.messages.length})` : ''}`, icon: FaComments },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all ${activeTab === tab.id
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        <tab.icon size={10} /> {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {loading ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-slate-900 mx-auto mb-3"></div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Loading...</p>
                </div>
            ) : details && (
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">

                    {/* MEMBERS TAB */}
                    {activeTab === 'members' && (
                        <div>
                            {details.members.length === 0 ? (
                                <div className="p-12 text-center text-slate-400 text-sm font-bold">No members in this batch.</div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
                                    {details.members.map((member, index) => (
                                        <div key={member.id || index} className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${member.isBlocked ? 'bg-red-50 border-red-100' : 'bg-slate-50 border-slate-100 hover:border-slate-200 hover:shadow-sm'}`}>
                                            {/* Avatar */}
                                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0 shadow-sm">
                                                {member.profilePhoto
                                                    ? <img src={member.profilePhoto} alt={member.name} className="w-full h-full object-cover" onError={e => { e.target.onerror = null; e.target.style.display = 'none'; }} />
                                                    : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300">
                                                        <FaUserCircle size={22} className="text-slate-400" />
                                                    </div>
                                                }
                                            </div>
                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-black text-slate-900 truncate">{member.name}</p>
                                                {member.roll && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Roll: {member.roll}</p>}
                                                {member.district && <p className="text-[10px] text-slate-400">{member.district}</p>}
                                                {member.isBlocked && (
                                                    <span className="text-[9px] font-black text-red-500 uppercase tracking-widest">● Blocked</span>
                                                )}
                                            </div>
                                            {/* Action */}
                                            <div>
                                                {member.isBlocked ? (
                                                    <button
                                                        onClick={() => handleUnblockUser(member)}
                                                        className="text-[9px] font-black text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 rounded-lg transition-colors"
                                                    >Restore Access</button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleBlockUser(member)}
                                                        className="text-[9px] font-black text-red-500 bg-red-50 hover:bg-red-100 border border-red-200 px-2 py-1 rounded-lg transition-colors flex items-center gap-1"
                                                    ><FaBan size={8} /> Block</button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* REPORTS TAB */}
                    {activeTab === 'reports' && (
                        <div className="p-5">
                            {details.reports.length === 0 ? (
                                <div className="py-12 text-center">
                                    <FaCheckCircle size={32} className="mx-auto text-emerald-300 mb-3" />
                                    <p className="text-sm font-bold text-slate-400">No pending reports for this batch.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {details.reports.map((report, index) => (
                                        <div key={report.id || index} className="flex items-start gap-4 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                                            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                                                <FaExclamationTriangle size={14} className="text-amber-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                                    <span className="text-sm font-black text-slate-900">{report.reportedName}</span>
                                                    <span className="text-[9px] font-bold text-slate-400">reported by {report.reporterName}</span>
                                                </div>
                                                <p className="text-xs text-slate-600 italic mb-3">"{report.reason}"</p>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleBlockFromReport(report)}
                                                        className="px-3 py-1.5 bg-red-500 text-white text-[10px] font-black uppercase rounded-lg hover:bg-red-600 transition-colors"
                                                    >Restrict User</button>
                                                    <button
                                                        onClick={() => handleDismissReport(report.id)}
                                                        className="px-3 py-1.5 bg-slate-200 text-slate-600 text-[10px] font-black uppercase rounded-lg hover:bg-slate-300 transition-colors"
                                                    >Close Details</button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* CHAT TAB */}
                    {activeTab === 'chat' && (
                        <div className="p-5">
                            {details.messages.length === 0 ? (
                                <div className="py-12 text-center">
                                    <FaComments size={32} className="mx-auto text-slate-200 mb-3" />
                                    <p className="text-sm font-bold text-slate-400">No messages yet in this batch.</p>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                                    {[...details.messages].reverse().map((msg, index) => (
                                        <div key={msg.id || index} className="flex gap-3 items-start p-3 bg-slate-50 rounded-xl">
                                            <div className="w-8 h-8 rounded-lg bg-slate-200 overflow-hidden shrink-0">
                                                {msg.profilePhoto
                                                    ? <img src={msg.profilePhoto} alt="" className="w-full h-full object-cover" />
                                                    : <div className="w-full h-full flex items-center justify-center"><FaUserCircle size={16} className="text-slate-400" /></div>
                                                }
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-baseline gap-2 mb-0.5">
                                                    <span className="text-xs font-black text-slate-800">{msg.senderName}</span>
                                                    <span className="text-[9px] text-slate-400 font-mono">
                                                        {new Date(msg.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
const AdminBatchView = ({ API_URL }) => {
    const [batchGroups, setBatchGroups] = useState([]);
    const [loadingGroups, setLoadingGroups] = useState(true);
    const [selectedGroup, setSelectedGroup] = useState(null);

    const fetchGroups = useCallback(async () => {
        try {
            const res = await axios.get(`${API_URL}/api/batch/groups`);
            setBatchGroups(res.data);
        } catch (err) {
            console.error('Error fetching batch groups', err);
        } finally {
            setLoadingGroups(false);
        }
    }, [API_URL]);

    useEffect(() => {
        fetchGroups();
        const interval = setInterval(fetchGroups, 15000);
        return () => clearInterval(interval);
    }, [fetchGroups]);

    if (loadingGroups) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-slate-900"></div>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Loading Batch Groups...</p>
                </div>
            </div>
        );
    }

    /* Detail view */
    if (selectedGroup) {
        return (
            <BatchDetailView
                group={selectedGroup}
                API_URL={API_URL}
                onBack={() => setSelectedGroup(null)}
                onGroupUpdate={fetchGroups}
            />
        );
    }

    /* Grid view */
    if (batchGroups.length === 0) {
        return (
            <div className="p-16 text-center bg-white rounded-2xl border border-dashed border-slate-200">
                <FaUsers size={40} className="mx-auto text-slate-200 mb-4" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No batch groups found.</p>
                <p className="text-slate-300 text-xs mt-1">Users need to sign up with a Department and Year.</p>
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-5">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                    {batchGroups.length} Batch Group{batchGroups.length !== 1 ? 's' : ''}
                </p>
                <button
                    onClick={fetchGroups}
                    className="text-xs font-bold text-slate-500 hover:text-black px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                >↻ Refresh</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {batchGroups.map((group, index) => (
                    <BatchCard
                        key={`${group.department}|${group.year}` || index}
                        group={group}
                        onClick={() => setSelectedGroup(group)}
                    />
                ))}
            </div>
        </div>
    );
};

export default AdminBatchView;

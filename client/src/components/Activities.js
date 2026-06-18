import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import axios from 'axios';
import { FaFilePdf, FaCalendarAlt, FaDownload } from 'react-icons/fa';
import { API_URL } from "../config";

const Activities = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDocs = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/files`);
                const filtered = res.data.filter(doc => doc.category === 'Activities');
                setDocuments(filtered);
            } catch (err) {
                console.error("Error fetching activities:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDocs();
    }, []);

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-50 pt-24 pb-16 font-sans">
                <div className="container mx-auto px-6">
                    <div className="max-w-4xl mx-auto">
                        <div className="mb-12 text-center">
                            <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">Activities &amp; Reports</h1>
                            <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
                                Explore the latest activities, event reports, and annual publications from our alumni association.
                            </p>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-20">
                                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : documents.length === 0 ? (
                            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
                                <div className="text-6xl mb-6 opacity-20">📄</div>
                                <h3 className="text-xl font-bold text-slate-400">No activities documents found yet.</h3>
                                <p className="text-slate-400 mt-2">Check back soon for latest updates.</p>
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {documents.map((doc) => (
                                    <div key={doc.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-6 transition-all hover:shadow-md group">
                                        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-xl flex items-center justify-center text-3xl shrink-0 group-hover:scale-110 transition-transform">
                                            <FaFilePdf />
                                        </div>
                                        <div className="flex-1 text-center md:text-left">
                                            <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                                                {doc.originalName.replace('.pdf', '')}
                                            </h3>
                                            <div className="flex items-center justify-center md:justify-start gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                                <span className="flex items-center gap-1.5"><FaCalendarAlt /> {new Date(doc.createdAt).toLocaleDateString()}</span>
                                                <span className="px-2 py-0.5 bg-slate-100 rounded">{(doc.size / 1024 / 1024).toFixed(2)} MB</span>
                                            </div>
                                        </div>
                                        <a
                                            href={`${API_URL}/api/files/${doc.filename}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200 transform hover:scale-105 active:scale-95 whitespace-nowrap"
                                        >
                                            <FaDownload /> View Document
                                        </a>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default Activities;

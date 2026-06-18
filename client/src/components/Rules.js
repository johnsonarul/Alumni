import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import axios from 'axios';
import { API_URL } from "../config";
import { FaFilePdf, FaShieldAlt, FaDownload } from 'react-icons/fa';

const Rules = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDocs = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/files`);
                const filtered = res.data.filter(doc => doc.category === 'Rules');
                setDocuments(filtered);
            } catch (err) {
                console.error("Error fetching rules:", err);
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
                            <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">Association Rules &amp; Guidelines</h1>
                            <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
                                Official bylaws, constitutional documents, and membership guidelines of the Arul Anandar College Alumni Association.
                            </p>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-20">
                                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : documents.length === 0 ? (
                            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
                                <div className="text-6xl mb-6 opacity-20"><FaShieldAlt className="mx-auto" /></div>
                                <h3 className="text-xl font-bold text-slate-400">No official rules documents uploaded yet.</h3>
                                <p className="text-slate-400 mt-2">Administrative documents will be visible here once published.</p>
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {documents.map((doc) => (
                                    <div key={doc.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-6 transition-all hover:shadow-md group">
                                        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-3xl shrink-0 group-hover:scale-110 transition-transform">
                                            <FaFilePdf />
                                        </div>
                                        <div className="flex-1 text-center md:text-left">
                                            <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors uppercase tracking-tight">
                                                {doc.originalName.replace('.pdf', '')}
                                            </h3>
                                            <div className="flex items-center justify-center md:justify-start gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                                <span className="flex items-center gap-1.5"><FaShieldAlt /> Association Guideline</span>
                                                <span className="px-2 py-0.5 bg-slate-100 rounded">{(doc.size / 1024 / 1024).toFixed(2)} MB</span>
                                            </div>
                                        </div>
                                        <a
                                            href={`${API_URL}/api/files/${doc.filename}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-black transition-all shadow-lg transform hover:scale-105 active:scale-95 whitespace-nowrap"
                                        >
                                            <FaDownload /> Download PDF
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

export default Rules;

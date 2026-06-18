import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from './Navbar';
import { API_URL } from "../config";
import { FaMapMarkerAlt, FaFilePdf, FaArrowLeft, FaDownload, FaGlobeAsia } from 'react-icons/fa';

const ChapterDetails = () => {
    const { id } = useParams();
    const [chapter, setChapter] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchChapterDetails = async () => {
            try {
                // Fetch specific chapter details
                // First try getting all chapters and finding the one (fallback if /:id endpoint doesn't exist)
                const chaptersRes = await axios.get(`${API_URL}/api/chapters`);
                const foundChapter = chaptersRes.data.find(c => c.id === parseInt(id) || c._id === id);

                setChapter(foundChapter);

                if (foundChapter) {
                    // Fetch all files and filter for this chapter
                    const filesRes = await axios.get(`${API_URL}/api/files`);
                    const chapterDocs = filesRes.data.filter(
                        doc => doc.category === 'chapter' && doc.chapterCity === foundChapter.name
                    );
                    setDocuments(chapterDocs);
                }
            } catch (error) {
                console.error("Error fetching chapter details:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchChapterDetails();
    }, [id]);

    const getImageSrc = (img) => {
        if (!img) return null;
        if (img.startsWith("http") || img.startsWith("data:")) return img;
        return `${API_URL}/${img}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
            </div>
        );
    }

    if (!chapter) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                <Navbar />
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                    <h2 className="text-2xl font-bold text-slate-800 mb-4">Chapter Not Found</h2>
                    <Link to="/ChapterContent" className="btn px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors">
                        Back to Chapters
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans pb-20">
            <Navbar />

            {/* Header / Hero */}
            <div className="bg-slate-900 text-white pt-32 pb-12 px-6">
                <div className="container mx-auto max-w-5xl">
                    <Link to="/ChapterContent" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 text-sm font-bold uppercase tracking-wider">
                        <FaArrowLeft /> Back to All Chapters
                    </Link>
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl overflow-hidden bg-slate-800 shrink-0 border-4 border-slate-700 shadow-xl">
                            {chapter.image ? (
                                <img src={getImageSrc(chapter.image)} alt={chapter.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-500">
                                    <FaGlobeAsia size={40} />
                                </div>
                            )}
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight text-white">{chapter.name}</h1>
                            <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-300">
                                <span className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-full">
                                    <FaMapMarkerAlt className="text-amber-400" /> {chapter.name.split(' ')[0]}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto max-w-5xl px-6 -mt-8">
                <div className="">
                    {/* Left Main Content */}
                    <div className="space-y-8">
                        {/* About Section */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                            <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">About This Chapter</h2>
                            <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{chapter.description}</p>
                        </div>

                        {/* Documents Section */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                            <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-2">Chapter Documents</h2>

                            {documents.length === 0 ? (
                                <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                    <FaFilePdf className="mx-auto text-3xl text-slate-300 mb-2" />
                                    <p className="text-slate-500 text-sm">No documents available for this chapter yet.</p>
                                </div>
                            ) : (
                                <div className="grid gap-4">
                                    {documents.map(doc => (
                                        <div key={doc.id} className="flex items-center gap-4 p-4 border border-slate-100 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-100 transition-all group">
                                            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-red-500 text-2xl shadow-sm border border-slate-100">
                                                <FaFilePdf />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-slate-800 truncate group-hover:text-blue-700 transition-colors">{doc.originalName}</h4>
                                                <p className="text-xs text-slate-400">{new Date(doc.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <a
                                                href={`${API_URL}/api/files/${doc.filename}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn px-4 py-2 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                                            >
                                                <FaDownload size={12} /> Download
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChapterDetails;

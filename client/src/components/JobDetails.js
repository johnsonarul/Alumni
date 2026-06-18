import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { API_URL } from "../config";
import Navbar from "./Navbar";
import Footer from "./Footer";
import {
    FaBriefcase,
    FaMapMarkerAlt,
    FaBuilding,
    FaArrowLeft,
    FaExternalLinkAlt,
    FaCheckCircle,
    FaClock
} from "react-icons/fa";

const JobDetails = () => {
    const { id } = useParams();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchJobDetails = async () => {
            try {
                const response = await axios.get(`${API_URL}/api/jobs/${id}`);
                setJob(response.data);
            } catch (err) {
                console.error("Error fetching job details:", err);
                setError("Failed to load job details. The job might have been removed or does not exist.");
            } finally {
                setLoading(false);
            }
        };

        fetchJobDetails();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600"></div>
                </div>
                <Footer />
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                <Navbar />
                <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
                    <div className="bg-white p-8 rounded-3xl shadow-lg max-w-lg w-full">
                        <div className="text-6xl mb-4">😕</div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">Job Not Found</h2>
                        <p className="text-slate-500 mb-6">{error || "The job you are looking for is unavailable."}</p>
                        <Link to="/jobs" className="btn inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full font-bold hover:bg-blue-700 transition-all">
                            <FaArrowLeft /> Back to Jobs
                        </Link>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
            <Navbar />

            {/* Header / Banner */}
            <div className="bg-slate-900 text-white pt-32 pb-12 px-6 relative overflow-hidden">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-3xl opacity-20 transform translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600 rounded-full blur-3xl opacity-20 transform -translate-x-1/2 translate-y-1/2 pointer-events-none"></div>

                <div className="container mx-auto max-w-6xl relative z-10">
                    <Link to="/jobs" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors font-bold text-sm uppercase tracking-wider">
                        <FaArrowLeft /> Back to Jobs
                    </Link>

                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        <div className="w-20 h-20 md:w-32 md:h-32 bg-white rounded-2xl flex items-center justify-center text-4xl shadow-2xl flex-shrink-0 border-4 border-slate-800">
                            <FaBuilding className="text-slate-800" />
                        </div>
                        <div className="flex-1">
                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black mb-4 leading-tight text-white">{job.title}</h1>

                            <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm md:text-base text-slate-300 font-medium">
                                <span className="flex items-center gap-2">
                                    <FaBuilding className="text-blue-400" />
                                    {job.company}
                                </span>
                                <span className="flex items-center gap-2">
                                    <FaMapMarkerAlt className="text-red-400" />
                                    {job.location}
                                </span>
                                <span className="flex items-center gap-2 px-3 py-1 bg-blue-600/30 border border-blue-500/50 rounded-lg text-blue-200 text-xs font-bold uppercase tracking-wider">
                                    {job.jobType}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 container mx-auto max-w-6xl px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Description & Details */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Job Description Card */}
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
                            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
                                <span className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl"><FaBriefcase /></span>
                                Job Description
                            </h2>
                            {/* Manually styled text block since 'prose' might be missing */}
                            <div className="text-slate-600 leading-relaxed text-base whitespace-pre-wrap space-y-4 font-medium">
                                {job.description}
                            </div>
                        </div>

                        {/* Skills Section */}
                        {job.skills && (
                            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
                                <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
                                    <span className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center text-lg"><FaCheckCircle /></span>
                                    Required Skills
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {job.skills.split(',').map((skill, index) => (
                                        <span key={index} className="px-4 py-2 bg-slate-50 text-slate-700 border border-slate-200 rounded-lg font-bold text-sm">
                                            {skill.trim()}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Sidebar */}
                    <div className="lg:col-span-1 space-y-6">

                        {/* Highlights Box */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
                            <h3 className="text-lg font-bold text-slate-900 mb-4 px-2">Job Overview</h3>
                            <div className="space-y-0 text-sm">
                                <div className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors">
                                    <span className="text-slate-500 font-medium">Experience</span>
                                    <span className="font-bold text-slate-800">{job.experienceLevel}</span>
                                </div>
                                <div className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors">
                                    <span className="text-slate-500 font-medium">Job Type</span>
                                    <span className="font-bold text-slate-800">{job.jobType}</span>
                                </div>
                                <div className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors">
                                    <span className="text-slate-500 font-medium">Location</span>
                                    <span className="font-bold text-slate-800 text-right">{job.location}</span>
                                </div>
                                <div className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors">
                                    <span className="text-slate-500 font-medium">Date Posted</span>
                                    <span className="font-bold text-slate-800">{new Date(job.createdAt).toLocaleDateString()}</span>
                                </div>
                                {job.deadline && (
                                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl transition-colors border border-red-100 mt-2">
                                        <span className="text-red-500 font-bold flex items-center gap-2">
                                            <FaClock /> Deadline
                                        </span>
                                        <span className="font-bold text-red-700">{new Date(job.deadline).toLocaleDateString()}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Apply Box */}
                        <div className="bg-white rounded-3xl p-6 shadow-lg border border-blue-100 sticky top-24">
                            <h3 className="text-lg font-bold text-slate-900 mb-4 px-2">Application</h3>

                            <div className="flex flex-col gap-3">
                                {job.applyLink && (
                                    <>
                                        <a
                                            href={job.applyLink.startsWith('http') ? job.applyLink : `https://${job.applyLink}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold text-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
                                        >
                                            Apply Now <FaExternalLinkAlt size={14} />
                                        </a>
                                        <div className="mt-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
                                            <p className="text-xs text-blue-600 font-bold uppercase mb-1">Application URL</p>
                                            <p className="text-sm text-blue-900 truncate font-medium">{job.applyLink}</p>
                                        </div>
                                    </>
                                )}



                                {!job.applyLink && (
                                    <div className="text-center py-6 text-slate-500 font-medium bg-slate-50 rounded-xl border border-slate-100">
                                        No application details available.
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default JobDetails;

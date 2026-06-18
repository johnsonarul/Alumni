import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../config";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { FaSearch, FaBriefcase, FaMapMarkerAlt, FaBuilding, FaExternalLinkAlt, FaClock } from "react-icons/fa";
import { Link } from "react-router-dom";

const Jobs = () => {
    const [jobs, setJobs] = useState([]);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [jobTypeFilter, setJobTypeFilter] = useState("");

    // Job Posting State - REMOVED






    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/jobs/public`);
            setJobs(response.data);
            setFilteredJobs(response.data);
        } catch (error) {
            console.error("Error fetching jobs:", error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = React.useCallback(() => {
        let result = jobs;

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(job =>
                job.title.toLowerCase().includes(term) ||
                job.company.toLowerCase().includes(term) ||
                job.skills?.toLowerCase().includes(term)
            );
        }

        if (jobTypeFilter) {
            result = result.filter(job => job.jobType === jobTypeFilter);
        }

        setFilteredJobs(result);
    }, [jobs, searchTerm, jobTypeFilter]);

    useEffect(() => {
        applyFilters();
    }, [applyFilters]);

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-slate-50 font-sans">

                {/* Hero Section */}
                <div className="bg-black text-white pt-32 pb-20 px-6 text-center">
                    <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-white"><span className="text-yellow-400">Career</span> Connect</h1>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-8">
                        Explore job opportunities shared by our alumni network and partners.
                        Find your next career move or internship here.
                    </p>

                    {/* Search Bar */}
                    <div className="max-w-4xl mx-auto bg-white rounded-full p-2 flex flex-col md:flex-row gap-2 shadow-2xl transform translate-y-8">
                        <div className="flex-1 flex items-center px-6 py-2 bg-slate-50 md:bg-transparent rounded-full md:rounded-none">
                            <FaSearch className="text-slate-400 mr-3" />
                            <input
                                type="text"
                                placeholder="Job title, skills, or company..."
                                className="bg-transparent w-full outline-none text-black placeholder-slate-400"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="h-8 w-[1px] bg-slate-200 hidden md:block self-center"></div>
                        <select
                            className="md:w-48 bg-slate-50 md:bg-transparent px-4 py-3 outline-none text-slate-700 cursor-pointer rounded-full md:rounded-none"
                            value={jobTypeFilter}
                            onChange={(e) => setJobTypeFilter(e.target.value)}
                        >
                            <option value="">All Job Types</option>
                            <option value="Full-time">Full-time</option>
                            <option value="Part-time">Part-time</option>
                            <option value="Contract">Contract</option>
                            <option value="Internship">Internship</option>
                        </select>

                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-bold transition-all md:w-auto w-full">
                            Search
                        </button>
                    </div>
                </div>

                <div className="container mx-auto px-4 py-24">

                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                            <FaBriefcase className="text-blue-600" /> Latest Opportunities <span className="text-slate-400 text-sm font-normal">({filteredJobs.length})</span>
                        </h2>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="h-64 bg-slate-200 rounded-2xl animate-pulse"></div>
                            ))}
                        </div>
                    ) : filteredJobs.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
                            <div className="text-6xl mb-4">🔍</div>
                            <h3 className="text-xl font-bold text-slate-800">No jobs found matching your criteria.</h3>
                            <p className="text-slate-500 mt-2">Try adjusting your filters or check back later.</p>
                            <button onClick={() => { setSearchTerm(""); setJobTypeFilter(""); }} className="mt-6 text-blue-600 font-bold hover:underline">Reset All Filters</button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {filteredJobs.map((job, index) => (
                                <div key={job.id || index} className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-blue-400 hover:shadow-xl transition-all group flex flex-col h-full relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>

                                    <div className="flex justify-between items-start mb-4 relative z-10">
                                        <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-2xl">
                                            {/* If we had company logo we'd use it, else fallback */}
                                            <FaBuilding className="text-slate-400" />
                                        </div>
                                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider rounded-full">
                                            {job.jobType}
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">{job.title}</h3>
                                    <p className="text-slate-500 font-medium text-sm mb-4">{job.company}</p>

                                    <div className="flex flex-wrap gap-2 mb-6">
                                        <span className="flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-md">
                                            <FaMapMarkerAlt /> {job.location}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-md">
                                            <FaBriefcase /> {job.experienceLevel}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-md">
                                            <FaClock /> {new Date(job.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <div className="mt-auto pt-6 border-t border-slate-100 flex gap-3">
                                        {job.applyLink && (
                                            <a href={job.applyLink.startsWith('http') ? job.applyLink : `https://${job.applyLink}`} target="_blank" rel="noopener noreferrer" className="flex-1 bg-black text-white py-3 rounded-xl font-bold text-center text-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                                                Apply Now <FaExternalLinkAlt size={12} />
                                            </a>
                                        )}
                                        {job.contactEmail && !job.applyLink && (
                                            <a href={`mailto:${job.contactEmail}`} className="flex-1 bg-black text-white py-3 rounded-xl font-bold text-center text-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                                                Email <FaExternalLinkAlt size={12} />
                                            </a>
                                        )}
                                        <Link to={`/jobs/${job.id}`} className="btn px-4 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all">
                                            Details
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <Footer />
            </div>
        </>
    );
};

export default Jobs;

import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { FaNewspaper } from "react-icons/fa";

const NewsTicker = () => {
    const [news, setNews] = useState([]);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const response = await axios.get(`${API_URL}/api/news`);
                // Sort news by date (latest first)
                const sortedNews = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                setNews(sortedNews);
            } catch (error) {
                console.error("Error fetching news for ticker:", error);
            }
        };
        fetchNews();
    }, []);

    if (news.length === 0) return null;

    return (
        <div className="w-full bg-slate-900 overflow-hidden py-3 border-b border-white/10 flex items-center relative z-40">
            <div className="absolute left-0 top-0 bottom-0 px-4 bg-red-600 flex items-center gap-2 z-50 shadow-[5px_0_15px_rgba(0,0,0,0.3)]">
                <FaNewspaper className="text-white animate-pulse" />
                <span className="text-white font-black text-xs uppercase tracking-widest whitespace-nowrap">Latest News</span>
            </div>

            <div className="flex whitespace-nowrap animate-marquee hover:pause pl-[140px]">
                {news.map((item, index) => (
                    <div key={item.id || index} className="flex items-center mx-8">
                        <span className="bg-indigo-600 text-white text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest mr-3">{item.category}</span>
                        <span className="text-white font-medium text-sm tracking-wide">
                            {item.title} <span className="text-indigo-400 mx-2">•</span> {item.content.substring(0, 100)}{item.content.length > 100 ? "..." : ""}
                        </span>
                        <span className="mx-6 text-white/20">|</span>
                    </div>
                ))}
                {/* Duplicate for seamless infinite scroll */}
                {news.map((item, index) => (
                    <div key={`${item.id || index}-dup`} className="flex items-center mx-8">
                        <span className="bg-indigo-600 text-white text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest mr-3">{item.category}</span>
                        <span className="text-white font-medium text-sm tracking-wide">
                            {item.title} <span className="text-indigo-400 mx-2">•</span> {item.content.substring(0, 100)}{item.content.length > 100 ? "..." : ""}
                        </span>
                        <span className="mx-6 text-white/20">|</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NewsTicker;

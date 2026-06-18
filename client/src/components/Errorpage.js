import React from 'react'
import { Link } from 'react-router-dom'

const Errorpage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 font-sans">
      <h4 className="text-[10rem] font-bold text-indigo-200 m-0 leading-none">404</h4>
      <p className="text-2xl text-slate-600 mt-4 mb-8">Page Not Found</p>
      <Link to={"/"} className="btn px-6 py-3 bg-indigo-600 text-white rounded-full font-semibold transition-colors hover:bg-indigo-700 no-underline shadow-lg hover:shadow-xl hover:-translate-y-1">Return Home</Link>
    </div>
  )
}

export default Errorpage

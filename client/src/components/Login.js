import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";
import Navbar from "./Navbar";


const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Check for Admin Credentials
    if (email === "aacadmin" && password === "alumniadmin") {
      sessionStorage.setItem("isLoggedIn", "true");
      setLoading(false);
      navigate("/AdminPage");
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, { email, password });
      sessionStorage.setItem("token", response.data.token); // Save token
      sessionStorage.setItem("userEmail", email); // Store the email
      // sessionStorage.removeItem("isLoggedIn"); // In a separate tab, this won't affect admin session
      setLoading(false);
      navigate("/dashboard"); // Redirect to User Dashboard
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px]">
        <div className="w-full max-w-[400px] bg-white rounded-3xl p-10 shadow-xl mt-20 fade-in">
          <div className="text-center mb-8">
            <img src={process.env.PUBLIC_URL + "/college_logo.jpg"} alt="Logo" className="w-14 h-14 object-contain mx-auto mb-4 mix-blend-multiply" loading="lazy" />
            <h2 className="text-2xl font-bold mb-2 text-gray-800">Welcome Back</h2>
            <p className="text-sm text-gray-500 m-0">Please enter your details to sign in</p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address / Admin ID</label>
              <input
                type="text"
                id="email"
                placeholder="Email or Admin ID"
                value={email}
                autoComplete="username"
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Password"
                value={password}
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10"
              />
              <div className="text-right mt-1">
                <Link to="/forgot-password" style={{ fontSize: "0.85rem", color: "#2563eb" }} className="hover:underline">Forgot Password?</Link>
              </div>
            </div>

            <button
              type="submit"
              className={`w-full mt-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-md shadow-indigo-200 ${loading ? 'btn-loading' : ''}`}
              disabled={loading}
            >
              Sign In
            </button>

            {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg border border-red-100">{error}</div>}
          </form>

          <div className="text-center mt-6 text-sm text-gray-500">
            <p>Don't have an account? <Link to="/signup" className="font-semibold text-indigo-600 hover:text-indigo-700">Register here</Link></p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;

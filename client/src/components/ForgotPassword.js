import React, { useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [otpArray, setOtpArray] = useState(["", "", "", "", "", ""]);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const handleOtpChange = (value, index) => {
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otpArray];
        newOtp[index] = value.substring(value.length - 1);
        setOtpArray(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`);
            if (nextInput) nextInput.focus();
        }
    };

    const handleOtpKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otpArray[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        try {
            await axios.post(`${API_URL}/api/auth/send-otp`, { email });
            setMessage("OTP sent to your email.");
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send OTP.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        const fullOtp = otpArray.join("");
        if (fullOtp.length < 6) return setError("Please enter the full 6-digit code.");

        setLoading(true);
        setError("");
        setMessage("");

        try {
            await axios.post(`${API_URL}/api/auth/verify-otp`, { email, otp: fullOtp });
            setMessage("OTP verified successfully. You can now set a new password.");
            setStep(3);
        } catch (err) {
            setError(err.response?.data?.message || "Invalid or expired OTP.");
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            setLoading(false);
            return;
        }

        try {
            await axios.post(`${API_URL}/api/auth/reset-password`, {
                email,
                otp: otpArray.join(""),
                newPassword
            });
            setMessage("Password reset successfully. Redirecting to login...");
            setTimeout(() => navigate("/login"), 3000);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to reset password.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px]">
                <div className="w-full max-w-[400px] bg-white rounded-3xl p-10 shadow-xl mt-20 fade-in border border-slate-100">
                    <div className="text-center mb-8 animate-[fadeIn_0.5s_ease-out]">
                        <img src={process.env.PUBLIC_URL + "/college_logo.jpg"} alt="Logo" className="w-14 h-14 object-contain mx-auto mb-4 hover:scale-110 transition-transform duration-300 mix-blend-multiply" />
                        <h2 className="text-2xl font-bold mb-2 text-gray-800">Forgot Password</h2>
                        <p className="text-sm text-gray-500 m-0">
                            {step === 1 && "Confirm your identity via email"}
                            {step === 2 && "Enter the 6-digit code sent to your email"}
                            {step === 3 && "Set your new secure password"}
                        </p>
                    </div>

                    <form className="flex flex-col gap-5" onSubmit={step === 1 ? handleSendOtp : (step === 2 ? handleVerifyOtp : handleResetPassword)}>

                        <div key={step} className="animate-[slideIn_0.4s_ease-out]">
                            {step === 1 && (
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-gray-700">Email Address</label>
                                    <input
                                        type="email"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            )}

                            {step === 2 && (
                                <div className="flex flex-col gap-4 items-center">
                                    <label className="text-sm font-medium text-gray-700 w-full text-center">Enter Verification Code</label>
                                    <div className="flex gap-2 justify-center w-full">
                                        {otpArray.map((digit, index) => (
                                            <input
                                                key={index}
                                                id={`otp-${index}`}
                                                type="text"
                                                maxLength="1"
                                                className="w-[45px] h-[55px] text-center text-xl font-bold border-2 border-slate-200 rounded-xl bg-slate-50 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10 transition-all focus:outline-none"
                                                value={digit}
                                                onChange={(e) => handleOtpChange(e.target.value, index)}
                                                onKeyDown={(e) => handleOtpKeyDown(e, index)}
                                                autoComplete="off"
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="flex flex-col gap-4">
                                    <div className="flex flex-col gap-2">
                                        <label className="text-sm font-medium text-gray-700">New Password</label>
                                        <input
                                            type="password"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10"
                                            placeholder="Enter new password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-sm font-medium text-gray-700">Confirm Password</label>
                                        <input
                                            type="password"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg text-base transition-all bg-slate-50 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/10"
                                            placeholder="Confirm new password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {message && <div className="text-green-600 text-sm text-center bg-green-50 p-2 rounded-lg border border-green-100 animate-bounce">{message}</div>}
                        {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg border border-red-100 animate-pulse">{error}</div>}

                        <div className="flex flex-col gap-3 mt-2">
                            <button type="submit" className="w-full px-6 py-3 bg-black text-white font-bold rounded-xl transition-all hover:bg-slate-800 shadow-lg active:scale-[0.98]" disabled={loading}>
                                {loading ? "Processing..." : (step === 1 ? "Send Verification Code" : (step === 2 ? "Verify OTP" : "Reset Password"))}
                            </button>

                            {step > 1 && (
                                <button type="button" className="w-full px-6 py-3 text-slate-500 font-medium rounded-xl hover:bg-slate-100 transition-colors" onClick={() => setStep(step - 1)}>
                                    Back to Previous Step
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="text-center mt-6 text-sm text-gray-500">
                        <p>Remembered? <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">Sign in</Link></p>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ForgotPassword;

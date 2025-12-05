"use client";

import { useState, useEffect, useRef, KeyboardEvent, ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { VerifyEmailResponse } from "@/types/types";

const API_BASE_URL = "https://akil-backend.onrender.com";

export default function VerifyEmailPage() {
    const router = useRouter();
    const [otp, setOtp] = useState<string[]>(["", "", "", ""]);
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState("");
    const [countdown, setCountdown] = useState(30);
    const [canResend, setCanResend] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        // Get email from sessionStorage
        const storedEmail = sessionStorage.getItem("verifyEmail");
        if (!storedEmail) {
            router.push("/signup");
            return;
        }
        setEmail(storedEmail);

        // Focus first input
        inputRefs.current[0]?.focus();
    }, [router]);

    useEffect(() => {
        // Countdown timer
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            setCanResend(true);
        }
    }, [countdown]);

    const handleChange = (index: number, value: string) => {
        // Only allow single digit
        if (value.length > 1) {
            value = value[value.length - 1];
        }

        // Only allow numbers
        if (value && !/^\d+$/.test(value)) {
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 3) {
            inputRefs.current[index + 1]?.focus();
        }

        // Clear error when typing
        if (apiError) {
            setApiError("");
        }
    };

    const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            // Move to previous input on backspace if current is empty
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").slice(0, 4);
        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        pastedData.split("").forEach((char, index) => {
            if (index < 4) {
                newOtp[index] = char;
            }
        });
        setOtp(newOtp);

        // Focus last filled input or last input
        const lastIndex = Math.min(pastedData.length - 1, 3);
        inputRefs.current[lastIndex]?.focus();
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setApiError("");

        const otpString = otp.join("");
        if (otpString.length !== 4) {
            setApiError("Please enter the complete 4-digit code");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/verify-email`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    OTP: otpString,
                }),
            });

            const data: VerifyEmailResponse = await response.json();

            if (!response.ok || !data.success) {
                setApiError(data.message || "Invalid verification code. Please try again.");
                return;
            }

            // Clear stored email and redirect to signin
            sessionStorage.removeItem("verifyEmail");
            router.push("/signin");
        } catch {
            setApiError("Network error. Please check your connection and try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        if (!canResend) return;

        setCanResend(false);
        setCountdown(30);
        setApiError("");

        // TODO: Implement resend OTP API call when endpoint is available
        // For now, just reset the countdown
    };

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    const isComplete = otp.every((digit) => digit !== "");

    return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4 py-8">
            <div className="w-full max-w-md text-center">
                {/* Header */}
                <h1 className="text-3xl md:text-4xl font-black text-[#25324B] mb-4 font-['Epilogue',sans-serif] italic">
                    Verify Email
                </h1>

                {/* Description */}
                <p className="text-gray-500 mb-8 px-4">
                    We've sent a verification code to the email address you provided. To complete the
                    verification process, please enter the code here.
                </p>

                {/* API Error */}
                {apiError && (
                    <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
                        {apiError}
                    </div>
                )}

                {/* OTP Form */}
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* OTP Inputs */}
                    <div className="flex justify-center gap-3">
                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                ref={(el) => { inputRefs.current[index] = el; }}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => handleChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                onPaste={handlePaste}
                                className="w-14 h-16 text-center text-2xl font-semibold border-2 border-[#4640DE]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4640DE] focus:border-transparent transition-all bg-[#F8F8FD]"
                                disabled={isLoading}
                            />
                        ))}
                    </div>

                    {/* Resend Timer */}
                    <div className="text-gray-500 text-sm">
                        You can request to{" "}
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={!canResend || isLoading}
                            className={`font-semibold ${canResend
                                    ? "text-[#4640DE] hover:underline cursor-pointer"
                                    : "text-gray-400 cursor-not-allowed"
                                }`}
                        >
                            Resend code
                        </button>{" "}
                        in{" "}
                        <span className="text-[#4640DE] font-semibold">{formatTime(countdown)}</span>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading || !isComplete}
                        className={`w-full py-3 font-semibold rounded-full transition-colors ${isComplete && !isLoading
                                ? "bg-[#4640DE] text-white hover:bg-[#3530c9]"
                                : "bg-[#D6DDEB] text-gray-400 cursor-not-allowed"
                            }`}
                    >
                        {isLoading ? "Verifying..." : "Continue"}
                    </button>
                </form>
            </div>
        </div>
    );
}
